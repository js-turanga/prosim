/**
 * Unit Tests für Preemption Manager
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { PreemptionManager } from '../../src/preemption/PreemptionManager';
import {
  PreemptionPolicy,
  PreemptionMode,
  InterruptTrigger,
  InterruptTriggerType
} from '../../src/types/preemption.types';
import { Entity } from '../../src/entities/Entity';
import { ProcessingEntity } from '../../src/types/stage.types';
import { AtomicStage } from '../../src/stages/AtomicStage';
import { TimeUtils } from '../../src/utils/TimeUtils';

describe('PreemptionManager', () => {
  let manager: PreemptionManager;
  let stage: AtomicStage;
  
  beforeEach(() => {
    // Mock Stage
    stage = {
      id: 'test-stage',
      name: 'Test Stage'
    } as any;
  });
  
  describe('Initialization', () => {
    it('should be disabled by default', () => {
      manager = new PreemptionManager();
      
      expect(manager.isEnabled()).toBe(false);
    });
    
    it('should enable when policy provided', () => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 1,  // 1 Sekunde
        resumptionPenalty: 0.1  // 10%
      };
      
      manager = new PreemptionManager(policy);
      
      expect(manager.isEnabled()).toBe(true);
    });
    
    it('should respect enabled flag', () => {
      const policy: PreemptionPolicy = {
        enabled: false,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 1,
        resumptionPenalty: 0.1
      };
      
      manager = new PreemptionManager(policy);
      
      expect(manager.isEnabled()).toBe(false);
    });
  });
  
  describe('Priority-Based Preemption', () => {
    beforeEach(() => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 1,
        resumptionPenalty: 0.1
      };
      manager = new PreemptionManager(policy);
    });
    
    it('should preempt when higher priority arrives', () => {
      const highPriorityEntity = new Entity('high', 'Task', 90, 0);
      const lowPriorityEntity = new Entity('low', 'Task', 30, 0);
      
      const processingEntity: ProcessingEntity = {
        entity: lowPriorityEntity,
        startTime: 0,
        expectedEndTime: 100,  // Sekunden
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: []
      };
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.PRIORITY_THRESHOLD,
        threshold: 10
      };
      
      const result = manager.shouldPreempt(
        trigger,
        highPriorityEntity,
        processingEntity,
        stage,
        50  // Sekunden
      );
      
      expect(result).toBe(true);
    });
    
    it('should NOT preempt when lower priority arrives', () => {
      const lowPriorityEntity = new Entity('low', 'Task', 30, 0);
      const highPriorityEntity = new Entity('high', 'Task', 90, 0);
      
      const processingEntity: ProcessingEntity = {
        entity: highPriorityEntity,
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.PRIORITY_THRESHOLD,
        threshold: 10
      };
      
      const result = manager.shouldPreempt(
        trigger,
        lowPriorityEntity,
        processingEntity,
        stage,
        50
      );
      
      expect(result).toBe(false);
    });
  });
  
  describe('Trigger Evaluation', () => {
    beforeEach(() => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 1,
        resumptionPenalty: 0.1
      };
      manager = new PreemptionManager(policy);
    });
    
    it('should evaluate PRIORITY_THRESHOLD trigger', () => {
      const incomingEntity = new Entity('incoming', 'Task', 80, 0);
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      // Threshold = 20, Diff = 30 -> should preempt
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.PRIORITY_THRESHOLD,
        threshold: 20
      };
      
      const result = manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 0);
      expect(result).toBe(true);
      
      // Threshold = 40, Diff = 30 -> should NOT preempt
      trigger.threshold = 40;
      const result2 = manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 0);
      expect(result2).toBe(false);
    });
    
    it('should evaluate SLA_PROXIMITY trigger', () => {
      const incomingEntity = new Entity('incoming', 'Task', 50, 0);
      incomingEntity.dueDate = 110;  // Due at 110 Sekunden
      
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.SLA_PROXIMITY,
        threshold: 15  // 15 Sekunden
      };
      
      // At t=100, time until due = 10s < 15s -> should preempt
      const result = manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 100);
      expect(result).toBe(true);
      
      // At t=50, time until due = 60s > 15s -> should NOT preempt
      const result2 = manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 50);
      expect(result2).toBe(false);
    });
    
    it('should evaluate BUSINESS_VALUE trigger', () => {
      const incomingEntity = new Entity('incoming', 'Task', 50, 0);
      incomingEntity.setAttribute('businessValue', 100);
      
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      processingEntity.entity.setAttribute('businessValue', 40);
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.BUSINESS_VALUE,
        threshold: 50
      };
      
      // Value diff = 60 > 50 -> should preempt
      const result = manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 0);
      expect(result).toBe(true);
    });
    
    it('should evaluate DEADLINE trigger', () => {
      const incomingEntity = new Entity('incoming', 'Task', 50, 0);
      incomingEntity.dueDate = 120;  // Due at 120s
      
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      processingEntity.entity.dueDate = 200;  // Due at 200s
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.DEADLINE
      };
      
      // At t=100: incoming urgency=20s, processing urgency=100s -> should preempt
      const result = manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 100);
      expect(result).toBe(true);
    });
    
    it('should handle CUSTOM trigger', () => {
      const incomingEntity = new Entity('incoming', 'Task', 80, 0);
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.CUSTOM,
        condition: (incoming, processing, currentTime) => {
          return incoming.priority > 70 && currentTime > 50;
        }
      };
      
      // t=30: priority > 70 but time < 50 -> false
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 30)).toBe(false);
      
      // t=60: priority > 70 and time > 50 -> true
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 60)).toBe(true);
    });
  });
  
  describe('Preemptability Checks', () => {
    it('should respect minProcessingTime', () => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 1,
        resumptionPenalty: 0.1,
        preemptabilityCheck: {
          minProcessingTime: 30  // 30 Sekunden
        }
      };
      manager = new PreemptionManager(policy);
      
      const incomingEntity = new Entity('incoming', 'Task', 90, 0);
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.PRIORITY_THRESHOLD,
        threshold: 10
      };
      
      // At t=20: processing time = 20s < 30s -> NOT preemptable
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 20)).toBe(false);
      
      // At t=40: processing time = 40s > 30s -> preemptable
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 40)).toBe(true);
    });
    
    it('should respect maxInterruptsPerEntity', () => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 1,
        resumptionPenalty: 0.1,
        maxInterruptsPerEntity: 2
      };
      manager = new PreemptionManager(policy);
      
      const incomingEntity = new Entity('incoming', 'Task', 90, 0);
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.PRIORITY_THRESHOLD,
        threshold: 10
      };
      
      // 0 interrupts -> should preempt
      processingEntity.entity.interruptCount = 0;
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 0)).toBe(true);
      
      // 1 interrupt -> should preempt
      processingEntity.entity.interruptCount = 1;
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 0)).toBe(true);
      
      // 2 interrupts -> should NOT preempt (max reached)
      processingEntity.entity.interruptCount = 2;
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 0)).toBe(false);
    });
    
    it('should respect cooldownPeriod', () => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 1,
        resumptionPenalty: 0.1,
        cooldownPeriod: 10  // 10 Sekunden
      };
      manager = new PreemptionManager(policy);
      
      const incomingEntity = new Entity('incoming', 'Task', 90, 0);
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      // Mock last interrupt time
      processingEntity.entity.interruptCount = 1;
      processingEntity.entity.lastInterruptTime = 50;
      
      const trigger: InterruptTrigger = {
        type: InterruptTriggerType.PRIORITY_THRESHOLD,
        threshold: 10
      };
      
      // At t=55: 5s since interrupt < 10s cooldown -> should NOT preempt
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 55)).toBe(false);
      
      // At t=65: 15s since interrupt > 10s cooldown -> should preempt
      expect(manager.shouldPreempt(trigger, incomingEntity, processingEntity, stage, 65)).toBe(true);
    });
  });
  
  describe('Preemption Execution', () => {
    beforeEach(() => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 2,     // 2 Sekunden
        resumptionPenalty: 0.15   // 15%
      };
      manager = new PreemptionManager(policy);
    });
    
    it('should calculate correct context switch time', () => {
      const incomingEntity = new Entity('incoming', 'Task', 90, 0);
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 10,
        expectedEndTime: 110,  // 100s duration
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      const result = manager.preempt(processingEntity, incomingEntity, 60);
      
      expect(result.contextSwitchTime).toBe(2);  // Sekunden
    });
    
    it('should calculate correct resumption penalty', () => {
      const incomingEntity = new Entity('incoming', 'Task', 90, 0);
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 10,
        expectedEndTime: 110,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      const result = manager.preempt(processingEntity, incomingEntity, 60);
      
      expect(result.resumptionPenalty).toBe(0.15);  // 15%
    });
    
    it('should apply resumption penalty to remaining time', () => {
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,  // 100s total
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      // At t=40: elapsed=40s, remaining=60s
      const result = manager.preempt(processingEntity, new Entity('x', 'T', 90, 0), 40);
      
      expect(result.elapsedTime).toBe(40);
      expect(result.remainingTime).toBe(60 * 1.15);  // 60s + 15% = 69s
    });
    
    it('should update entity interrupt count', () => {
      const processingEntity: ProcessingEntity = {
        entity: new Entity('processing', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,  // Sekunden
        remainingTime: 50,  // Sekunden
        allocatedResourceIds: [],
      };
      
      expect(processingEntity.entity.interruptCount).toBe(0);
      
      manager.preempt(processingEntity, new Entity('x', 'T', 90, 0), 50);
      
      expect(processingEntity.entity.interruptCount).toBe(1);
      expect(processingEntity.entity.isPreempted).toBe(true);
    });
  });
  
  describe('Statistics', () => {
    beforeEach(() => {
      const policy: PreemptionPolicy = {
        enabled: true,
        mode: PreemptionMode.PRIORITY_BASED,
        contextSwitchTime: 2,
        resumptionPenalty: 0.1
      };
      manager = new PreemptionManager(policy);
    });
    
    it('should track preemption statistics', () => {
      const pe1: ProcessingEntity = {
        entity: new Entity('e1', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,
        remainingTime: 50,
        allocatedResourceIds: [],
      };
      
      const pe2: ProcessingEntity = {
        entity: new Entity('e2', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,
        remainingTime: 50,
        allocatedResourceIds: [],
      };
      
      manager.preempt(pe1, new Entity('x', 'T', 90, 0), 50);
      manager.preempt(pe2, new Entity('y', 'T', 90, 0), 60);
      manager.preempt(pe1, new Entity('z', 'T', 90, 0), 70);  // e1 preempted again
      
      const stats = manager.getStatistics();
      
      expect(stats.enabled).toBe(true);
      expect(stats.mode).toBe(PreemptionMode.PRIORITY_BASED);
      expect(stats.totalPreemptions).toBe(3);
      expect(stats.entitiesPreempted).toBe(2);  // e1 and e2
      expect(stats.averageContextSwitchTime).toBe(2);  // Sekunden
      expect(stats.averageResumptionPenalty).toBeCloseTo(0.1);
      expect(stats.totalContextSwitchTime).toBe(6);  // 3 * 2s
      expect(stats.preemptionRate).toBe(1.5);  // 3 preemptions / 2 entities
    });
    
    it('should reset statistics', () => {
      const pe: ProcessingEntity = {
        entity: new Entity('e1', 'Task', 50, 0),
        startTime: 0,
        expectedEndTime: 100,
        elapsedTime: 50,
        remainingTime: 50,
        allocatedResourceIds: [],
      };
      
      manager.preempt(pe, new Entity('x', 'T', 90, 0), 50);
      
      let stats = manager.getStatistics();
      expect(stats.totalPreemptions).toBe(1);
      
      manager.resetStatistics();
      
      stats = manager.getStatistics();
      expect(stats.totalPreemptions).toBe(0);
      expect(stats.entitiesPreempted).toBe(0);
      expect(stats.totalContextSwitchTime).toBe(0);
    });
  });
});
