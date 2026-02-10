/**
 * Unit Tests für Queue-Implementierungen
 */

import { FIFOQueue } from '../../src/queues/FIFOQueue';
import { PriorityQueue } from '../../src/queues/PriorityQueue';
import { Entity } from '../../src/entities/Entity';

describe('FIFOQueue', () => {
  let queue: FIFOQueue;
  let timestamp: number;
  
  beforeEach(() => {
    queue = new FIFOQueue('q1', 'Test Queue', 10);
    timestamp = Date.now();
  });
  
  describe('enqueue and dequeue', () => {
    it('should enqueue and dequeue in FIFO order', () => {
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 50, timestamp + 1000);
      const e3 = new Entity('e3', 'Feature', 50, timestamp + 2000);
      
      queue.enqueue(e1, timestamp);
      queue.enqueue(e2, timestamp + 1000);
      queue.enqueue(e3, timestamp + 2000);
      
      expect(queue.dequeue(timestamp + 3000)).toBe(e1);
      expect(queue.dequeue(timestamp + 3000)).toBe(e2);
      expect(queue.dequeue(timestamp + 3000)).toBe(e3);
    });
    
    it('should return null when dequeueing from empty queue', () => {
      expect(queue.dequeue(timestamp)).toBeNull();
    });
    
    it('should update metrics on enqueue', () => {
      const entity = new Entity('e1', 'Feature', 50, timestamp);
      queue.enqueue(entity, timestamp);
      
      expect(queue.metrics.totalEntries).toBe(1);
      expect(queue.metrics.currentLength).toBe(1);
    });
    
    it('should update metrics on dequeue', () => {
      const entity = new Entity('e1', 'Feature', 50, timestamp);
      queue.enqueue(entity, timestamp);
      queue.dequeue(timestamp + 5000);
      
      expect(queue.metrics.totalExits).toBe(1);
      expect(queue.metrics.currentLength).toBe(0);
    });
  });
  
  describe('capacity', () => {
    it('should respect capacity limit', () => {
      const smallQueue = new FIFOQueue('q2', 'Small Queue', 2);
      
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 50, timestamp);
      const e3 = new Entity('e3', 'Feature', 50, timestamp);
      
      expect(smallQueue.enqueue(e1, timestamp)).toBe(true);
      expect(smallQueue.enqueue(e2, timestamp)).toBe(true);
      expect(smallQueue.enqueue(e3, timestamp)).toBe(false); // Exceeds capacity
    });
    
    it('should allow unlimited capacity with Infinity', () => {
      const unlimitedQueue = new FIFOQueue('q3', 'Unlimited', Infinity);
      
      for (let i = 0; i < 1000; i++) {
        const entity = new Entity(`e${i}`, 'Feature', 50, timestamp);
        expect(unlimitedQueue.enqueue(entity, timestamp)).toBe(true);
      }
      
      expect(unlimitedQueue.getLength()).toBe(1000);
    });
  });
  
  describe('WIP limit', () => {
    it('should enforce WIP limit', () => {
      const limitedQueue = new FIFOQueue('q4', 'Limited', 10, 3);
      
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 50, timestamp);
      const e3 = new Entity('e3', 'Feature', 50, timestamp);
      const e4 = new Entity('e4', 'Feature', 50, timestamp);
      
      expect(limitedQueue.enqueue(e1, timestamp)).toBe(true);
      expect(limitedQueue.enqueue(e2, timestamp)).toBe(true);
      expect(limitedQueue.enqueue(e3, timestamp)).toBe(true);
      expect(limitedQueue.enqueue(e4, timestamp)).toBe(false); // WIP limit reached
      
      expect(limitedQueue.metrics.wipLimitHits).toBe(1);
    });
  });
  
  describe('peek', () => {
    it('should return next entity without removing', () => {
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 50, timestamp);
      
      queue.enqueue(e1, timestamp);
      queue.enqueue(e2, timestamp);
      
      expect(queue.peek()).toBe(e1);
      expect(queue.getLength()).toBe(2); // Not removed
    });
  });
  
  describe('isEmpty and isFull', () => {
    it('should detect empty queue', () => {
      expect(queue.isEmpty()).toBe(true);
      
      queue.enqueue(new Entity('e1', 'Feature', 50, timestamp), timestamp);
      expect(queue.isEmpty()).toBe(false);
    });
    
    it('should detect full queue', () => {
      const smallQueue = new FIFOQueue('q5', 'Small', 2);
      
      expect(smallQueue.isFull()).toBe(false);
      
      smallQueue.enqueue(new Entity('e1', 'Feature', 50, timestamp), timestamp);
      smallQueue.enqueue(new Entity('e2', 'Feature', 50, timestamp), timestamp);
      
      expect(smallQueue.isFull()).toBe(true);
    });
  });
});

describe('PriorityQueue', () => {
  let queue: PriorityQueue;
  let timestamp: number;
  
  beforeEach(() => {
    queue = new PriorityQueue('pq1', 'Priority Queue', 10);
    timestamp = Date.now();
  });
  
  describe('priority ordering', () => {
    it('should dequeue higher priority first', () => {
      const low = new Entity('low', 'Feature', 20, timestamp);
      const high = new Entity('high', 'Feature', 80, timestamp);
      const medium = new Entity('medium', 'Feature', 50, timestamp);
      
      queue.enqueue(low, timestamp);
      queue.enqueue(high, timestamp);
      queue.enqueue(medium, timestamp);
      
      expect(queue.dequeue(timestamp)).toBe(high);
      expect(queue.dequeue(timestamp)).toBe(medium);
      expect(queue.dequeue(timestamp)).toBe(low);
    });
    
    it('should use FIFO for same priority', () => {
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 50, timestamp + 1000);
      const e3 = new Entity('e3', 'Feature', 50, timestamp + 2000);
      
      queue.enqueue(e1, timestamp);
      queue.enqueue(e2, timestamp + 1000);
      queue.enqueue(e3, timestamp + 2000);
      
      expect(queue.dequeue(timestamp)).toBe(e1);
      expect(queue.dequeue(timestamp)).toBe(e2);
      expect(queue.dequeue(timestamp)).toBe(e3);
    });
  });
  
  describe('resort', () => {
    it('should re-sort queue when priorities change', () => {
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 30, timestamp);
      const e3 = new Entity('e3', 'Feature', 70, timestamp);
      
      queue.enqueue(e1, timestamp);
      queue.enqueue(e2, timestamp);
      queue.enqueue(e3, timestamp);
      
      // Change priorities
      e2.priority = 90;
      
      queue.resort();
      
      expect(queue.dequeue(timestamp)).toBe(e2); // Now highest
      expect(queue.dequeue(timestamp)).toBe(e3);
      expect(queue.dequeue(timestamp)).toBe(e1);
    });
  });
  
  describe('updateEntityPriority', () => {
    it('should move entity to correct position after priority update', () => {
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 30, timestamp);
      const e3 = new Entity('e3', 'Feature', 70, timestamp);
      
      queue.enqueue(e1, timestamp);
      queue.enqueue(e2, timestamp);
      queue.enqueue(e3, timestamp);
      
      // Update e2 priority
      e2.priority = 100;
      queue.updateEntityPriority('e2');
      
      expect(queue.peek()).toBe(e2);
    });
  });
  
  describe('metrics', () => {
    it('should track max length', () => {
      for (let i = 0; i < 5; i++) {
        queue.enqueue(new Entity(`e${i}`, 'Feature', 50, timestamp), timestamp);
      }
      
      expect(queue.metrics.maxLength).toBe(5);
      
      queue.dequeue(timestamp);
      queue.dequeue(timestamp);
      
      expect(queue.metrics.maxLength).toBe(5); // Max is still 5
    });
  });
  
  describe('sampleLength', () => {
    it('should calculate time-weighted average length', () => {
      queue.sampleLength(); // Empty: 0
      
      queue.enqueue(new Entity('e1', 'Feature', 50, timestamp), timestamp);
      queue.sampleLength(); // Length: 1
      
      queue.enqueue(new Entity('e2', 'Feature', 50, timestamp), timestamp);
      queue.sampleLength(); // Length: 2
      
      queue.sampleLength(); // Length: 2
      
      // Average: (0 + 1 + 2 + 2) / 4 = 1.25
      expect(queue.metrics.averageLength).toBeCloseTo(1.25, 2);
    });
  });
  
  describe('remove', () => {
    it('should remove specific entity from queue', () => {
      const e1 = new Entity('e1', 'Feature', 50, timestamp);
      const e2 = new Entity('e2', 'Feature', 60, timestamp);
      const e3 = new Entity('e3', 'Feature', 40, timestamp);
      
      queue.enqueue(e1, timestamp);
      queue.enqueue(e2, timestamp);
      queue.enqueue(e3, timestamp);
      
      const removed = queue.remove('e1');
      
      expect(removed).toBe(e1);
      expect(queue.getLength()).toBe(2);
      expect(queue.dequeue(timestamp)).toBe(e2); // Highest remaining
    });
  });
});
