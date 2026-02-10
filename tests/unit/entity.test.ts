/**
 * Unit Tests für Entity
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { Entity } from '../../src/entities/Entity';
import { EntityEventType, PriorityChangeReason } from '../../src/types/entity.types';
import { TimeUtils } from '../../src/utils/TimeUtils';

describe('Entity', () => {
  let entity: Entity;
  
  beforeEach(() => {
    entity = new Entity('e1', 'Feature', 50, 0);  // t=0 Sekunden
  });
  
  describe('Constructor', () => {
    it('should initialize with correct values', () => {
      expect(entity.id).toBe('e1');
      expect(entity.type).toBe('Feature');
      expect(entity.priority).toBe(50);
      expect(entity.arrivalTime).toBe(0);
      expect(entity.history).toHaveLength(0);
      expect(entity.interruptCount).toBe(0);
      expect(entity.isPreempted).toBe(false);
    });
    
    it('should have initial priority in history', () => {
      expect(entity.priorityHistory).toHaveLength(1);
      expect(entity.priorityHistory[0]!.reason).toBe(PriorityChangeReason.INITIAL);
      expect(entity.priorityHistory[0]!.newPriority).toBe(50);
    });
    
    it('should accept due date in Sekunden', () => {
      const withDue = new Entity(
        'e2',
        'Bug',
        80,
        0,
        undefined,
        TimeUtils.hoursToSeconds(4)  // Due in 4 Stunden = 14400 Sekunden
      );
      
      expect(withDue.dueDate).toBe(14400);
    });
  });
  
  describe('History Events', () => {
    it('should add events to history', () => {
      entity.addHistoryEvent({
        timestamp: 10,  // Sekunden
        eventType: EntityEventType.QUEUE_ENTERED,
        queueId: 'q1'
      });
      
      expect(entity.history).toHaveLength(1);
      expect(entity.history[0]!.eventType).toBe(EntityEventType.QUEUE_ENTERED);
      expect(entity.history[0]!.timestamp).toBe(10);
    });
    
    it('should track event sequence', () => {
      entity.addHistoryEvent({ timestamp: 0, eventType: EntityEventType.ARRIVED });
      entity.addHistoryEvent({ timestamp: 5, eventType: EntityEventType.QUEUE_ENTERED, queueId: 'q1' });
      entity.addHistoryEvent({ timestamp: 15, eventType: EntityEventType.QUEUE_EXITED, queueId: 'q1' });
      entity.addHistoryEvent({ timestamp: 15, eventType: EntityEventType.PROCESSING_STARTED, stageId: 's1' });
      
      expect(entity.history).toHaveLength(4);
      expect(entity.history[3]!.eventType).toBe(EntityEventType.PROCESSING_STARTED);
    });
  });
  
  describe('Priority Updates', () => {
    it('should update priority and track change', () => {
      entity.updatePriority(70, PriorityChangeReason.REPRIORITIZATION, 10);
      
      expect(entity.priority).toBe(70);
      expect(entity.priorityHistory).toHaveLength(2);
      expect(entity.priorityHistory[1]!.oldPriority).toBe(50);
      expect(entity.priorityHistory[1]!.newPriority).toBe(70);
      expect(entity.lastPriorityChangeTime).toBe(10);
    });
    
    it('should not create history entry if priority unchanged', () => {
      entity.updatePriority(50, PriorityChangeReason.REPRIORITIZATION, 10);
      
      expect(entity.priorityHistory).toHaveLength(1);
    });
    
    it('should add history event for priority change', () => {
      entity.updatePriority(80, PriorityChangeReason.SLA_ESCALATION, 20);
      
      const priorityEvents = entity.history.filter(
        e => e.eventType === EntityEventType.PRIORITY_CHANGED
      );
      expect(priorityEvents).toHaveLength(1);
    });
    
    it('should track multiple priority changes', () => {
      entity.updatePriority(60, PriorityChangeReason.AGING, 10);
      entity.updatePriority(70, PriorityChangeReason.SLA_PROXIMITY, 20);
      entity.updatePriority(90, PriorityChangeReason.MANUAL, 30);
      
      expect(entity.priorityHistory).toHaveLength(4);  // initial + 3 changes
      expect(entity.priority).toBe(90);
    });
  });
  
  describe('Attributes', () => {
    it('should set and get attributes', () => {
      entity.setAttribute('businessValue', 100);
      expect(entity.getAttribute('businessValue')).toBe(100);
    });
    
    it('should check if attribute exists', () => {
      entity.setAttribute('key', 'value');
      expect(entity.hasAttribute('key')).toBe(true);
      expect(entity.hasAttribute('nonexistent')).toBe(false);
    });
    
    it('should delete attributes', () => {
      entity.setAttribute('temp', 'data');
      expect(entity.hasAttribute('temp')).toBe(true);
      
      entity.deleteAttribute('temp');
      expect(entity.hasAttribute('temp')).toBe(false);
    });
    
    it('should handle various attribute types', () => {
      entity.setAttribute('number', 42);
      entity.setAttribute('string', 'text');
      entity.setAttribute('boolean', true);
      entity.setAttribute('object', { nested: 'value' });
      entity.setAttribute('array', [1, 2, 3]);
      
      expect(entity.getAttribute('number')).toBe(42);
      expect(entity.getAttribute('string')).toBe('text');
      expect(entity.getAttribute('boolean')).toBe(true);
      expect(entity.getAttribute('object')).toEqual({ nested: 'value' });
      expect(entity.getAttribute('array')).toEqual([1, 2, 3]);
    });
  });
  
  describe('Preemption', () => {
    it('should mark as preempted', () => {
      entity.preempt(
        {
          stageId: 's1',
          elapsedTime: 30,  // Sekunden
          remainingTime: 70,
          allocatedResources: ['r1', 'r2'],
          timestamp: 30
        },
        30
      );
      
      expect(entity.isPreempted).toBe(true);
      expect(entity.interruptCount).toBe(1);
      expect(entity.lastInterruptTime).toBe(30);
      expect(entity.savedState).toBeDefined();
      expect(entity.savedState?.elapsedTime).toBe(30);
    });
    
    it('should track multiple preemptions', () => {
      entity.preempt({ stageId: 's1', elapsedTime: 30, remainingTime: 70, allocatedResources: [], timestamp: 30 }, 30);
      entity.resume(40, 2);  // Resume after 2s context switch
      entity.preempt({ stageId: 's2', elapsedTime: 20, remainingTime: 50, allocatedResources: [], timestamp: 100 }, 100);
      
      expect(entity.interruptCount).toBe(2);
    });
    
    it('should resume after preemption', () => {
      entity.preempt({ stageId: 's1', elapsedTime: 30, remainingTime: 70, allocatedResources: [], timestamp: 30 }, 30);
      entity.resume(40, 2);  // Context switch = 2 Sekunden
      
      expect(entity.isPreempted).toBe(false);
      expect(entity.savedState).toBeUndefined();
      expect(entity.totalContextSwitchTime).toBe(2);
      expect(entity.totalInterruptTime).toBe(10);  // 40 - 30
    });
  });
  
  describe('Time Calculations', () => {
    it('should calculate lead time in Sekunden', () => {
      entity.arrivalTime = 100;
      const leadTime = entity.calculateLeadTime(500);
      
      expect(leadTime).toBe(400);  // Sekunden
    });
    
    it('should calculate wait time from history', () => {
      entity.addHistoryEvent({ timestamp: 0, eventType: EntityEventType.QUEUE_ENTERED, queueId: 'q1' });
      entity.addHistoryEvent({ timestamp: 30, eventType: EntityEventType.QUEUE_EXITED, queueId: 'q1' });
      entity.addHistoryEvent({ timestamp: 50, eventType: EntityEventType.QUEUE_ENTERED, queueId: 'q2' });
      entity.addHistoryEvent({ timestamp: 70, eventType: EntityEventType.QUEUE_EXITED, queueId: 'q2' });
      
      const waitTime = entity.calculateWaitTime();
      
      expect(waitTime).toBe(50);  // 30 + 20 Sekunden
    });
    
    it('should calculate cycle time from history', () => {
      entity.addHistoryEvent({ timestamp: 30, eventType: EntityEventType.PROCESSING_STARTED, stageId: 's1' });
      entity.addHistoryEvent({ timestamp: 130, eventType: EntityEventType.PROCESSING_COMPLETED, stageId: 's1' });
      entity.addHistoryEvent({ timestamp: 150, eventType: EntityEventType.PROCESSING_STARTED, stageId: 's2' });
      entity.addHistoryEvent({ timestamp: 230, eventType: EntityEventType.PROCESSING_COMPLETED, stageId: 's2' });
      
      const cycleTime = entity.calculateCycleTime();
      
      expect(cycleTime).toBe(180);  // 100 + 80 Sekunden
    });
  });
  
  describe('Due Date', () => {
    beforeEach(() => {
      entity.dueDate = 3600;  // Due at 3600 Sekunden (1 Stunde)
    });
    
    it('should calculate time until due', () => {
      const timeUntil = entity.getTimeUntilDue(1000);
      
      expect(timeUntil).toBe(2600);  // Sekunden
    });
    
    it('should return negative for overdue', () => {
      const timeUntil = entity.getTimeUntilDue(4000);
      
      expect(timeUntil).toBe(-400);  // 400 Sekunden überfällig
    });
    
    it('should check if overdue', () => {
      expect(entity.isOverdue(3000)).toBe(false);
      expect(entity.isOverdue(3600)).toBe(false);
      expect(entity.isOverdue(3601)).toBe(true);
    });
    
    it('should handle missing due date', () => {
      const noDue = new Entity('e2', 'Task', 50, 0);
      
      expect(noDue.getTimeUntilDue(1000)).toBeNull();
      expect(noDue.isOverdue(1000)).toBe(false);
    });
  });
  
  describe('Statistics', () => {
    beforeEach(() => {
      // Build complete history
      entity.addHistoryEvent({ timestamp: 0, eventType: EntityEventType.ARRIVED });
      entity.addHistoryEvent({ timestamp: 5, eventType: EntityEventType.QUEUE_ENTERED, queueId: 'q1' });
      entity.addHistoryEvent({ timestamp: 25, eventType: EntityEventType.QUEUE_EXITED, queueId: 'q1' });
      entity.addHistoryEvent({ timestamp: 25, eventType: EntityEventType.STAGE_ENTERED, stageId: 's1' });
      entity.addHistoryEvent({ timestamp: 25, eventType: EntityEventType.PROCESSING_STARTED, stageId: 's1' });
      entity.addHistoryEvent({ timestamp: 125, eventType: EntityEventType.PROCESSING_COMPLETED, stageId: 's1' });
      entity.addHistoryEvent({ timestamp: 125, eventType: EntityEventType.STAGE_EXITED, stageId: 's1' });
      entity.addHistoryEvent({ timestamp: 130, eventType: EntityEventType.STAGE_ENTERED, stageId: 's2' });
      
      entity.interruptCount = 2;
      entity.totalContextSwitchTime = 4;
      entity.updatePriority(60, PriorityChangeReason.AGING, 50);
      entity.updatePriority(70, PriorityChangeReason.SLA_PROXIMITY, 100);
    });
    
    it('should provide comprehensive statistics', () => {
      const stats = entity.getStatistics(200);
      
      expect(stats.totalTime).toBe(200);  // Sekunden
      expect(stats.waitTime).toBe(20);    // Sekunden in queue
      expect(stats.processingTime).toBe(100);  // Sekunden processing
      expect(stats.contextSwitchTime).toBe(4);
      expect(stats.interruptCount).toBe(2);
      expect(stats.priorityChanges).toBe(2);
      expect(stats.stagesVisited).toBe(2);
      expect(stats.queuesVisited).toBe(1);
    });
    
    it('should calculate wait-to-process ratio', () => {
      const stats = entity.getStatistics(200);
      
      expect(stats.waitToProcessRatio).toBeCloseTo(0.2, 1);  // 20/100
    });
  });
  
  describe('Utility Methods', () => {
    it('should clone entity', () => {
      entity.setAttribute('key', 'value');
      
      const cloned = entity.clone();
      
      expect(cloned.id).toBe('e1-clone');
      expect(cloned.type).toBe(entity.type);
      expect(cloned.priority).toBe(entity.priority);
      expect(cloned.getAttribute('key')).toBe('value');
    });
    
    it('should provide string representation', () => {
      entity.currentStage = 's1';
      const str = entity.toString();
      
      expect(str).toContain('e1');
      expect(str).toContain('Feature');
      expect(str).toContain('50');
      expect(str).toContain('s1');
    });
    
    it('should have getLastInterruptTime method', () => {
      expect(entity.getLastInterruptTime()).toBeUndefined();
      
      entity.preempt({ stageId: 's1', elapsedTime: 10, remainingTime: 20, allocatedResources: [], timestamp: 100 }, 100);
      
      expect(entity.getLastInterruptTime()).toBe(100);
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle entity without any history', () => {
      const stats = entity.getStatistics(100);
      
      expect(stats.waitTime).toBe(0);
      expect(stats.processingTime).toBe(0);
      expect(stats.stagesVisited).toBe(0);
    });
    
    it('should handle negative time calculations gracefully', () => {
      entity.arrivalTime = 100;
      const leadTime = entity.calculateLeadTime(50);  // Current < arrival
      
      expect(leadTime).toBe(-50);
    });
  });
});
