/**
 * Unit Tests für FlowManager
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { FlowManager } from '../../src/flows/FlowManager';
import { Flow } from '../../src/types/flow.types';
import { Entity } from '../../src/entities/Entity';

describe('FlowManager', () => {
  let flowManager: FlowManager;
  let entity: Entity;
  
  beforeEach(() => {
    flowManager = new FlowManager();
    entity = new Entity('e1', 'Task', 50, 0);
  });
  
  describe('Initialization', () => {
    it('should initialize empty', () => {
      expect(flowManager.getAllFlows()).toHaveLength(0);
    });
  });
  
  describe('Adding Flows', () => {
    it('should add a flow', () => {
      const flow: Flow = {
        id: 'f1',
        fromStage: 's1',
        toStage: 's2'
      };
      
      flowManager.addFlow(flow);
      
      expect(flowManager.getAllFlows()).toHaveLength(1);
      expect(flowManager.getFlow('f1')).toEqual(flow);
    });
    
    it('should add multiple flows', () => {
      const flows: Flow[] = [
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's2', toStage: 's3' },
        { id: 'f3', fromStage: 's1', toStage: 's3' }
      ];
      
      flowManager.addFlows(flows);
      
      expect(flowManager.getAllFlows()).toHaveLength(3);
    });
    
    it('should index flows by source stage', () => {
      flowManager.addFlow({ id: 'f1', fromStage: 's1', toStage: 's2' });
      flowManager.addFlow({ id: 'f2', fromStage: 's1', toStage: 's3' });
      flowManager.addFlow({ id: 'f3', fromStage: 's2', toStage: 's4' });
      
      const fromS1 = flowManager.getFlowsFrom('s1');
      expect(fromS1).toHaveLength(2);
    });
  });
  
  describe('Finding Next Flow', () => {
    beforeEach(() => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's2', toStage: 's3' }
      ]);
    });
    
    it('should find next flow without condition', () => {
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next).not.toBeNull();
      expect(next?.toStage).toBe('s2');
    });
    
    it('should return null if no flow exists', () => {
      const next = flowManager.findNextFlow(entity, 's999');
      
      expect(next).toBeNull();
    });
    
    it('should return null at end of flow', () => {
      const next = flowManager.findNextFlow(entity, 's3');
      
      expect(next).toBeNull();
    });
  });
  
  describe('Conditional Flows', () => {
    beforeEach(() => {
      entity.setAttribute('type', 'Bug');
      entity.priority = 80;
    });
    
    it('should evaluate priority condition', () => {
      flowManager.addFlows([
        {
          id: 'f1',
          fromStage: 's1',
          toStage: 's2-high',
          condition: { expression: 'entity.priority >= 70' }
        },
        {
          id: 'f2',
          fromStage: 's1',
          toStage: 's2-low',
          condition: { expression: 'entity.priority < 70' }
        }
      ]);
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2-high');
    });
    
    it('should evaluate attribute condition', () => {
      flowManager.addFlows([
        {
          id: 'f1',
          fromStage: 's1',
          toStage: 's2-bug',
          condition: { expression: 'entity.attributes.type == Bug' }
        },
        {
          id: 'f2',
          fromStage: 's1',
          toStage: 's2-feature'
        }
      ]);
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2-bug');
    });
    
    it('should handle AND conditions', () => {
      flowManager.addFlow({
        id: 'f1',
        fromStage: 's1',
        toStage: 's2',
        condition: {
          expression: 'entity.priority >= 70 AND entity.attributes.type == Bug'
        }
      });
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2');
    });
    
    it('should handle OR conditions', () => {
      entity.priority = 30;
      
      flowManager.addFlow({
        id: 'f1',
        fromStage: 's1',
        toStage: 's2',
        condition: {
          expression: 'entity.priority >= 70 OR entity.attributes.type == Bug'
        }
      });
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2');
    });
    
    it('should return first matching flow', () => {
      flowManager.addFlows([
        {
          id: 'f1',
          fromStage: 's1',
          toStage: 's2-first',
          condition: { expression: 'entity.priority >= 50' }
        },
        {
          id: 'f2',
          fromStage: 's1',
          toStage: 's2-second',
          condition: { expression: 'entity.priority >= 30' }
        }
      ]);
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2-first');
    });
    
    it('should fallback to unconditional flow', () => {
      entity.priority = 20;
      
      flowManager.addFlows([
        {
          id: 'f1',
          fromStage: 's1',
          toStage: 's2-high',
          condition: { expression: 'entity.priority >= 70' }
        },
        {
          id: 'f2',
          fromStage: 's1',
          toStage: 's2-default'  // No condition = always matches
        }
      ]);
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2-default');
    });
  });
  
  describe('Complex Conditions', () => {
    it('should handle != operator', () => {
      entity.setAttribute('status', 'open');
      
      flowManager.addFlow({
        id: 'f1',
        fromStage: 's1',
        toStage: 's2',
        condition: { expression: 'entity.attributes.status != closed' }
      });
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2');
    });
    
    it('should handle > and < operators', () => {
      entity.priority = 60;
      
      flowManager.addFlow({
        id: 'f1',
        fromStage: 's1',
        toStage: 's2',
        condition: { expression: 'entity.priority > 50 AND entity.priority < 70' }
      });
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2');
    });
  });
  
  describe('Possible Next Stages', () => {
    beforeEach(() => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's1', toStage: 's3' },
        { id: 'f3', fromStage: 's2', toStage: 's4' }
      ]);
    });
    
    it('should get all possible next stages', () => {
      const next = flowManager.getPossibleNextStages('s1');
      
      expect(next).toHaveLength(2);
      expect(next).toContain('s2');
      expect(next).toContain('s3');
    });
    
    it('should return empty array if no flows', () => {
      const next = flowManager.getPossibleNextStages('s999');
      
      expect(next).toHaveLength(0);
    });
  });
  
  describe('Cycle Detection', () => {
    it('should detect simple cycle', () => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's2', toStage: 's1' }  // Cycle!
      ]);
      
      const cycles = flowManager.findCycles();
      
      expect(cycles.length).toBe(1);
    });
    
    it('should detect complex cycle', () => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's2', toStage: 's3' },
        { id: 'f3', fromStage: 's3', toStage: 's1' }  // Cycle!
      ]);
      
      const cycles = flowManager.findCycles();
      
      expect(cycles.length).toBe(1);
    });
    
    it('should not detect false cycles', () => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's1', toStage: 's3' },
        { id: 'f3', fromStage: 's2', toStage: 's4' },
        { id: 'f4', fromStage: 's3', toStage: 's4' }
      ]);
      
      const cycles = flowManager.findCycles();
      
      expect(cycles.length).toBe(0);
    });
  });
  
  describe('Validation', () => {
    it('should validate complete flow path', () => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's2', toStage: 's3' }
      ]);
      
      const isValid = flowManager.validateFlowPath(['s1', 's2', 's3']);
      
      expect(isValid).toBe(true);
    });
    
    it('should reject invalid flow path', () => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' }
      ]);
      
      const isValid = flowManager.validateFlowPath(['s1', 's3']);  // s1 -> s3 doesn't exist
      
      expect(isValid).toBe(false);
    });
  });
  
  describe('Statistics', () => {
    it('should provide flow statistics', () => {
      flowManager.addFlows([
        { id: 'f1', fromStage: 's1', toStage: 's2' },
        { id: 'f2', fromStage: 's2', toStage: 's3' },
        { id: 'f3', fromStage: 's1', toStage: 's3' }
      ]);
      
      const stats = flowManager.getStatistics();
      
      console.log('stats: ', stats);

      expect(stats.totalFlows).toBe(3);
      expect(stats.unconditionalFlows).toBe(3);
      expect(stats.cycles).toBe(0);
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle malformed condition gracefully', () => {
      flowManager.addFlow({
        id: 'f1',
        fromStage: 's1',
        toStage: 's2',
        condition: { expression: 'invalid syntax @#$' }
      });
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      // Should not throw, might return null or skip this flow
      expect(next).toBeDefined();
    });
    
    it('should handle empty expression', () => {
      flowManager.addFlow({
        id: 'f1',
        fromStage: 's1',
        toStage: 's2',
        condition: { expression: '' }
      });
      
      const next = flowManager.findNextFlow(entity, 's1');
      
      expect(next?.toStage).toBe('s2');
    });
  });
});
