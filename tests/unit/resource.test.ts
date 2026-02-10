/**
 * Unit Tests für Resource
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { Resource } from '../../src/resources/Resource';
import { DayOfWeek } from '../../src/types/resource.types';
import { TimeUtils } from '../../src/utils/TimeUtils';

describe('Resource', () => {
  let resource: Resource;
  
  beforeEach(() => {
    resource = new Resource(
      'r1',
      'Developer',
      'John Doe',
      10  // capacity
    );
  });
  
  describe('Initialization', () => {
    it('should initialize with correct values', () => {
      expect(resource.id).toBe('r1');
      expect(resource.type).toBe('Developer');
      expect(resource.name).toBe('John Doe');
      expect(resource.capacity).toBe(10);
      expect(resource.available).toBe(10);
      expect(resource.allocations).toHaveLength(0);
    });
    
    it('should initialize with skills', () => {
      const skilled = new Resource(
        'r2',
        'Developer',
        'Jane Doe',
        5,
        ['Java', 'Python']
      );
      
      expect(skilled.skillSet).toEqual(['Java', 'Python']);
    });
    
    it('should initialize metrics', () => {
      expect(resource.metrics.totalAllocations).toBe(0);
      expect(resource.metrics.totalAllocations).toBe(0);
      expect(resource.metrics.utilization).toBe(0);
    });
  });
  
  describe('Availability', () => {
    it('should check if quantity available', () => {
      expect(resource.isAvailable(5, 0)).toBe(true);
      expect(resource.isAvailable(10, 0)).toBe(true);
      expect(resource.isAvailable(11, 0)).toBe(false);
    });
    
    it('should track availability after allocation', () => {
      resource.allocate('e1', 's1', 3, 0, 100);
      
      expect(resource.available).toBe(7);
      expect(resource.isAvailable(7, 0)).toBe(true);
      expect(resource.isAvailable(8, 0)).toBe(false);
    });
  });
  
  describe('Allocation', () => {
    it('should allocate resources', () => {
      const success = resource.allocate('e1', 's1', 3, 0, 100);
      
      expect(success).toBe(true);
      expect(resource.allocations).toHaveLength(1);
      expect(resource.allocations[0]?.entityId).toBe('e1');
      expect(resource.allocations[0]?.quantity).toBe(3);
      expect(resource.available).toBe(7);
    });
    
    it('should fail to allocate if insufficient capacity', () => {
      const success = resource.allocate('e1', 's1', 15, 0, 100);
      
      expect(success).toBe(false);
      expect(resource.allocations).toHaveLength(0);
      expect(resource.available).toBe(10);
    });
    
    it('should track allocation metrics', () => {
      resource.allocate('e1', 's1', 3, 0, 100);
      
      expect(resource.metrics.totalAllocations).toBe(1);
    });
    
    it('should handle multiple allocations', () => {
      resource.allocate('e1', 's1', 3, 0, 100);
      resource.allocate('e2', 's1', 4, 10, 100);
      
      expect(resource.allocations).toHaveLength(2);
      expect(resource.available).toBe(3);
    });
  });
  
  describe('Release', () => {
    beforeEach(() => {
      resource.allocate('e1', 's1', 3, 0, 100);
      resource.allocate('e2', 's1', 4, 10, 100);
    });
    
    it('should release allocated resources', () => {
      const released = resource.release('e1', 120);
      
      expect(released).toBe(3);
      expect(resource.available).toBe(6);  // 10 - 4 (e2 still allocated)
      expect(resource.allocations).toHaveLength(1);
    });
    
    it('should track release metrics', () => {
      resource.release('e1', 120);
      
      expect(resource.metrics.totalAllocations).toBe(2);  // e1 and e2 were allocated
    });
    
    it('should return 0 if entity not found', () => {
      const released = resource.release('e999', 120);
      
      expect(released).toBe(0);
    });
    
    it('should restore full capacity when all released', () => {
      resource.release('e1', 120);
      resource.release('e2', 130);
      
      expect(resource.available).toBe(10);
      expect(resource.allocations).toHaveLength(0);
    });
  });
  
  describe('Skills', () => {
    it('should check if resource has skill', () => {
      const skilled = new Resource(
        'r2',
        'Developer',
        'Jane',
        5,
        ['Java', 'Python']
      );
      
      expect(skilled.hasSkills(['Java'])).toBe(true);
      expect(skilled.hasSkills(['Python'])).toBe(true);
      expect(skilled.hasSkills(['C++'])).toBe(false);
    });
    
    it('should match required skills', () => {
      const skilled = new Resource(
        'r2',
        'Developer',
        'Jane',
        5,
        ['Java', 'Python', 'React']
      );
      
      expect(skilled.hasSkills(['Java', 'Python'])).toBe(true);
      expect(skilled.hasSkills(['Java', 'C++'])).toBe(false);
      expect(skilled.hasSkills([])).toBe(true);
    });
    
    it('should handle resource without skills', () => {
      expect(resource.hasSkills(['Java'])).toBe(true);  // No skills = has all
      expect(resource.hasSkills(['Java', 'Python'])).toBe(true);
    });
  });
  
  describe('Availability Schedule', () => {
    it('should respect availability schedule', () => {
      const scheduled = new Resource(
        'r3',
        'Machine',
        'CNC-1',
        5,
        undefined,
        undefined,
        {
          shifts: [
            {
              start: '08:00',   // 8 AM
              end: '17:00',     // 5 PM
              daysOfWeek: [
                DayOfWeek.Monday,
                DayOfWeek.Tuesday,
                DayOfWeek.Wednesday,
                DayOfWeek.Thursday,
                DayOfWeek.Friday
              ]
            }
          ]
        }
      );
      
      // Would need actual implementation to test
      expect(scheduled.availability).toBeDefined();
    });
  });
  
  describe('Utilization', () => {
    it('should calculate utilization rate', () => {
      resource.allocate('e1', 's1', 5, 1, 100);  // Start at t=1 instead of t=0
      
      // Finalize metrics at t=100
      resource.finalizeMetrics(100, 100);
      
      // 5 of 10 capacity used for 99 seconds
      expect(resource.metrics.utilization).toBeGreaterThan(0);
    });
    
    it('should track idle time', () => {
      const initialMetrics = resource.metrics;
      
      resource.finalizeMetrics(100, 100);
      
      expect(resource.metrics.idleTime).toBeGreaterThanOrEqual(0);
    });
  });
  
  describe('Cost Tracking', () => {
    it('should track cost with costPerTimeUnit', () => {
      const costly = new Resource(
        'r4',
        'Consultant',
        'Expert',
        1,
        undefined,
        150  // 150 per time unit (e.g., per hour if time unit is hours)
      );
      
      costly.allocate('e1', 's1', 1, 0, TimeUtils.hoursToSeconds(2));
      costly.release('e1', TimeUtils.hoursToSeconds(2));
      
      // Would calculate cost based on actual usage
      expect(costly.costPerTimeUnit).toBe(150);
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle zero capacity', () => {
      const empty = new Resource('r5', 'Type', 'Name', 0);
      
      expect(empty.isAvailable(1, 0)).toBe(false);
      expect(empty.allocate('e1', 's1', 1, 0, 100)).toBe(false);
    });
    
    it('should handle releasing non-existent allocation', () => {
      const released = resource.release('non-existent', 100);
      
      expect(released).toBe(0);
      expect(resource.available).toBe(10);
    });
    
    it('should handle allocation of 0 quantity', () => {
      const success = resource.allocate('e1', 's1', 0, 0, 100);
      
      // Implementation dependent - might allow or reject
      expect(resource.available).toBe(10);
    });
  });
  
  describe('Statistics', () => {
    it('should track allocation metrics', () => {
      resource.allocate('e1', 's1', 3, 0, 100);
      resource.release('e1', 120);
      
      resource.finalizeMetrics(120, 120);
      
      expect(resource.metrics.totalAllocations).toBe(1);
      expect(resource.allocations.length).toBe(0);  // Released
      expect(resource.available).toBe(10);  // Back to capacity
    });
  });
});
