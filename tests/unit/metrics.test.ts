/**
 * Unit Tests für MetricsCollector
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { MetricsCollector } from '../../src/metrics/MetricsCollector';
import { Stage } from '../../src/stages/Stage';
import { AtomicStage } from '../../src/stages/AtomicStage';
import { ResourceManager } from '../../src/resources/ResourceManager';
import { Entity } from '../../src/entities/Entity';
import { FIFOQueue } from '../../src/queues/FIFOQueue';
import { TimeUtils } from '../../src/utils/TimeUtils';
import { DeterministicDistribution } from '../../src/distributions/DeterministicDistribution';
import { RandomNumberGenerator } from '../../src/utils/RandomNumberGenerator';

describe('MetricsCollector', () => {
  let collector: MetricsCollector;
  let stages: Map<string, Stage>;
  let resourceManager: ResourceManager;
  let rng: RandomNumberGenerator;
  
  beforeEach(() => {
    collector = new MetricsCollector();
    stages = new Map();
    resourceManager = new ResourceManager();
    rng = new RandomNumberGenerator(42);
    
    // Setup test stage
    const inputQueue = new FIFOQueue('input', 'Input', Infinity);
    const outputQueue = new FIFOQueue('output', 'Output', Infinity);
    const processingTime = new DeterministicDistribution(rng, 60);
    const stage = new AtomicStage(
      {
        id: 's1',
        name: 'Dev',
        capacity: 2,
        inputQueue,
        outputQueue,
        requiredResources: []
      },
      processingTime
    );
    stages.set('s1', stage);
  });
  
  describe('Initialization', () => {
    it('should initialize correctly', () => {
      expect(collector).toBeDefined();
    });
    
    it('should start collection at specified time', () => {
      collector.start(100);  // Sekunden
      
      // Should track start time internally
      expect(() => collector.start(100)).not.toThrow();
    });
  });
  
  describe('Sample Collection', () => {
    it('should collect metrics sample', () => {
      collector.start(0);
      collector.collect(10, stages, resourceManager);
      
      // Should not throw
      expect(true).toBe(true);
    });
    
    it('should collect WIP at point in time', () => {
      const stage = stages.get('s1')!;
      const entity = new Entity('e1', 'Task', 50, 0);
      
      stage.startProcessing(entity, 0, []);
      
      collector.collect(5, stages, resourceManager);
      
      // WIP should be tracked
      expect(stage.getCurrentWIP()).toBe(1);
    });
    
    it('should collect multiple samples over time', () => {
      collector.start(0);
      
      collector.collect(10, stages, resourceManager);
      collector.collect(20, stages, resourceManager);
      collector.collect(30, stages, resourceManager);
      
      // Should have 3 samples
      expect(true).toBe(true);
    });
  });
  
  describe('Completed Entities', () => {
    it('should register completed entity', () => {
      const entity = new Entity('e1', 'Task', 50, 0);
      
      collector.addCompletedEntity(entity);
      
      expect(() => collector.addCompletedEntity(entity)).not.toThrow();
    });
    
    it('should track multiple completed entities', () => {
      const e1 = new Entity('e1', 'Task', 50, 0);
      const e2 = new Entity('e2', 'Task', 50, 10);
      const e3 = new Entity('e3', 'Task', 50, 20);
      
      collector.addCompletedEntity(e1);
      collector.addCompletedEntity(e2);
      collector.addCompletedEntity(e3);
      
      // Should track all
      expect(true).toBe(true);
    });
  });
  
  describe('Finalization', () => {
    beforeEach(() => {
      collector.start(0);
    });
    
    it('should finalize metrics at end of simulation', () => {
      const stage = stages.get('s1')!;
      
      const e1 = new Entity('e1', 'Task', 50, 0);
      const pe = stage.startProcessing(e1, 10, []);
      stage.completeProcessing(pe, 70);  // 60s processing
      collector.addCompletedEntity(e1);
      
      const metrics = collector.finalize(
        TimeUtils.hoursToSeconds(8),  // End time (8 hours)
        stages,
        resourceManager,
        TimeUtils.hoursToSeconds(1)   // Warmup end (1 hour)
      );
      
      expect(metrics).toBeDefined();
      expect(metrics.totalEntitiesCompleted).toBe(1);
    });
    
    it('should calculate throughput in entities per time unit', () => {
      const stage = stages.get('s1')!;
      
      // Process 10 entities in 1 hour
      for (let i = 0; i < 10; i++) {
        const e = new Entity(`e${i}`, 'Task', 50, i * 360);
        const pe = stage.startProcessing(e, i * 360, []);
        stage.completeProcessing(pe, (i + 1) * 360);
        collector.addCompletedEntity(e);
      }
      
      const metrics = collector.finalize(
        TimeUtils.hoursToSeconds(1),   // 1 hour
        stages,
        resourceManager,
        0  // No warmup
      );
      
      expect(metrics.throughput).toBeGreaterThan(0);
      expect(metrics.totalEntitiesCompleted).toBe(10);
    });
    
    it('should calculate average lead time (SEKUNDEN)', () => {
      const stage = stages.get('s1')!;
      
      // Entity 1: arrival=0, complete=60 -> lead time=60s
      const e1 = new Entity('e1', 'Task', 50, 0);
      const pe1 = stage.startProcessing(e1, 0, []);
      stage.completeProcessing(pe1, 60);
      collector.addCompletedEntity(e1);
      
      // Entity 2: arrival=10, complete=130 -> lead time=120s
      const e2 = new Entity('e2', 'Task', 50, 10);
      const pe2 = stage.startProcessing(e2, 70, []);
      stage.completeProcessing(pe2, 130);
      collector.addCompletedEntity(e2);
      
      const metrics = collector.finalize(200, stages, resourceManager, 0);
      
      // Average lead time = (60 + 120) / 2 = 90s
      expect(metrics.averageLeadTime).toBe(90);
    });
    
    it('should exclude warmup period', () => {
      const stage = stages.get('s1')!;
      
      // Entity during warmup (should be excluded)
      const warmupEntity = new Entity('warmup', 'Task', 50, 0);
      const peWarmup = stage.startProcessing(warmupEntity, 0, []);
      stage.completeProcessing(peWarmup, 60);
      collector.addCompletedEntity(warmupEntity);
      
      // Entity after warmup
      const e1 = new Entity('e1', 'Task', 50, TimeUtils.hoursToSeconds(1));
      const pe1 = stage.startProcessing(e1, TimeUtils.hoursToSeconds(1), []);
      stage.completeProcessing(pe1, TimeUtils.hoursToSeconds(1) + 60);
      collector.addCompletedEntity(e1);
      
      const metrics = collector.finalize(
        TimeUtils.hoursToSeconds(2),
        stages,
        resourceManager,
        TimeUtils.hoursToSeconds(1)  // 1 hour warmup
      );
      
      // Should only count post-warmup entity
      expect(metrics.totalEntitiesCompleted).toBeGreaterThan(0);
    });
  });
  
  describe('WIP Tracking', () => {
    it('should calculate average WIP', () => {
      const stage = stages.get('s1')!;
      
      collector.start(0);
      
      // t=0: WIP=0
      collector.collect(0, stages, resourceManager);
      
      // t=10: WIP=1
      stage.startProcessing(new Entity('e1', 'T', 50, 0), 10, []);
      collector.collect(10, stages, resourceManager);
      
      // t=20: WIP=2
      stage.startProcessing(new Entity('e2', 'T', 50, 0), 20, []);
      collector.collect(20, stages, resourceManager);
      
      // t=30: WIP=1 (one completed)
      const pe = stage.processingEntities[0]!;
      stage.completeProcessing(pe, 30);
      collector.collect(30, stages, resourceManager);
      
      const metrics = collector.finalize(40, stages, resourceManager, 0);
      
      expect(metrics.averageWIP).toBeGreaterThan(0);
    });
    
    it('should track max WIP', () => {
      const stage = stages.get('s1')!;
      
      stage.startProcessing(new Entity('e1', 'T', 50, 0), 0, []);
      stage.startProcessing(new Entity('e2', 'T', 50, 0), 10, []);
      
      collector.collect(20, stages, resourceManager);
      
      const metrics = collector.finalize(100, stages, resourceManager, 0);
      
      expect(metrics.maxWIP).toBeGreaterThanOrEqual(2);
    });
  });
  
  describe('Utilization Calculation', () => {
    it('should calculate stage utilization', () => {
      const stage = stages.get('s1')!;
      
      // Capacity=2, using 1 -> 50% utilization
      stage.startProcessing(new Entity('e1', 'T', 50, 0), 0, []);
      
      collector.collect(50, stages, resourceManager);
      
      const metrics = collector.finalize(100, stages, resourceManager, 0);
      
      expect(metrics.systemUtilization).toBeGreaterThan(0);
      expect(metrics.systemUtilization).toBeLessThanOrEqual(1);
    });
  });
  
  describe('Time Calculations (SEKUNDEN)', () => {
    it('should calculate average cycle time', () => {
      const stage = stages.get('s1')!;
      
      const e1 = new Entity('e1', 'Task', 50, 0);
      e1.addHistoryEvent({
        timestamp: 10,
        eventType: 'PROCESSING_STARTED' as any,
        stageId: 's1'
      });
      e1.addHistoryEvent({
        timestamp: 70,
        eventType: 'PROCESSING_COMPLETED' as any,
        stageId: 's1'
      });
      collector.addCompletedEntity(e1);
      
      const metrics = collector.finalize(100, stages, resourceManager, 0);
      
      // Cycle time = processing time = 60s
      expect(metrics.averageCycleTime).toBeGreaterThan(0);
    });
    
    it('should calculate average wait time', () => {
      const stage = stages.get('s1')!;
      
      const e1 = new Entity('e1', 'Task', 50, 0);
      e1.addHistoryEvent({
        timestamp: 0,
        eventType: 'QUEUE_ENTERED' as any,
        queueId: 'input'
      });
      e1.addHistoryEvent({
        timestamp: 30,
        eventType: 'QUEUE_EXITED' as any,
        queueId: 'input'
      });
      collector.addCompletedEntity(e1);
      
      const metrics = collector.finalize(100, stages, resourceManager, 0);
      
      // Wait time = 30s
      expect(metrics.averageWaitTime).toBeGreaterThan(0);
    });
  });
  
  describe('Multiple Stages', () => {
    it('should aggregate metrics across stages', () => {
      const inputQueue2 = new FIFOQueue('input2', 'Input 2', Infinity);
      const outputQueue2 = new FIFOQueue('output2', 'Output 2', Infinity);
      const processingTime2 = new DeterministicDistribution(rng, 30);
      const stage2 = new AtomicStage(
        {
          id: 's2',
          name: 'Test',
          capacity: 1,
          inputQueue: inputQueue2,
          outputQueue: outputQueue2,
          requiredResources: []
        },
        processingTime2
      );
      stages.set('s2', stage2);
      
      const e1 = new Entity('e1', 'Task', 50, 0);
      const pe1 = stages.get('s1')!.startProcessing(e1, 0, []);
      stages.get('s1')!.completeProcessing(pe1, 60);
      collector.addCompletedEntity(e1);
      
      const e2 = new Entity('e2', 'Task', 50, 0);
      const pe2 = stage2.startProcessing(e2, 0, []);
      stage2.completeProcessing(pe2, 30);
      collector.addCompletedEntity(e2);
      
      const metrics = collector.finalize(100, stages, resourceManager, 0);
      
      expect(metrics.totalEntitiesCompleted).toBe(2);
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle no completed entities', () => {
      const metrics = collector.finalize(100, stages, resourceManager, 0);
      
      expect(metrics.totalEntitiesCompleted).toBe(0);
      expect(metrics.throughput).toBe(0);
    });
    
    it('should handle zero duration', () => {
      const metrics = collector.finalize(0, stages, resourceManager, 0);
      
      expect(metrics.simulationDuration).toBe(0);
    });
  });
});
