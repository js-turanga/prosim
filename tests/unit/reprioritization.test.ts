/**
 * Unit Tests für Reprioritization Manager
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { ReprioritizationManager } from '../../src/reprioritization/ReprioritizationManager';
import {
  ReprioritizationPolicy,
  ReprioritizationAlgorithm,
  ReprioritizationTrigger,
  ReprioritizationTriggerType,
  PriorityChangeReason
} from '../../src/types/reprioritization.types';
import { Entity } from '../../src/entities/Entity';
import { PriorityQueue } from '../../src/queues/PriorityQueue';
import { TimeUtils } from '../../src/utils/TimeUtils';

describe('ReprioritizationManager', () => {
  let queue: PriorityQueue;
  
  beforeEach(() => {
    queue = new PriorityQueue('test-queue', 'Test Queue');
  });
  
  describe('Initialization', () => {
    it('should be disabled by default', () => {
      const manager = new ReprioritizationManager();
      
      expect(manager.isEnabled()).toBe(false);
    });
    
    it('should enable when policy provided', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE
      };
      
      const manager = new ReprioritizationManager(policy);
      
      expect(manager.isEnabled()).toBe(true);
    });
    
    it('should respect enabled flag in policy', () => {
      const policy: ReprioritizationPolicy = {
        enabled: false,
        algorithm: ReprioritizationAlgorithm.EDD
      };
      
      const manager = new ReprioritizationManager(policy);
      
      expect(manager.isEnabled()).toBe(false);
    });
  });
  
  describe('Trigger Evaluation', () => {
    let manager: ReprioritizationManager;
    
    beforeEach(() => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE
      };
      manager = new ReprioritizationManager(policy);
    });
    
    it('should trigger on ARRIVAL', () => {
      const trigger: ReprioritizationTrigger = {
        type: ReprioritizationTriggerType.ARRIVAL
      };
      
      const result = manager.shouldReprioritize(trigger, queue, 0);
      
      expect(result).toBe(true);
    });
    
    it('should trigger on QUEUE_LENGTH threshold', () => {
      // Add 10 entities
      for (let i = 0; i < 10; i++) {
        const entity = new Entity(`e${i}`, 'Task', 50, 0);
        queue.enqueue(entity, 0);
      }
      
      const trigger: ReprioritizationTrigger = {
        type: ReprioritizationTriggerType.QUEUE_LENGTH,
        threshold: 5
      };
      
      const result = manager.shouldReprioritize(trigger, queue, 0);
      
      expect(result).toBe(true); // 10 >= 5
    });
    
    it('should NOT trigger on QUEUE_LENGTH when below threshold', () => {
      // Add 3 entities
      for (let i = 0; i < 3; i++) {
        const entity = new Entity(`e${i}`, 'Task', 50, 0);
        queue.enqueue(entity, 0);
      }
      
      const trigger: ReprioritizationTrigger = {
        type: ReprioritizationTriggerType.QUEUE_LENGTH,
        threshold: 5
      };
      
      const result = manager.shouldReprioritize(trigger, queue, 0);
      
      expect(result).toBe(false); // 3 < 5
    });
    
    it('should trigger on WAIT_TIME threshold', () => {
      const entity = new Entity('e1', 'Task', 50, 0);
      
      // Entity entered queue at t=0
      entity.addHistoryEvent({
        timestamp: 0,
        eventType: 'QUEUE_ENTERED' as any,
        queueId: queue.id,
        details: {}
      });
      
      queue.enqueue(entity, 0);
      
      const trigger: ReprioritizationTrigger = {
        type: ReprioritizationTriggerType.WAIT_TIME,
        threshold: 5  // 5 Sekunden
      };
      
      // Check at t=10
      const result = manager.shouldReprioritize(trigger, queue, 10);
      
      expect(result).toBe(true); // Wait time = 10s >= 5s
    });
    
    it('should trigger on SLA_PROXIMITY', () => {
      const entity = new Entity('e1', 'Task', 50, 0);
      entity.dueDate = 100;  // Due at 100 Sekunden
      
      queue.enqueue(entity, 0);
      
      const trigger: ReprioritizationTrigger = {
        type: ReprioritizationTriggerType.SLA_PROXIMITY,
        threshold: 15  // 15 Sekunden
      };
      
      // Check at t=90 (10 seconds until due)
      const result = manager.shouldReprioritize(trigger, queue, 90);
      
      expect(result).toBe(true); // 10s until due <= 15s threshold
    });
    
    it('should handle CUSTOM trigger with condition', () => {
      const trigger: ReprioritizationTrigger = {
        type: ReprioritizationTriggerType.CUSTOM,
        condition: (queue, currentTime) => {
          return queue.getLength() > 5 && currentTime > 100;
        }
      };
      
      // Add entities
      for (let i = 0; i < 10; i++) {
        queue.enqueue(new Entity(`e${i}`, 'Task', 50, 0), 0);
      }
      
      // At t=50
      expect(manager.shouldReprioritize(trigger, queue, 50)).toBe(false);
      
      // At t=150
      expect(manager.shouldReprioritize(trigger, queue, 150)).toBe(true);
    });
  });
  
  describe('Throttling', () => {
    it('should respect minInterval throttling', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE,
        throttling: {
          minInterval: 5  // 5 Sekunden
        }
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const trigger: ReprioritizationTrigger = {
        type: ReprioritizationTriggerType.ARRIVAL
      };
      
      // First trigger - should succeed
      expect(manager.shouldReprioritize(trigger, queue, 0)).toBe(true);
      manager.reprioritize(queue, 0);
      
      // Second trigger at t=3 - should be throttled
      expect(manager.shouldReprioritize(trigger, queue, 3)).toBe(false);
      
      // Third trigger at t=6 - should succeed
      expect(manager.shouldReprioritize(trigger, queue, 6)).toBe(true);
    });
  });
  
  describe('Reprioritization Algorithms', () => {
    it('should use WEIGHTED_SCORE algorithm', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const entity1 = new Entity('e1', 'Task', 50, 0);
      entity1.arrivalTime = 0;
      entity1.dueDate = 200;  // Sekunden
      
      const entity2 = new Entity('e2', 'Task', 30, 0);
      entity2.arrivalTime = 0;
      entity2.dueDate = 100;  // Earlier due date
      
      queue.enqueue(entity1, 0);
      queue.enqueue(entity2, 0);
      
      const changed = manager.reprioritize(queue, 50);
      
      expect(changed).toBeGreaterThan(0);
    });
    
    it('should use CRITICAL_RATIO algorithm', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.CRITICAL_RATIO
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const urgentEntity = new Entity('urgent', 'Task', 50, 0);
      urgentEntity.dueDate = 120;  // Due soon (Sekunden)
      urgentEntity.setAttribute('processingTime', 60);  // 60 Sekunden
      
      const normalEntity = new Entity('normal', 'Task', 50, 0);
      normalEntity.dueDate = 500;  // Due later
      normalEntity.setAttribute('processingTime', 100);
      
      queue.enqueue(urgentEntity, 0);
      queue.enqueue(normalEntity, 0);
      
      const changed = manager.reprioritize(queue, 100);
      
      expect(changed).toBeGreaterThan(0);
      // Urgent should have higher priority
      expect(urgentEntity.priority).toBeGreaterThan(normalEntity.priority);
    });
    
    it('should use EDD (Earliest Due Date) algorithm', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.EDD
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const entity1 = new Entity('e1', 'Task', 50, 0);
      entity1.dueDate = 300;  // Sekunden
      
      const entity2 = new Entity('e2', 'Task', 50, 0);
      entity2.dueDate = 100;  // Earlier
      
      const entity3 = new Entity('e3', 'Task', 50, 0);
      entity3.dueDate = 200;  // Middle
      
      queue.enqueue(entity1, 0);
      queue.enqueue(entity2, 0);
      queue.enqueue(entity3, 0);
      
      manager.reprioritize(queue, 50);
      
      // Earlier due dates should have higher priority
      expect(entity2.priority).toBeGreaterThan(entity3.priority);
      expect(entity3.priority).toBeGreaterThan(entity1.priority);
    });
    
    it('should use SLACK algorithm', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.SLACK
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const tightEntity = new Entity('tight', 'Task', 50, 0);
      tightEntity.dueDate = 150;  // Sekunden
      tightEntity.setAttribute('processingTime', 60);
      // Slack = 150 - 100 - 60 = -10 (negative = urgent!)
      
      const looseEntity = new Entity('loose', 'Task', 50, 0);
      looseEntity.dueDate = 500;
      looseEntity.setAttribute('processingTime', 60);
      // Slack = 500 - 100 - 60 = 340 (positive = not urgent)
      
      queue.enqueue(tightEntity, 0);
      queue.enqueue(looseEntity, 0);
      
      manager.reprioritize(queue, 100);
      
      // Tighter slack = higher priority
      expect(tightEntity.priority).toBeGreaterThan(looseEntity.priority);
    });
    
    it('should use WSPT (Weighted Shortest Processing Time) algorithm', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WSPT
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const highValueShort = new Entity('hvs', 'Task', 50, 0);
      highValueShort.setAttribute('processingTime', 30);  // Sekunden
      highValueShort.setAttribute('businessValue', 100);
      
      const lowValueLong = new Entity('lvl', 'Task', 50, 0);
      lowValueLong.setAttribute('processingTime', 120);
      lowValueLong.setAttribute('businessValue', 50);
      
      queue.enqueue(highValueShort, 0);
      queue.enqueue(lowValueLong, 0);
      
      manager.reprioritize(queue, 0);
      
      // High value + short time = higher priority
      expect(highValueShort.priority).toBeGreaterThan(lowValueLong.priority);
    });
    
    it('should use ATC (Apparent Tardiness Cost) algorithm', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.ATC
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const entity1 = new Entity('e1', 'Task', 50, 0);
      entity1.dueDate = 200;  // Sekunden
      entity1.setAttribute('processingTime', 60);
      entity1.setAttribute('businessValue', 80);
      
      const entity2 = new Entity('e2', 'Task', 50, 0);
      entity2.dueDate = 500;
      entity2.setAttribute('processingTime', 120);
      entity2.setAttribute('businessValue', 50);
      
      queue.enqueue(entity1, 0);
      queue.enqueue(entity2, 0);
      
      manager.reprioritize(queue, 100);
      
      expect(entity1.priority).toBeDefined();
      expect(entity2.priority).toBeDefined();
    });
  });
  
  describe('Statistics', () => {
    it('should track reprioritization statistics', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE
      };
      
      const manager = new ReprioritizationManager(policy);
      
      // Add entities
      for (let i = 0; i < 5; i++) {
        const entity = new Entity(`e${i}`, 'Task', 50, 0);
        entity.dueDate = (i + 1) * 100;  // Sekunden
        queue.enqueue(entity, 0);
      }
      
      // Reprioritize
      manager.reprioritize(queue, 0);
      manager.reprioritize(queue, 10);
      
      const stats = manager.getStatistics();
      
      expect(stats.enabled).toBe(true);
      expect(stats.algorithm).toBe(ReprioritizationAlgorithm.WEIGHTED_SCORE);
      expect(stats.totalReprioritizations).toBeGreaterThanOrEqual(1);
      expect(stats.entitiesAffected).toBeGreaterThan(0);
    });
    
    it('should reset statistics', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.EDD
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const entity = new Entity('e1', 'Task', 50, 0);
      entity.dueDate = 100;
      queue.enqueue(entity, 0);
      
      manager.reprioritize(queue, 0);
      
      let stats = manager.getStatistics();
      expect(stats.totalReprioritizations).toBeGreaterThan(0);
      
      manager.resetStatistics();
      
      stats = manager.getStatistics();
      expect(stats.totalReprioritizations).toBe(0);
      expect(stats.entitiesAffected).toBe(0);
    });
  });
  
  describe('Priority Changes', () => {
    it('should update entity priority history', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const entity = new Entity('e1', 'Task', 50, 0);
      entity.dueDate = 100;  // Sekunden
      queue.enqueue(entity, 0);
      
      const initialPriority = entity.priority;
      
      manager.reprioritize(queue, 50);
      
      // Check priority changed
      if (entity.priority !== initialPriority) {
        expect(entity.priorityHistory.length).toBeGreaterThan(1);
        
        const lastChange = entity.priorityHistory[entity.priorityHistory.length - 1];
        expect(lastChange?.reason).toBe(PriorityChangeReason.REPRIORITIZATION);
      }
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle empty queue', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const changed = manager.reprioritize(queue, 0);
      
      expect(changed).toBe(0);
    });
    
    it('should handle entities without due dates', () => {
      const policy: ReprioritizationPolicy = {
        enabled: true,
        algorithm: ReprioritizationAlgorithm.EDD
      };
      
      const manager = new ReprioritizationManager(policy);
      
      const entity = new Entity('e1', 'Task', 50, 0);
      // No due date
      
      queue.enqueue(entity, 0);
      
      expect(() => {
        manager.reprioritize(queue, 0);
      }).not.toThrow();
    });
    
    it('should handle disabled manager', () => {
      const manager = new ReprioritizationManager();
      
      const entity = new Entity('e1', 'Task', 50, 0);
      queue.enqueue(entity, 0);
      
      const changed = manager.reprioritize(queue, 0);
      
      expect(changed).toBe(0);
    });
  });
});
