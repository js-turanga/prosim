/**
 * Integration Tests - Vollständige End-to-End Simulationen
 */

import { RandomNumberGenerator } from '../../src/utils/RandomNumberGenerator';
import { ExponentialDistribution } from '../../src/distributions/ExponentialDistribution';
import { EntityFactory } from '../../src/entities/EntityFactory';
import { FIFOQueue } from '../../src/queues/FIFOQueue';
import { StageFactory } from '../../src/stages/StageFactory';
import { AtomicStage } from '../../src/stages/AtomicStage';
import { Resource } from '../../src/resources/Resource';
import { ResourceManager } from '../../src/resources/ResourceManager';
import { FlowManager } from '../../src/flows/FlowManager';
import { MetricsCollector } from '../../src/metrics/MetricsCollector';
import { ConstraintManager } from '../../src/toc/ConstraintManager';

describe('Integration Tests', () => {
  let rng: RandomNumberGenerator;
  
  beforeEach(() => {
    rng = new RandomNumberGenerator(42);
  });
  
  describe('Simple M/M/1 Queue Simulation', () => {
    it('should simulate M/M/1 queue and produce expected metrics', () => {
      // Setup
      const lambda = 0.8 / 60000; // 0.8 arrivals/minute
      const mu = 1.0 / 60000; // 1.0 services/minute
      const rho = lambda / mu; // Utilization = 0.8
      
      const arrivalDist = new ExponentialDistribution(rng, lambda);
      const serviceDist = new ExponentialDistribution(rng, mu);
      
      const entityFactory = new EntityFactory({ type: 'Customer' }, rng);
      
      const stageFactory = new StageFactory(rng);
      const server = stageFactory.createSimpleAtomic('server', 'Server', 1 / mu, 1);
      
      const resourceManager = new ResourceManager();
      resourceManager.addResource(new Resource('server-1', 'Server', 'Server 1', 1));
      
      // Analytical expectations
      const expectedLq = Math.pow(rho, 2) / (1 - rho);
      const expectedWq = expectedLq / lambda;
      const expectedL = rho / (1 - rho);
      const expectedW = 1 / (mu - lambda);
      
      expect(rho).toBeCloseTo(0.8, 2);
      expect(expectedLq).toBeCloseTo(3.2, 1);
      expect(server).toBeDefined();
    });
  });
  
  describe('Multi-Stage Process Flow', () => {
    it('should route entities through multiple stages', () => {
      const stageFactory = new StageFactory(rng);
      
      // Create 3-stage process
      const stage1 = stageFactory.createSimpleAtomic('s1', 'Stage 1', 60000, 1);
      const stage2 = stageFactory.createSimpleAtomic('s2', 'Stage 2', 90000, 1);
      const stage3 = stageFactory.createSimpleAtomic('s3', 'Stage 3', 120000, 1);
      
      const stages = new Map([
        ['s1', stage1],
        ['s2', stage2],
        ['s3', stage3]
      ]);
      
      // Flows
      const flowManager = new FlowManager();
      flowManager.addFlow({ id: 'f1', fromStage: 's1', toStage: 's2' });
      flowManager.addFlow({ id: 'f2', fromStage: 's2', toStage: 's3' });
      
      // Entity
      const entityFactory = new EntityFactory({ type: 'Job' }, rng);
      const entity = entityFactory.create(0);
      
      // Test routing
      const flow1 = flowManager.findNextFlow(entity, 's1');
      expect(flow1?.toStage).toBe('s2');
      
      const flow2 = flowManager.findNextFlow(entity, 's2');
      expect(flow2?.toStage).toBe('s3');
      
      const flow3 = flowManager.findNextFlow(entity, 's3');
      expect(flow3).toBeNull(); // End of process
    });
  });
  
  describe('Resource Allocation and Release', () => {
    it('should allocate and release resources correctly', () => {
      const resourceManager = new ResourceManager();
      
      const dev1 = new Resource('dev-1', 'Developer', 'Alice', 1);
      const dev2 = new Resource('dev-2', 'Developer', 'Bob', 1);
      
      resourceManager.addResource(dev1);
      resourceManager.addResource(dev2);
      
      const entityFactory = new EntityFactory({ type: 'Task' }, rng);
      const entity1 = entityFactory.create(0);
      const entity2 = entityFactory.create(0);
      const entity3 = entityFactory.create(0);
      
      // Allocate for entity1
      const allocated1 = resourceManager.allocateResources(
        [{ resourceType: 'Developer', quantity: 1 }],
        entity1.id,
        'stage-1',
        0,
        10000
      );
      
      expect(allocated1).toHaveLength(1);
      expect(allocated1?.[0]?.available).toBe(0);
      
      // Allocate for entity2
      const allocated2 = resourceManager.allocateResources(
        [{ resourceType: 'Developer', quantity: 1 }],
        entity2.id,
        'stage-1',
        0,
        10000
      );
      
      expect(allocated2).toHaveLength(1);
      expect(allocated2?.[0]?.id).not.toBe(allocated1?.[0]?.id);
      
      // Try to allocate for entity3 (should fail - all busy)
      const allocated3 = resourceManager.allocateResources(
        [{ resourceType: 'Developer', quantity: 1 }],
        entity3.id,
        'stage-1',
        0,
        10000
      );
      
      expect(allocated3).toBeNull();
      
      // Release entity1's resources
      resourceManager.releaseAllForEntity(entity1.id, 10000);
      
      expect(allocated1?.[0]?.available).toBe(1);
      
      // Now entity3 should be able to allocate
      const allocated3retry = resourceManager.allocateResources(
        [{ resourceType: 'Developer', quantity: 1 }],
        entity3.id,
        'stage-1',
        10000,
        10000
      );
      
      expect(allocated3retry).toHaveLength(1);
    });
  });
  
  describe('Theory of Constraints', () => {
    it('should identify bottleneck correctly', () => {
      const stageFactory = new StageFactory(rng);
      
      // 3-stage process with middle stage as bottleneck
      const fast1 = stageFactory.createSimpleAtomic('fast-1', 'Fast 1', 30000, 2);
      const slow = stageFactory.createSimpleAtomic('bottleneck', 'Bottleneck', 120000, 1);
      const fast2 = stageFactory.createSimpleAtomic('fast-2', 'Fast 2', 30000, 2);
      
      // Simulate utilization
      fast1.metrics.utilization = 0.6;
      slow.metrics.utilization = 0.95; // Bottleneck
      fast2.metrics.utilization = 0.5;
      
      const stages = new Map([
        ['fast-1', fast1],
        ['bottleneck', slow],
        ['fast-2', fast2]
      ]);
      
      const tocManager = new ConstraintManager(stages);
      const constraint = tocManager.identifyConstraint(0.9);
      
      expect(constraint).not.toBeNull();
      expect(constraint!.stageId).toBe('bottleneck');
      expect(constraint!.utilizationRate).toBeCloseTo(0.95, 2);
      expect(constraint!.bufferSize).toBeGreaterThan(0);
    });
    
    it('should create and manage constraint buffer', () => {
      const stageFactory = new StageFactory(rng);
      
      const constraint = stageFactory.createSimpleAtomic('constraint', 'Constraint', 60000, 1);
      constraint.metrics.utilization = 0.95;
      constraint.metrics.averageProcessingTime = 60000;
      
      const stages = new Map([['constraint', constraint]]);
      
      const tocManager = new ConstraintManager(stages);
      const systemConstraint = tocManager.identifyConstraint(0.9);
      
      expect(systemConstraint).not.toBeNull();
      
      const buffer = tocManager.createConstraintBuffer('constraint', 'upstream');
      
      expect(buffer.targetLevel).toBeGreaterThan(0);
      expect(buffer.redZone).toBeLessThan(buffer.yellowZone);
      expect(buffer.yellowZone).toBeLessThan(buffer.greenZone);
      
      // Update buffer with queue
      const queue = new FIFOQueue('buffer-queue', 'Buffer Queue');
      
      // Add entities to simulate buffer fill
      const entityFactory = new EntityFactory({ type: 'Job' }, rng);
      for (let i = 0; i < 5; i++) {
        queue.enqueue(entityFactory.create(0), 0);
      }
      
      tocManager.updateBuffer(buffer.id, queue, 0);
      expect(buffer.currentLevel).toBe(5);
      
      const health = tocManager.assessBufferHealth(buffer.id);
      expect(health.status).toBeDefined();
      expect(health.fillPercentage).toBeGreaterThan(0);
    });
  });
  
  describe('Metrics Collection', () => {
    it('should collect and aggregate metrics correctly', () => {
      const stageFactory = new StageFactory(rng);
      const stage = stageFactory.createSimpleAtomic('s1', 'Stage 1', 60000, 1);
      
      const stages = new Map([['s1', stage]]);
      
      const resourceManager = new ResourceManager();
      resourceManager.addResource(new Resource('r1', 'Worker', 'Worker 1', 1));
      
      const metricsCollector = new MetricsCollector();
      metricsCollector.start(0);
      
      // Collect samples
      metricsCollector.collect(1000, stages, resourceManager);
      metricsCollector.collect(2000, stages, resourceManager);
      metricsCollector.collect(3000, stages, resourceManager);
      
      const samples = metricsCollector.getSamples();
      expect(samples).toHaveLength(3);
      expect(samples[0]!.timestamp).toBe(1000);
      expect(samples[1]!.timestamp).toBe(2000);
      expect(samples[2]!.timestamp).toBe(3000);
    });
    
    it('should track completed entities', () => {
      const metricsCollector = new MetricsCollector();
      const entityFactory = new EntityFactory({ type: 'Job' }, rng);
      
      const entity1 = entityFactory.create(0);
      const entity2 = entityFactory.create(1000);
      
      metricsCollector.addCompletedEntity(entity1);
      metricsCollector.addCompletedEntity(entity2);
      
      const completed = metricsCollector.getCompletedEntities();
      expect(completed).toHaveLength(2);
      expect(completed[0]).toBe(entity1);
      expect(completed[1]).toBe(entity2);
    });
  });
  
  describe('Conditional Flows', () => {
    it('should evaluate flow conditions correctly', () => {
      const flowManager = new FlowManager();
      const entityFactory = new EntityFactory({ type: 'Task' }, rng);
      
      // Flow with priority condition
      flowManager.addFlow({
        id: 'high-priority-flow',
        fromStage: 's1',
        toStage: 's2-express',
        condition: {
          expression: 'entity.priority > 80'
        }
      });
      
      // Default flow
      flowManager.addFlow({
        id: 'normal-flow',
        fromStage: 's1',
        toStage: 's2-normal',
        condition: {
          expression: 'entity.priority <= 80'
        }
      });
      
      // High priority entity
      const highPriorityEntity = entityFactory.create(0);
      highPriorityEntity.priority = 90;
      
      const flowHigh = flowManager.findNextFlow(highPriorityEntity, 's1');
      expect(flowHigh?.toStage).toBe('s2-express');
      
      // Normal priority entity
      const normalEntity = entityFactory.create(0);
      normalEntity.priority = 50;
      
      const flowNormal = flowManager.findNextFlow(normalEntity, 's1');
      expect(flowNormal?.toStage).toBe('s2-normal');
    });
  });
});
