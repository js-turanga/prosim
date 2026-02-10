/**
 * Unit Tests für Source Tracking
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { Entity } from '../../src/entities/Entity';
import { EntityFactory } from '../../src/entities/EntityFactory';
import { Queue } from '../../src/queues/Queue';
import { FIFOQueue } from '../../src/queues/FIFOQueue';
import { SourceTrackingMetrics } from '../../src/metrics/SourceTrackingMetrics';
import { RandomNumberGenerator } from '../../src/utils/RandomNumberGenerator';

describe('Source Tracking', () => {
  describe('Entity Source Tracking', () => {
    it('should track source stage on entity creation', () => {
      const entity = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      
      expect(entity.sourceStage).toBe('stage-a');
      expect(entity.sourceTimestamp).toBe(0);
    });
    
    it('should work without source stage', () => {
      const entity = new Entity('e1', 'Task', 50, 0);
      
      expect(entity.sourceStage).toBeUndefined();
      expect(entity.sourceTimestamp).toBeUndefined();
    });
    
    it('should create entity with source via factory', () => {
      const rng = new RandomNumberGenerator(42);
      const factory = new EntityFactory(
        { type: 'Task', basePriority: 50 },
        rng
      );
      
      const entity = factory.create(100, 'intake-stage');
      
      expect(entity.sourceStage).toBe('intake-stage');
      expect(entity.sourceTimestamp).toBe(100);
    });
  });
  
  describe('SourceTrackingMetrics', () => {
    let metrics: SourceTrackingMetrics;
    let queue: Queue;
    
    beforeEach(() => {
      metrics = new SourceTrackingMetrics();
      queue = new FIFOQueue('test-queue', 'Test Queue');
      metrics.start(0);
    });
    
    it('should record enqueue events', () => {
      const entity = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      
      metrics.recordEnqueue(entity, 10);
      
      const aggregated = metrics.collect(queue, 20);
      
      expect(aggregated.totalSources).toBe(1);
      expect(aggregated.sources.has('stage-a')).toBe(true);
    });
    
    it('should record dequeue events and calculate wait time', () => {
      const entity = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      
      metrics.recordEnqueue(entity, 10);
      metrics.recordDequeue(entity, 30);  // 20s wait
      
      const aggregated = metrics.collect(queue, 40);
      const sourceMetrics = aggregated.sources.get('stage-a');
      
      expect(sourceMetrics?.totalEnqueued).toBe(1);
      expect(sourceMetrics?.totalDequeued).toBe(1);
      expect(sourceMetrics?.averageWaitTime).toBe(20);
    });
    
    it('should track multiple sources', () => {
      const entityA = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      const entityB = new Entity('e2', 'Task', 50, 0, undefined, undefined, 'stage-b');
      
      metrics.recordEnqueue(entityA, 10);
      metrics.recordEnqueue(entityB, 15);
      
      const aggregated = metrics.collect(queue, 20);
      
      expect(aggregated.totalSources).toBe(2);
      expect(aggregated.sources.has('stage-a')).toBe(true);
      expect(aggregated.sources.has('stage-b')).toBe(true);
    });
    
    it('should calculate fairness index', () => {
      const entityA1 = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      const entityA2 = new Entity('e2', 'Task', 50, 0, undefined, undefined, 'stage-a');
      const entityB1 = new Entity('e3', 'Task', 50, 0, undefined, undefined, 'stage-b');
      
      // A: 2 dequeued, B: 1 dequeued
      metrics.recordEnqueue(entityA1, 0);
      metrics.recordDequeue(entityA1, 10);
      metrics.recordEnqueue(entityA2, 5);
      metrics.recordDequeue(entityA2, 15);
      
      metrics.recordEnqueue(entityB1, 0);
      metrics.recordDequeue(entityB1, 10);
      
      const aggregated = metrics.collect(queue, 20);
      
      // Fairness should be < 1 (not perfectly fair)
      expect(aggregated.fairnessIndex).toBeLessThan(1);
      expect(aggregated.fairnessIndex).toBeGreaterThan(0.5);
    });
    
    it('should detect starvation', () => {
      const entityA = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      const entityB = new Entity('e2', 'Task', 50, 0, undefined, undefined, 'stage-b');
      
      // A gets dequeued, B doesn't
      metrics.recordEnqueue(entityA, 0);
      metrics.recordDequeue(entityA, 10);
      
      metrics.recordEnqueue(entityB, 0);
      // No dequeue for B!
      
      const aggregated = metrics.collect(queue, 100);  // 100s later
      
      const metricsB = aggregated.sources.get('stage-b');
      expect(metricsB?.starvationTime).toBeGreaterThan(60);
      expect(aggregated.starvedSources).toContain('stage-b');
    });
    
    it('should identify dominant source', () => {
      // Create many entities from A, few from B
      for (let i = 0; i < 10; i++) {
        const entity = new Entity(`ea${i}`, 'Task', 50, 0, undefined, undefined, 'stage-a');
        metrics.recordEnqueue(entity, i);
        metrics.recordDequeue(entity, i + 5);
      }
      
      for (let i = 0; i < 2; i++) {
        const entity = new Entity(`eb${i}`, 'Task', 50, 0, undefined, undefined, 'stage-b');
        metrics.recordEnqueue(entity, i);
        metrics.recordDequeue(entity, i + 5);
      }
      
      const aggregated = metrics.collect(queue, 20);
      
      expect(aggregated.dominantSource).toBe('stage-a');
    });
    
    it('should generate source analysis', () => {
      const entity = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      
      metrics.recordEnqueue(entity, 0);
      // Long wait = starvation
      
      const analysis = metrics.getSourceAnalysis(100);
      
      expect(analysis.sources.length).toBeGreaterThan(0);
      expect(analysis.problems.some(p => p.type === 'STARVATION')).toBe(true);
      expect(analysis.recommendations.length).toBeGreaterThan(0);
    });
  });
  
  describe('Source-aware Queue Operations', () => {
    it('should maintain source info through queue operations', () => {
      const queue = new FIFOQueue('test-queue', 'Test Queue');
      const entity = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      
      queue.enqueue(entity, 0);
      const dequeued = queue.dequeue(0);
      
      expect(dequeued?.sourceStage).toBe('stage-a');
    });
    
    it('should allow filtering entities by source', () => {
      const queue = new FIFOQueue('test-queue', 'Test Queue');
      
      const entityA = new Entity('e1', 'Task', 50, 0, undefined, undefined, 'stage-a');
      const entityB = new Entity('e2', 'Task', 50, 0, undefined, undefined, 'stage-b');
      const entityA2 = new Entity('e3', 'Task', 50, 0, undefined, undefined, 'stage-a');
      
      queue.enqueue(entityA, 0);
      queue.enqueue(entityB, 0);
      queue.enqueue(entityA2, 0);
      
      const fromA = queue.getEntities().filter((e: Entity) => e.sourceStage === 'stage-a');
      
      expect(fromA.length).toBe(2);
      expect(fromA[0]?.id).toBe('e1');
      expect(fromA[1]?.id).toBe('e3');
    });
  });
});
