/**
 * Unit Tests für Fair Scheduling Manager
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { FairSchedulingManager, DEFAULT_FAIR_SCHEDULING_POLICY } from '../../src/scheduling/FairSchedulingManager';
import { Entity } from '../../src/entities/Entity';
import { EntityEventType } from '../../src/types/entity.types';
import { Queue } from '../../src/queues/Queue';
import { PriorityQueue } from '../../src/queues/PriorityQueue';
import { TimeUtils } from '../../src/utils/TimeUtils';

describe('FairSchedulingManager', () => {
  let manager: FairSchedulingManager;
  let queue: PriorityQueue;
  
  beforeEach(() => {
    manager = new FairSchedulingManager({
      ...DEFAULT_FAIR_SCHEDULING_POLICY,
      agingInterval: 10,      // 10 Sekunden
      agingIncrement: 5,      // +5 Priorität
      starvationThreshold: 60 // 60 Sekunden
    });
    queue = new PriorityQueue('test-queue', 'Test Queue');
  });
  
  describe('Aging Mechanism', () => {
    it('should age entities based on wait time', () => {
      const entity = new Entity('e1', 'Task', 30, 0);
      entity.addHistoryEvent({
        timestamp: 0,
        eventType: EntityEventType.QUEUE_ENTERED,
        queueId: queue.id
      });
      
      queue.enqueue(entity, 0);
      
      // Nach 20 Sekunden (2x agingInterval)
      const aged = manager.performAging(queue, 20);
      
      expect(aged).toBe(1);
      expect(entity.priority).toBeGreaterThan(30);
      expect(entity.priorityHistory.length).toBeGreaterThan(1);
    });
    
    it('should not age if interval not reached', () => {
      const entity = new Entity('e1', 'Task', 30, 0);
      queue.enqueue(entity, 0);
      
      // Nach 5 Sekunden (< agingInterval)
      const aged = manager.performAging(queue, 5);
      
      expect(aged).toBe(0);
      expect(entity.priority).toBe(30);
    });
    
    it('should respect max priority', () => {
      const entity = new Entity('e1', 'Task', 95, 0);
      entity.addHistoryEvent({
        timestamp: 0,
        eventType: EntityEventType.QUEUE_ENTERED,
        queueId: queue.id
      });
      
      queue.enqueue(entity, 0);
      
      // Nach 100 Sekunden (würde ohne Limit > 100 sein)
      manager.performAging(queue, 100);
      
      expect(entity.priority).toBeLessThanOrEqual(100);
    });
    
    it('should apply starvation boost', () => {
      const entity = new Entity('e1', 'Task', 30, 0);
      entity.addHistoryEvent({
        timestamp: 0,
        eventType: EntityEventType.QUEUE_ENTERED,
        queueId: queue.id
      });
      
      queue.enqueue(entity, 0);
      
      // Nach 70 Sekunden (> starvationThreshold)
      manager.performAging(queue, 70);
      
      // Sollte mehr als nur aging increment bekommen
      expect(entity.priority).toBeGreaterThan(30 + 5);
    });
    
    it('should track aging statistics', () => {
      const entity = new Entity('e1', 'Task', 30, 0);
      entity.addHistoryEvent({
        timestamp: 0,
        eventType: EntityEventType.QUEUE_ENTERED,
        queueId: queue.id
      });
      
      queue.enqueue(entity, 0);
      manager.performAging(queue, 20);
      
      const stats = manager.getStatistics();
      
      expect(stats.totalAgingOperations).toBe(1);
      expect(stats.entitiesAged).toBe(1);
      expect(stats.averagePriorityIncrease).toBeGreaterThan(0);
    });
  });
  
  describe('Anti-Starvation', () => {
    it('should prevent starvation with aging', () => {
      const oldEntity = new Entity('old', 'Task', 30, 0, undefined, undefined, 'slow-source');
      oldEntity.addHistoryEvent({
        timestamp: 0,
        eventType: EntityEventType.QUEUE_ENTERED,
        queueId: queue.id
      });
      
      queue.enqueue(oldEntity, 0);
      
      // Add many high-priority entities
      for (let i = 0; i < 10; i++) {
        const newEntity = new Entity(`new${i}`, 'Task', 80, 50 + i, undefined, undefined, 'fast-source');
        queue.enqueue(newEntity, 50 + i);
      }
      
      // After 100 seconds, old entity should be aged
      manager.performAging(queue, 100);
      
      const stats = manager.getStatistics();
      expect(stats.preventedStarvations).toBeGreaterThan(0);
      
      // Old entity should have higher priority now
      expect(oldEntity.priority).toBeGreaterThan(50);
    });
  });
  
  describe('Source Fairness', () => {
    it('should track source throughput', () => {
      const entityA = new Entity('ea1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      const entityB = new Entity('eb1', 'Task', 50, 0, undefined, undefined, 'stage-b');
      
      manager.recordDequeue(entityA, 10);
      manager.recordDequeue(entityA, 20);
      manager.recordDequeue(entityB, 30);
      
      const report = manager.getFairnessReport(40);
      
      expect(report.sources.length).toBe(2);
      
      const sourceA = report.sources.find(s => s.source === 'stage-a');
      const sourceB = report.sources.find(s => s.source === 'stage-b');
      
      expect(sourceA?.throughput).toBe(2);
      expect(sourceB?.throughput).toBe(1);
    });
    
    it('should calculate fairness ratios', () => {
      // A: 8 entities, B: 2 entities (unfair: 80/20 statt 50/50)
      for (let i = 0; i < 8; i++) {
        const entity = new Entity(`ea${i}`, 'Task', 50, 0, undefined, undefined, 'stage-a');
        manager.recordDequeue(entity, i);
      }
      
      for (let i = 0; i < 2; i++) {
        const entity = new Entity(`eb${i}`, 'Task', 50, 0, undefined, undefined, 'stage-b');
        manager.recordDequeue(entity, i);
      }
      
      const report = manager.getFairnessReport(10);
      
      const sourceA = report.sources.find(s => s.source === 'stage-a');
      const sourceB = report.sources.find(s => s.source === 'stage-b');
      
      // A should be > 1 (over-represented)
      expect(sourceA?.fairnessRatio).toBeGreaterThan(1);
      
      // B should be < 1 (under-represented)
      expect(sourceB?.fairnessRatio).toBeLessThan(1);
    });
    
    it('should identify fairness issues', () => {
      // Very unfair: 90% vs 10%
      for (let i = 0; i < 9; i++) {
        const entity = new Entity(`ea${i}`, 'Task', 50, 0, undefined, undefined, 'stage-a');
        manager.recordDequeue(entity, i);
      }
      
      const entity = new Entity('eb1', 'Task', 50, 0, undefined, undefined, 'stage-b');
      manager.recordDequeue(entity, 0);
      
      const report = manager.getFairnessReport(10);
      
      expect(report.issues.length).toBeGreaterThan(0);
      expect(report.issues.some(issue => issue.includes('Starved') || issue.includes('Dominating'))).toBe(true);
    });
    
    it('should calculate Jain\'s fairness index', () => {
      // Perfect fairness: 5 each
      for (let i = 0; i < 5; i++) {
        manager.recordDequeue(new Entity(`ea${i}`, 'T', 50, 0, undefined, undefined, 'stage-a'), i);
        manager.recordDequeue(new Entity(`eb${i}`, 'T', 50, 0, undefined, undefined, 'stage-b'), i);
      }
      
      const report = manager.getFairnessReport(10);
      
      // Should be close to 1 (perfect fairness)
      expect(report.overallFairness).toBeGreaterThan(0.95);
    });
  });
  
  describe('Anti-Domination', () => {
    it('should reduce priority of dominating source', () => {
      const policy = {
        ...DEFAULT_FAIR_SCHEDULING_POLICY,
        dominationThreshold: 0.7,
        dominationPenalty: 5
      };
      
      const antiDomManager = new FairSchedulingManager(policy);
      
      // Add 8 entities from A, 2 from B (A dominates)
      for (let i = 0; i < 8; i++) {
        const entity = new Entity(`ea${i}`, 'Task', 60, 0, undefined, undefined, 'stage-a');
        queue.enqueue(entity, 0);
      }
      
      for (let i = 0; i < 2; i++) {
        const entity = new Entity(`eb${i}`, 'Task', 60, 0, undefined, undefined, 'stage-b');
        queue.enqueue(entity, 0);
      }
      
      const adjusted = antiDomManager.performAntiDomination(queue, 10);
      
      expect(adjusted).toBeGreaterThan(0);
      
      // A entities should have reduced priority
      const entitiesA = queue.getEntities().filter(e => e.sourceStage === 'stage-a');
      expect(entitiesA[0]?.priority).toBeLessThan(60);
    });
  });
  
  describe('Integration with Priority Queue', () => {
    it('should improve fairness over time', () => {
      // Start with unfair distribution
      for (let i = 0; i < 10; i++) {
        const entityA = new Entity(`ea${i}`, 'Task', 80, i, undefined, undefined, 'fast-stage');
        entityA.addHistoryEvent({
          timestamp: i,
          eventType: EntityEventType.QUEUE_ENTERED,
          queueId: queue.id
        });
        queue.enqueue(entityA, i);
      }
      
      for (let i = 0; i < 10; i++) {
        const entityB = new Entity(`eb${i}`, 'Task', 30, i, undefined, undefined, 'slow-stage');
        entityB.addHistoryEvent({
          timestamp: i,
          eventType: EntityEventType.QUEUE_ENTERED,
          queueId: queue.id
        });
        queue.enqueue(entityB, i);
      }
      
      // Initially, fast-stage should dominate
      let topEntity = queue.peek();
      expect(topEntity?.sourceStage).toBe('fast-stage');
      
      // Age over time
      manager.performAging(queue, 30);
      manager.performAging(queue, 60);
      
      // Slow-stage entities should now have competitive priority
      const slowEntities = queue.getEntities().filter(e => e.sourceStage === 'slow-stage');
      const avgSlowPriority = slowEntities.reduce((sum, e) => sum + e.priority, 0) / slowEntities.length;
      
      expect(avgSlowPriority).toBeGreaterThan(40);  // Should have aged from 30
    });
  });
  
  describe('Statistics and Reporting', () => {
    it('should provide comprehensive aging statistics', () => {
      const entity = new Entity('e1', 'Task', 30, 0);
      entity.addHistoryEvent({
        timestamp: 0,
        eventType: EntityEventType.QUEUE_ENTERED,
        queueId: queue.id
      });
      
      queue.enqueue(entity, 0);
      
      manager.performAging(queue, 20);
      manager.performAging(queue, 40);
      
      const stats = manager.getStatistics();
      
      expect(stats.totalAgingOperations).toBe(2);
      expect(stats.entitiesAged).toBeGreaterThan(0);
      expect(stats.lastAgingTime).toBe(40);
    });
    
    it('should reset statistics', () => {
      const entity = new Entity('e1', 'Task', 30, 0);
      queue.enqueue(entity, 0);
      
      manager.performAging(queue, 20);
      manager.resetStatistics();
      
      const stats = manager.getStatistics();
      
      expect(stats.totalAgingOperations).toBe(0);
      expect(stats.entitiesAged).toBe(0);
    });
  });
});
