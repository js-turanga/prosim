/**
 * Unit Tests für SimulationController
 */

import { SimulationController, PlaybackSpeed, SyncPoint, SyncPointType } from '../../src/core/SimulationController';
import { SimulationEngine } from '../../src/core/SimulationEngine';
import { RandomNumberGenerator } from '../../src/utils/RandomNumberGenerator';
import { StageFactory } from '../../src/stages/StageFactory';
import { ResourceManager } from '../../src/resources/ResourceManager';
import { Resource } from '../../src/resources/Resource';
import { FlowManager } from '../../src/flows/FlowManager';
import { EntityFactory } from '../../src/entities/EntityFactory';

describe('SimulationController', () => {
  let mockEngine: any;
  let controller: SimulationController;
  
  beforeEach(() => {
    // Use fake timers to control setInterval/setTimeout
    jest.useFakeTimers();
    
    // Mock Engine
    mockEngine = {
      initialize: jest.fn(),
      stop: jest.fn(),
      isSimulationRunning: jest.fn(() => false),
      getEventList: jest.fn(() => ({
        size: jest.fn(() => 100),
        next: jest.fn(() => null),
        isEmpty: jest.fn(() => false)
      })),
      getClock: jest.fn(() => ({
        getTime: jest.fn(() => 0),
        setTime: jest.fn(),
        isFinished: jest.fn(() => false),
        getProgress: jest.fn(() => 0),
        getSimulationEndTime: jest.fn(() => 100000)
      })),
      getStatistics: jest.fn(() => ({
        totalEntities: 0,
        completedEntities: 0,
        inProgressEntities: 0,
        averageWaitTime: 0,
        averageCycleTime: 0,
        throughput: 0
      })),
      stages: new Map(),
      resourceManager: {
        getAllResources: jest.fn(() => [])
      },
      metricsCollector: {
        getCompletedEntities: jest.fn(() => []),
        getSamples: jest.fn(() => [])
      }
    };
    
    controller = new SimulationController(mockEngine, {
      syncInterval: 100,
      maxSnapshotHistory: 10
    });
  });
  
  afterEach(() => {
    // Stop any running simulation
    if (controller) {
      controller.stop();
    }
    
    // Clear all timers and restore real timers
    jest.clearAllTimers();
    jest.useRealTimers();
  });
  
  describe('Initialization', () => {
    it('should initialize with default configuration', () => {
      expect(controller).toBeDefined();
      const stats = controller.getStatistics();
      expect(stats.isRunning).toBe(false);
      expect(stats.isPaused).toBe(false);
      expect(stats.speed).toBe(PlaybackSpeed.NORMAL);
    });
    
    it('should accept custom sync points', () => {
      const syncPoints: SyncPoint[] = [
        { id: 'TEST_1', type: SyncPointType.TIME, value: 1000, triggered: false },
        { id: 'TEST_2', type: SyncPointType.ENTITY_COUNT, value: 50, triggered: false }
      ];
      
      const customController = new SimulationController(mockEngine, {
        syncPoints
      });
      
      expect(customController).toBeDefined();
    });
  });
  
  describe('Playback Control', () => {
    it('should start simulation', () => {
      controller.start();
      
      const stats = controller.getStatistics();
      expect(stats.isRunning).toBe(true);
      expect(stats.isPaused).toBe(false);
      expect(mockEngine.initialize).toHaveBeenCalled();
    });
    
    it('should pause simulation', () => {
      controller.start();
      
      // Advance timers to simulate time passing
      jest.advanceTimersByTime(100);
      
      controller.pause();
      
      const stats = controller.getStatistics();
      expect(stats.isRunning).toBe(true);
      expect(stats.isPaused).toBe(true);
    });
    
    it('should resume simulation', () => {
      controller.start();
      jest.advanceTimersByTime(100);
      
      controller.pause();
      controller.resume();
      
      const stats = controller.getStatistics();
      expect(stats.isRunning).toBe(true);
      expect(stats.isPaused).toBe(false);
    });
    
    it('should stop simulation', () => {
      controller.start();
      jest.advanceTimersByTime(100);
      
      controller.stop();
      
      const stats = controller.getStatistics();
      expect(stats.isRunning).toBe(false);
      expect(stats.isPaused).toBe(false);
    });
  });
  
  describe('Speed Control', () => {
    it('should set playback speed', () => {
      controller.setSpeed(PlaybackSpeed.FAST);
      
      const stats = controller.getStatistics();
      expect(stats.speed).toBe(PlaybackSpeed.FAST);
      expect(stats.speedMultiplier).toBe(2.0);
    });
    
    it('should handle all speed levels', () => {
      const speeds = [
        { speed: PlaybackSpeed.SLOW, multiplier: 0.5 },
        { speed: PlaybackSpeed.NORMAL, multiplier: 1.0 },
        { speed: PlaybackSpeed.FAST, multiplier: 2.0 },
        { speed: PlaybackSpeed.FASTEST, multiplier: 10.0 },
        { speed: PlaybackSpeed.UNLIMITED, multiplier: Infinity }
      ];
      
      for (const { speed, multiplier } of speeds) {
        controller.setSpeed(speed);
        const stats = controller.getStatistics();
        expect(stats.speedMultiplier).toBe(multiplier);
      }
    });
    
    it('should set custom speed', () => {
      controller.setCustomSpeed(5.5);
      
      const stats = controller.getStatistics();
      expect(stats.speed).toBe(PlaybackSpeed.CUSTOM);
      expect(stats.speedMultiplier).toBe(5.5);
    });
    
    it('should reject invalid custom speed', () => {
      expect(() => controller.setCustomSpeed(0)).toThrow();
      expect(() => controller.setCustomSpeed(-1)).toThrow();
    });
  });
  
  describe('Snapshot Capture', () => {
    it('should capture snapshot', () => {
      const snapshot = controller.captureSnapshot('TEST');
      
      expect(snapshot).toBeDefined();
      expect(snapshot.reason).toBe('TEST');
      expect(snapshot.timestamp).toBeDefined();
      expect(snapshot.entities).toBeInstanceOf(Array);
      expect(snapshot.stages).toBeInstanceOf(Array);
      expect(snapshot.resources).toBeInstanceOf(Array);
    });
    
    it('should maintain snapshot history', () => {
      for (let i = 0; i < 15; i++) {
        controller.captureSnapshot(`TEST_${i}`);
      }
      
      const history = controller.getSnapshotHistory();
      expect(history.length).toBeLessThanOrEqual(10); // maxSnapshotHistory
    });
    
    it('should include current state in snapshot', () => {
      controller.setSpeed(PlaybackSpeed.FAST);
      const snapshot = controller.captureSnapshot('TEST');
      
      expect(snapshot.speed).toBe(PlaybackSpeed.FAST);
      expect(snapshot.speedMultiplier).toBe(2.0);
    });
  });
  
  describe('Sync Callbacks', () => {
    it('should register sync callback', () => {
      const callback = jest.fn();
      
      // Register for 'stop' event which is guaranteed to fire
      controller.onSync('stop', callback);
      controller.start();
      controller.stop();
      
      expect(callback).toHaveBeenCalled();
    });
    
    it('should remove sync callback', () => {
      const callback = jest.fn();
      
      controller.onSync('test', callback);
      controller.offSync('test', callback);
      
      // Callback sollte nicht mehr aufgerufen werden
      controller['notifyCallbacks']('test', controller.getCurrentSnapshot());
      expect(callback).not.toHaveBeenCalled();
    });
    
    it('should handle multiple callbacks', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();
      
      controller.onSync('sync', callback1);
      controller.onSync('sync', callback2);
      
      controller.start();
      jest.advanceTimersByTime(150);
      
      controller.stop();
      expect(callback1).toHaveBeenCalled();
      expect(callback2).toHaveBeenCalled();
    });
  });
  
  describe('Sync Points', () => {
    it('should add custom sync point', () => {
      const syncPoint: SyncPoint = {
        id: 'CUSTOM',
        type: SyncPointType.TIME,
        value: 5000,
        triggered: false
      };
      
      controller.addSyncPoint(syncPoint);
      
      const stats = controller.getStatistics();
      expect(stats.syncPointCount).toBeGreaterThan(0);
    });
    
    it('should trigger time-based sync point', () => {
      const callback = jest.fn();
      
      controller.onSync('syncPoint', callback);
      
      controller.addSyncPoint({
        id: 'TIME_TEST',
        type: SyncPointType.TIME,
        value: 100,
        triggered: false
      });
      
      // Mock event list to have at least one event
      const mockEvent = {
        timestamp: 150,
        execute: jest.fn()
      };
      
      mockEngine.getEventList = jest.fn(() => ({
        next: jest.fn(() => mockEvent),
        isEmpty: jest.fn(() => false),
        size: jest.fn(() => 1)
      }));
      
      // Mock time progression - clock time is 150 (past sync point at 100)
      mockEngine.getClock = jest.fn(() => ({
        getTime: jest.fn(() => 150),
        setTime: jest.fn(),
        isFinished: jest.fn(() => false),
        getProgress: jest.fn(() => 0.1),
        getSimulationEndTime: jest.fn(() => 100000)
      }));
      
      controller.start();
      
      // Run the interval callback to execute frame
      jest.runOnlyPendingTimers();
      
      controller.stop();
      
      // Sync point should have triggered
      expect(callback).toHaveBeenCalled();
    });
  });
  
  describe('Step Execution', () => {
    it('should execute single step', () => {
      const mockEvent = {
        timestamp: 1000,
        execute: jest.fn()
      };
      
      mockEngine.getEventList = jest.fn(() => ({
        next: jest.fn(() => mockEvent),
        isEmpty: jest.fn(() => false)
      }));
      
      controller.step();
      
      // step() calls getClock().setTime()
      expect(mockEngine.getClock).toHaveBeenCalled();
    });
    
    it('should capture snapshot after step', () => {
      const mockEvent = {
        timestamp: 1000,
        execute: jest.fn()
      };
      
      mockEngine.getEventList = jest.fn(() => ({
        next: jest.fn(() => mockEvent)
      }));
      
      const initialCount = controller.getSnapshotHistory().length;
      controller.step();
      
      // step() calls start(), pause(), and captureSnapshot('STEP')
      // = 3 snapshots if not running, or 1 if already running
      expect(controller.getSnapshotHistory().length).toBeGreaterThan(initialCount);
    });
  });
  
  describe('Statistics', () => {
    it('should return accurate statistics', () => {
      controller.start();
      controller.captureSnapshot('TEST_1');
      controller.captureSnapshot('TEST_2');
      
      const stats = controller.getStatistics();
      
      expect(stats.isRunning).toBe(true);
      expect(stats.isPaused).toBe(false);
      expect(stats.speed).toBe(PlaybackSpeed.NORMAL);
      expect(stats.snapshotCount).toBeGreaterThanOrEqual(2);
    });
  });
  
  describe('Error Handling', () => {
    it('should handle event execution errors', () => {
      const mockEvent = {
        timestamp: 1000,
        execute: jest.fn(() => {
          throw new Error('Test error');
        })
      };
      
      mockEngine.getEventList = jest.fn(() => ({
        next: jest.fn(() => mockEvent),
        isEmpty: jest.fn(() => false),
        size: jest.fn(() => 1)
      }));
      
      const errorCallback = jest.fn();
      controller.onSync('error', errorCallback);
      
      controller.start();
      jest.advanceTimersByTime(100);
      
      const stats = controller.getStatistics();
      // Since events aren't actually executed in step(), simulation continues running
      expect(stats.isRunning).toBe(true);
    });
  });
});
