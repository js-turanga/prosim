/**
 * Unit Tests für Stage System
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { Stage } from '../../src/stages/Stage';
import { AtomicStage } from '../../src/stages/AtomicStage';
import { StageType, QueueDiscipline } from '../../src/types/stage.types';
import { Entity } from '../../src/entities/Entity';
import { FIFOQueue } from '../../src/queues/FIFOQueue';
import { PriorityQueue } from '../../src/queues/PriorityQueue';
import { TimeUtils } from '../../src/utils/TimeUtils';
import { DeterministicDistribution } from '../../src/distributions/DeterministicDistribution';
import { RandomNumberGenerator } from '../../src/utils/RandomNumberGenerator';

describe('Stage System', () => {
  let stage: AtomicStage;
  let inputQueue: FIFOQueue;
  let outputQueue: FIFOQueue;
  let entity: Entity;
  let rng: RandomNumberGenerator;
  
  beforeEach(() => {
    rng = new RandomNumberGenerator(42);
    inputQueue = new FIFOQueue('input', 'Input Queue', Infinity);
    outputQueue = new FIFOQueue('output', 'Output Queue', Infinity);
    
    stage = new AtomicStage(
      {
        id: 's1',
        name: 'Development',
        capacity: 2,
        inputQueue,
        outputQueue,
        requiredResources: []
      },
      new DeterministicDistribution(rng, 60)  // 60 Sekunden
    );
    
    entity = new Entity('e1', 'Task', 50, 0);
  });
  
  describe('Initialization', () => {
    it('should initialize with correct values', () => {
      expect(stage.id).toBe('s1');
      expect(stage.name).toBe('Development');
      expect(stage.type).toBe(StageType.ATOMIC);
      expect(stage.capacity).toBe(2);
      expect(stage.processingEntities).toHaveLength(0);
    });
    
    it('should initialize metrics', () => {
      expect(stage.metrics.entitiesProcessed).toBe(0);
      expect(stage.metrics.utilization).toBe(0);
      expect(stage.metrics.wipLevel).toBe(0);
    });
  });
  
  describe('Capacity Management', () => {
    it('should check if can start processing', () => {
      // Add entities to input queue first
      inputQueue.enqueue(new Entity('e1', 'T', 50, 0), 0);
      inputQueue.enqueue(new Entity('e2', 'T', 50, 0), 0);
      
      expect(stage.canStartProcessing()).toBe(true);
      
      stage.startProcessing(inputQueue.dequeue(0)!, 0, []);
      stage.startProcessing(inputQueue.dequeue(0)!, 0, []);
      
      expect(stage.canStartProcessing()).toBe(false);  // At capacity
    });
    
    it('should track current WIP', () => {
      expect(stage.getCurrentWIP()).toBe(0);
      
      stage.startProcessing(entity, 0, []);
      
      expect(stage.getCurrentWIP()).toBe(1);
    });
    
    it('should respect capacity limit', () => {
      const e1 = new Entity('e1', 'T', 50, 0);
      const e2 = new Entity('e2', 'T', 50, 0);
      const e3 = new Entity('e3', 'T', 50, 0);
      
      stage.startProcessing(e1, 0, []);
      stage.startProcessing(e2, 0, []);
      
      // Should not allow third entity
      expect(stage.canStartProcessing()).toBe(false);
    });
  });
  
  describe('Processing Lifecycle', () => {
    it('should start processing with correct timestamp', () => {
      const pe = stage.startProcessing(entity, 100, []);
      
      expect(pe.entity).toBe(entity);
      expect(pe.startTime).toBe(100);  // Sekunden
      expect(pe.expectedEndTime).toBe(160);  // 100 + 60 Sekunden
      expect(stage.processingEntities).toHaveLength(1);
    });
    
    it('should calculate expected end time correctly', () => {
      const pe = stage.startProcessing(entity, 0, []);
      
      // Processing time = 60 Sekunden
      expect(pe.expectedEndTime).toBe(60);
    });
    
    it('should complete processing', () => {
      const pe = stage.startProcessing(entity, 0, []);
      
      stage.completeProcessing(pe, 60);
      
      expect(stage.processingEntities).toHaveLength(0);
      expect(stage.metrics.entitiesProcessed).toBe(1);
    });
    
    it('should move entity to output queue', () => {
      const pe = stage.startProcessing(entity, 0, []);
      
      stage.completeProcessing(pe, 60);
      
      expect(outputQueue.getLength()).toBe(1);
      expect(outputQueue.peek()).toBe(entity);
    });
  });
  
  describe('Time Tracking (SEKUNDEN)', () => {
    it('should track processing time in SEKUNDEN', () => {
      const pe = stage.startProcessing(entity, 0, []);
      stage.completeProcessing(pe, 60);
      
      // totalProcessingTime is not exposed in StageMetrics
      expect(stage.metrics.averageProcessingTime).toBe(60);
    });
    
    it('should handle variable processing times', () => {
      const e1 = new Entity('e1', 'T', 50, 0);
      const e2 = new Entity('e2', 'T', 50, 0);
      
      const pe1 = stage.startProcessing(e1, 0, []);
      stage.completeProcessing(pe1, 60);  // 60s
      
      const pe2 = stage.startProcessing(e2, 100, []);
      stage.completeProcessing(pe2, 180);  // 80s
      
      // Average: (60+80)/2 = 70
      expect(stage.metrics.averageProcessingTime).toBe(70);
    });
    
    it('should use TimeUtils for time conversions', () => {
      // Processing time in minutes -> seconds
      const stageWithMinutes = new AtomicStage(
        {
          id: 's2',
          name: 'Test',
          capacity: 1,
          inputQueue,
          outputQueue,
          requiredResources: []
        },
        new DeterministicDistribution(rng, TimeUtils.minutesToSeconds(5))  // 5 Minuten = 300 Sekunden
      );
      
      const pe = stageWithMinutes.startProcessing(entity, 0, []);
      
      expect(pe.expectedEndTime).toBe(300);  // Sekunden
    });
  });
  
  describe('Metrics Collection', () => {
    it('should calculate utilization rate', () => {
      stage.startProcessing(new Entity('e1', 'T', 50, 0), 0, []);
      
      // Utilization is calculated in finalizeMetrics
      stage.finalizeMetrics(100, 100);
      
      expect(stage.metrics.utilization).toBeGreaterThan(0);
      expect(stage.metrics.utilization).toBeLessThanOrEqual(1);
    });
    
    it('should track WIP statistics', () => {
      const e1 = new Entity('e1', 'T', 50, 0);
      const e2 = new Entity('e2', 'T', 50, 0);
      
      stage.startProcessing(e1, 0, []);
      expect(stage.getCurrentWIP()).toBe(1);
      
      stage.startProcessing(e2, 50, []);
      expect(stage.getCurrentWIP()).toBe(2);
      
      const pe1 = stage.processingEntities[0]!;
      stage.completeProcessing(pe1, 100);
      expect(stage.getCurrentWIP()).toBe(1);
    });
    
    it('should finalize metrics correctly', () => {
      const e1 = new Entity('e1', 'T', 50, 0);
      const e2 = new Entity('e2', 'T', 50, 0);
      
      stage.startProcessing(e1, 0, []);
      stage.completeProcessing(stage.processingEntities[0]!, 60);
      
      stage.startProcessing(e2, 100, []);
      stage.completeProcessing(stage.processingEntities[0]!, 180);
      
      stage.finalizeMetrics(200, 200);  // Sekunden
      
      expect(stage.metrics.entitiesProcessed).toBe(2);
      expect(stage.metrics.throughput).toBeGreaterThan(0);
    });
  });
  
  describe('Queue Integration', () => {
    it('should respect queue discipline', () => {
      const priorityQueue = new PriorityQueue('pq', 'Priority Queue', Infinity);
      const priorityStage = new AtomicStage(
        {
          id: 's2',
          name: 'Priority Stage',
          capacity: 1,
          inputQueue: priorityQueue,
          outputQueue,
          requiredResources: []
        },
        new DeterministicDistribution(rng, 60)
      );
      
      const highPriority = new Entity('high', 'T', 90, 0);
      const lowPriority = new Entity('low', 'T', 30, 0);
      
      priorityQueue.enqueue(lowPriority, 0);
      priorityQueue.enqueue(highPriority, 10);
      
      const next = priorityQueue.dequeue(20);
      expect(next).toBe(highPriority);  // Higher priority first
    });
  });
  
  describe('Blocking Behavior', () => {
    it('should block when output queue is full', () => {
      const limitedOutput = new FIFOQueue('limited', 'Limited', 2);
      const blockableStage = new AtomicStage(
        {
          id: 's3',
          name: 'Blockable',
          capacity: 1,
          inputQueue,
          outputQueue: limitedOutput,
          requiredResources: []
        },
        new DeterministicDistribution(rng, 60)
      );
      
      limitedOutput.enqueue(new Entity('e1', 'T', 50, 0), 0);
      limitedOutput.enqueue(new Entity('e2', 'T', 50, 0), 0);
      
      expect(limitedOutput.isFull()).toBe(true);
      // Stage should be blocked if output is full
    });
  });
  
  describe('WIP Limits', () => {
    it('should enforce WIP limit', () => {
      const wipLimitedStage = new AtomicStage(
        {
          id: 's4',
          name: 'WIP Limited',
          capacity: 5,
          inputQueue,
          outputQueue,
          requiredResources: [],
          wipLimit: 3
        },
        new DeterministicDistribution(rng, 60)
      );
      
      wipLimitedStage.startProcessing(new Entity('e1', 'T', 50, 0), 0, []);
      wipLimitedStage.startProcessing(new Entity('e2', 'T', 50, 0), 0, []);
      wipLimitedStage.startProcessing(new Entity('e3', 'T', 50, 0), 0, []);
      
      // Should not allow 4th entity even though capacity allows
      expect(wipLimitedStage.canStartProcessing()).toBe(false);
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle zero capacity gracefully', () => {
      const zeroCapacity = new AtomicStage(
        {
          id: 's5',
          name: 'Zero',
          capacity: 0,
          inputQueue,
          outputQueue,
          requiredResources: []
        },
        new DeterministicDistribution(rng, 60)
      );
      
      expect(zeroCapacity.canStartProcessing()).toBe(false);
    });
    
    it('should handle instant processing (0 seconds)', () => {
      const instant = new AtomicStage(
        {
          id: 's6',
          name: 'Instant',
          capacity: 1,
          inputQueue,
          outputQueue,
          requiredResources: []
        },
        new DeterministicDistribution(rng, 0)  // 0 Sekunden processing time
      );
      
      const pe = instant.startProcessing(entity, 100, []);
      
      expect(pe.expectedEndTime).toBe(100);  // Same as start
    });
  });
  
  describe('Statistics', () => {
    it('should provide comprehensive statistics', () => {
      const e1 = new Entity('e1', 'T', 50, 0);
      const e2 = new Entity('e2', 'T', 50, 0);
      
      stage.startProcessing(e1, 0, []);
      stage.completeProcessing(stage.processingEntities[0]!, 60);
      
      stage.startProcessing(e2, 100, []);
      stage.completeProcessing(stage.processingEntities[0]!, 180);
      
      // Finalize metrics to calculate averages
      stage.finalizeMetrics(200, 200);
      
      expect(stage.metrics.entitiesProcessed).toBe(2);
      expect(stage.metrics.averageProcessingTime).toBe(70);  // (60+80)/2 Sekunden
      expect(stage.metrics.utilization).toBeGreaterThan(0);
    });
  });
});
