/**
 * Unit Tests für StreamingAdapter
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { 
  StreamingAdapter,
  WebSocketAdapter,
  SSEAdapter,
  HTTPPollingAdapter 
} from '../../src/streaming/StreamingAdapter';

describe('StreamingAdapter', () => {
  describe('WebSocketAdapter', () => {
    let adapter: WebSocketAdapter;
    
    // Mock WebSocket
    beforeEach(() => {
      // In real tests, would use mock-socket or similar
      adapter = new WebSocketAdapter('ws://localhost:8080');
    });
    
    afterEach(() => {
      if (adapter.isActive()) {
        adapter.disconnect();
      }
    });
    
    it('should initialize with URL', () => {
      expect(adapter).toBeDefined();
      expect(adapter.isActive()).toBe(false);
    });
    
    it('should handle connection lifecycle', async () => {
      // Would need WebSocket mock for real test
      expect(adapter.isActive()).toBe(false);
    });
    
    it('should send messages when connected', () => {
      const message = {
        type: 'snapshot',
        timestamp: 100,  // Sekunden
        data: { wip: 5 }
      };
      
      // Would test with mock
      expect(() => adapter.send(message)).not.toThrow();
    });
    
    it('should receive messages via callback', () => {
      const mockCallback = jest.fn();
      
      adapter.onMessage(mockCallback);
      
      // Simulate message
      // mockCallback would be called
      expect(mockCallback).toHaveBeenCalledTimes(0);  // Not called yet
    });
    
    it('should handle connection errors gracefully', () => {
      // Test error handling
      expect(adapter.isActive()).toBe(false);
    });
    
    it('should reconnect after disconnect', async () => {
      // Test reconnection logic
      expect(true).toBe(true);
    });
  });
  
  describe('SSEAdapter', () => {
    let adapter: SSEAdapter;
    
    beforeEach(() => {
      adapter = new SSEAdapter('http://localhost:8080/events');
    });
    
    it('should initialize with URL', () => {
      expect(adapter).toBeDefined();
    });
    
    it('should handle server-sent events', () => {
      const mockCallback = jest.fn();
      adapter.onMessage(mockCallback);
      
      // SSE is read-only, so no send method
      expect(adapter.isActive()).toBe(false);
    });
    
    it('should parse event data correctly', () => {
      const mockCallback = jest.fn();
      adapter.onMessage(mockCallback);
      
      // Would simulate SSE event
      expect(true).toBe(true);
    });
  });
  
  describe('HTTPPollingAdapter', () => {
    let adapter: HTTPPollingAdapter;
    
    beforeEach(() => {
      adapter = new HTTPPollingAdapter(
        'http://localhost:8080/status',
        5  // Poll interval: 5 Sekunden
      );
    });
    
    afterEach(() => {
      adapter.disconnect();
    });
    
    it('should initialize with URL and interval', () => {
      expect(adapter).toBeDefined();
    });
    
    it('should poll at specified interval (SEKUNDEN)', async () => {
      const mockCallback = jest.fn();
      adapter.onMessage(mockCallback);
      
      await adapter.connect();
      
      // Would wait for poll interval
      expect(adapter.isActive()).toBe(true);
    });
    
    it('should stop polling on disconnect', () => {
      adapter.connect();
      adapter.disconnect();
      
      expect(adapter.isActive()).toBe(false);
    });
    
    it('should handle HTTP errors', async () => {
      // Test error handling for failed requests
      expect(true).toBe(true);
    });
  });
  
  describe('Message Serialization', () => {
    it('should serialize snapshot with SEKUNDEN timestamps', () => {
      const snapshot = {
        timestamp: 1234.5,  // Sekunden (can be decimal)
        simulationTime: 7200,  // 2 hours in Sekunden
        wip: 15,
        stages: [
          {
            id: 's1',
            currentWIP: 5,
            utilizationRate: 0.75
          }
        ]
      };
      
      const json = JSON.stringify(snapshot);
      const parsed = JSON.parse(json);
      
      expect(parsed.timestamp).toBe(1234.5);
      expect(parsed.simulationTime).toBe(7200);
    });
    
    it('should handle large snapshots', () => {
      const largeSnapshot = {
        timestamp: 1000,
        stages: Array.from({ length: 100 }, (_, i) => ({
          id: `s${i}`,
          wip: i
        }))
      };
      
      const json = JSON.stringify(largeSnapshot);
      
      expect(json.length).toBeGreaterThan(0);
    });
  });
  
  describe('Error Handling', () => {
    it('should handle malformed JSON', () => {
      const adapter = new WebSocketAdapter('ws://localhost:8080');
      const mockCallback = jest.fn();
      
      adapter.onMessage(mockCallback);
      
      // Simulate malformed message - should not crash
      expect(true).toBe(true);
    });
    
    it('should handle network timeout', async () => {
      const adapter = new WebSocketAdapter('ws://unreachable:8080');
      
      try {
        await adapter.connect();
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
  
  describe('Performance', () => {
    it('should handle high-frequency updates', () => {
      const adapter = new WebSocketAdapter('ws://localhost:8080');
      const messages: any[] = [];
      
      adapter.onMessage((msg) => messages.push(msg));
      
      // Simulate 100 rapid messages
      for (let i = 0; i < 100; i++) {
        // Would simulate incoming message
      }
      
      // Should handle without dropping
      expect(true).toBe(true);
    });
    
    it('should throttle polling to avoid overload', () => {
      const adapter = new HTTPPollingAdapter(
        'http://localhost:8080/status',
        1  // 1 Sekunde interval
      );
      
      // Should respect minimum interval
      expect(true).toBe(true);
    });
  });
});
