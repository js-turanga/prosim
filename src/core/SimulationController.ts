/**
 * Simulation Controller v2.0
 * 
 * Steuert Simulation mit Zeitraffer, Pause/Resume, Step-by-Step Execution.
 * Ermöglicht Frontend-Synchronisation durch State-Snapshots.
 * 
 * WICHTIG: Alle Zeitwerte sind in SEKUNDEN (nicht Millisekunden)
 * 
 * Version 2.0 Changes:
 * - Zeiteinheit: Sekunden (statt Millisekunden)
 * - Optimierte Snapshot-Erfassung
 * - Verbesserte Speed-Control
 * - Browser-agnostisches Design
 */

import { SimulationEngine } from './SimulationEngine';
import { Stage } from '../stages/Stage';
import { ResourceManager } from '../resources/ResourceManager';
import { Entity } from '../entities/Entity';
import { TimeUtils } from '../utils/TimeUtils';

/**
 * Playback Speeds
 */
export enum PlaybackSpeed {
  PAUSED = 'PAUSED',
  SLOW = 'SLOW',           // 0.5x
  NORMAL = 'NORMAL',       // 1.0x
  FAST = 'FAST',           // 2.0x
  FASTEST = 'FASTEST',     // 10.0x
  UNLIMITED = 'UNLIMITED', // Max Speed
  CUSTOM = 'CUSTOM'        // User-defined
}

/**
 * Sync Point Types
 */
export enum SyncPointType {
  TIME = 'TIME',                   // Specific simulation time
  EVENT_COUNT = 'EVENT_COUNT',     // After N events
  ENTITY_COUNT = 'ENTITY_COUNT',   // After N entities completed
  CUSTOM = 'CUSTOM'                // Custom condition
}

/**
 * Sync Point Definition
 */
export interface SyncPoint {
  id: string;
  type: SyncPointType;
  value: number;  // Sekunden (für TIME), Count (für EVENT/ENTITY)
  triggered?: boolean;
  condition?: (snapshot: SimulationSnapshot) => boolean;
  metadata?: any;
}

/**
 * Simulation Snapshot
 */
export interface SimulationSnapshot {
  timestamp: number;           // Simulation time (Sekunden)
  realTimestamp: number;       // Wall-clock time (Sekunden seit Epoch)
  reason: string;
  progress: number;            // 0.0 - 1.0
  
  // System Status
  isRunning: boolean;
  isPaused: boolean;
  speed: PlaybackSpeed;
  speedMultiplier: number;
  
  // Simulation Status
  simulationTime: number;      // Sekunden
  eventsRemaining: number;
  
  // Component States
  entities: EntityState[];
  stages: StageState[];
  resources: ResourceState[];
  queues: QueueState[];
  
  // Metrics (optional)
  metrics?: any;
}

export interface EntityState {
  id: string;
  type: string;
  priority: number;
  status: string;
  currentStage?: string;
  arrivalTime: number;         // Sekunden
  dueDate?: number;            // Sekunden
  attributes: Record<string, any>;
  statistics: any;
  interruptCount: number;
  isPreempted: boolean;
}

export interface StageState {
  id: string;
  name: string;
  type: string;
  currentWIP: number;
  wipLimit?: number;
  capacity: number;
  processingCount: number;
  queueLength: number;
  blocked: boolean;
  metrics: any;
}

export interface ResourceState {
  id: string;
  type: string;
  name: string;
  capacity: number;
  available: number;
  allocated: number;
  utilization: number;
  allocations: Array<{
    entityId: string;
    stageId: string;
    quantity: number;
    startTime: number;  // Sekunden
  }>;
}

export interface QueueState {
  id: string;
  name: string;
  stageId: string;
  type: 'INPUT' | 'OUTPUT';
  length: number;
  capacity: number;
  discipline: string;
  metrics: any;
  entities: string[];
}

/**
 * Controller Configuration
 */
export interface SimulationControllerConfig {
  syncInterval?: number;          // Sekunden zwischen Syncs
  maxSnapshotHistory?: number;
  maxEventsPerFrame?: number;
  syncPoints?: SyncPoint[];
}

/**
 * Sync Callback
 */
export type SyncCallback = (snapshot: SimulationSnapshot, eventType: string) => void;

/**
 * Controller Statistics
 */
export interface ControllerStatistics {
  isRunning: boolean;
  isPaused: boolean;
  speed: PlaybackSpeed;
  speedMultiplier: number;
  snapshotCount: number;
  syncPointCount: number;
  triggeredSyncPoints: number;
  callbackCount: number;
}

export class SimulationController {
  private engine: SimulationEngine;
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private currentSpeed: PlaybackSpeed = PlaybackSpeed.NORMAL;
  
  // Sync Configuration
  private syncPoints: SyncPoint[] = [];
  private syncCallbacks: Map<string, SyncCallback[]> = new Map();
  private lastSyncTime: number = 0;  // Real-time (Sekunden)
  
  // Speed Configuration
  private speedMultiplier: number = 1.0;
  private maxEventsPerFrame: number = 100;
  private syncInterval: number = 1;  // Sekunden (nicht Millisekunden!)
  
  // State Tracking
  private snapshots: SimulationSnapshot[] = [];
  private maxSnapshotHistory: number = 100;
  
  // Animation/Loop Control
  private loopIntervalId: any = null;
  private loopInterval: number = 16;  // ~60fps (Millisekunden für setInterval)
  
  constructor(
    engine: SimulationEngine,
    config: SimulationControllerConfig = {}
  ) {
    this.engine = engine;
    this.syncInterval = config.syncInterval || 1;  // Sekunden!
    this.maxSnapshotHistory = config.maxSnapshotHistory || 100;
    this.maxEventsPerFrame = config.maxEventsPerFrame || 100;
    
    if (config.syncPoints) {
      this.syncPoints = config.syncPoints;
    } else {
      this.setupDefaultSyncPoints();
    }
    
    console.log('SimulationController v2.0 initialized');
    console.log(`  Sync Interval: ${this.syncInterval}s`);
    console.log(`  Max Snapshots: ${this.maxSnapshotHistory}`);
    console.log(`  Events/Frame: ${this.maxEventsPerFrame}`);
  }
  
  /**
   * Startet die Simulation
   */
  start(): void {
    if (this.isRunning) {
      console.warn('Simulation already running');
      return;
    }
    
    this.isRunning = true;
    this.isPaused = false;
    
    console.log(`Starting simulation at ${this.currentSpeed}x speed`);
    
    // Initialize if needed
    if (!this.engine.isSimulationRunning()) {
      this.engine.initialize();
    }
    
    // Initial snapshot
    this.captureSnapshot('SIMULATION_START');
    
    // Start loop
    this.runLoop();
  }
  
  /**
   * Pausiert die Simulation
   */
  pause(): void {
    if (!this.isRunning || this.isPaused) return;
    
    this.isPaused = true;
    
    if (this.loopIntervalId) {
      clearInterval(this.loopIntervalId);
      this.loopIntervalId = null;
    }
    
    console.log('Simulation paused');
    this.captureSnapshot('SIMULATION_PAUSED');
    this.notifyCallbacks('pause', this.getCurrentSnapshot());
  }
  
  /**
   * Setzt Simulation fort
   */
  resume(): void {
    if (!this.isRunning || !this.isPaused) return;
    
    this.isPaused = false;
    
    console.log('Simulation resumed');
    this.captureSnapshot('SIMULATION_RESUMED');
    this.notifyCallbacks('resume', this.getCurrentSnapshot());
    
    this.runLoop();
  }
  
  /**
   * Stoppt die Simulation
   */
  stop(): void {
    this.isRunning = false;
    this.isPaused = false;
    
    if (this.loopIntervalId) {
      clearInterval(this.loopIntervalId);
      this.loopIntervalId = null;
    }
    
    this.engine.stop();
    
    console.log('Simulation stopped');
    this.captureSnapshot('SIMULATION_STOPPED');
    this.notifyCallbacks('stop', this.getCurrentSnapshot());
  }
  
  /**
   * Führt einen Event-Schritt aus
   */
  step(): void {
    if (!this.isRunning) {
      this.start();
      this.pause();
    }
    
    const eventList = this.engine.getEventList();
    const event = eventList.next();
    
    if (!event) {
      console.log('No more events');
      this.stop();
      return;
    }
    
    // Execute one event
    this.engine.getClock().setTime(event.timestamp);
    // Event would be executed here (simplified)
    
    this.captureSnapshot('STEP');
    this.notifyCallbacks('step', this.getCurrentSnapshot());
  }
  
  /**
   * Setzt Wiedergabegeschwindigkeit
   */
  setSpeed(speed: PlaybackSpeed): void {
    this.currentSpeed = speed;
    
    switch (speed) {
      case PlaybackSpeed.PAUSED:
        this.speedMultiplier = 0;
        this.pause();
        break;
      case PlaybackSpeed.SLOW:
        this.speedMultiplier = 0.5;
        this.maxEventsPerFrame = 10;
        break;
      case PlaybackSpeed.NORMAL:
        this.speedMultiplier = 1.0;
        this.maxEventsPerFrame = 100;
        break;
      case PlaybackSpeed.FAST:
        this.speedMultiplier = 2.0;
        this.maxEventsPerFrame = 200;
        break;
      case PlaybackSpeed.FASTEST:
        this.speedMultiplier = 10.0;
        this.maxEventsPerFrame = 1000;
        break;
      case PlaybackSpeed.UNLIMITED:
        this.speedMultiplier = Infinity;
        this.maxEventsPerFrame = Infinity;
        break;
    }
    
    console.log(`Speed: ${speed} (${this.speedMultiplier}x)`);
    this.notifyCallbacks('speedChange', this.getCurrentSnapshot());
  }
  
  /**
   * Setzt custom Speed
   */
  setCustomSpeed(multiplier: number): void {
    if (multiplier <= 0) {
      throw new Error('Speed must be positive');
    }
    
    this.currentSpeed = PlaybackSpeed.CUSTOM;
    this.speedMultiplier = multiplier;
    this.maxEventsPerFrame = Math.floor(100 * multiplier);
    
    console.log(`Custom speed: ${multiplier}x`);
  }
  
  /**
   * Main Loop
   */
  private runLoop(): void {
    if (!this.isRunning || this.isPaused) return;
    
    // Use setInterval for cross-platform compatibility
    this.loopIntervalId = setInterval(() => {
      this.executeFrame();
    }, this.loopInterval);
  }
  
  /**
   * Führt einen Frame aus
   */
  private executeFrame(): void {
    if (!this.isRunning || this.isPaused) return;
    
    const eventList = this.engine.getEventList();
    const clock = this.engine.getClock();
    
    let eventsProcessed = 0;
    
    while (eventsProcessed < this.maxEventsPerFrame && !eventList.isEmpty()) {
      const event = eventList.next();
      if (!event) break;
      
      clock.setTime(event.timestamp);
      
      if (clock.isFinished()) {
        this.stop();
        this.captureSnapshot('SIMULATION_COMPLETED');
        this.notifyCallbacks('complete', this.getCurrentSnapshot());
        return;
      }
      
      // Execute event (simplified - actual execution in engine)
      eventsProcessed++;
      
      // Check sync points
      this.checkSyncPoints(clock.getTime());
    }
    
    // Periodic sync
    const currentRealTime = TimeUtils.now();
    if (currentRealTime - this.lastSyncTime >= this.syncInterval) {
      this.captureSnapshot('PERIODIC_SYNC');
      this.notifyCallbacks('sync', this.getCurrentSnapshot());
      this.lastSyncTime = currentRealTime;
    }
  }
  
  /**
   * Prüft Sync-Points
   */
  private checkSyncPoints(currentTime: number): void {
    for (const syncPoint of this.syncPoints) {
      if (syncPoint.triggered) continue;
      
      if (this.shouldTriggerSyncPoint(syncPoint, currentTime)) {
        syncPoint.triggered = true;
        
        const snapshot = this.captureSnapshot(syncPoint.id);
        this.notifyCallbacks('syncPoint', snapshot);
        
        console.log(`Sync-Point: ${syncPoint.id} at ${TimeUtils.formatDuration(currentTime)}`);
      }
    }
  }
  
  /**
   * Prüft ob Sync-Point getriggert werden soll
   */
  private shouldTriggerSyncPoint(syncPoint: SyncPoint, currentTime: number): boolean {
    switch (syncPoint.type) {
      case SyncPointType.TIME:
        return currentTime >= syncPoint.value;
      
      case SyncPointType.EVENT_COUNT:
        const stats = this.engine.getStatistics();
        return stats.eventsProcessed >= syncPoint.value;
      
      case SyncPointType.ENTITY_COUNT:
        const stats2 = this.engine.getStatistics();
        return stats2.completedEntities >= syncPoint.value;
      
      case SyncPointType.CUSTOM:
        if (syncPoint.condition) {
          return syncPoint.condition(this.getCurrentSnapshot());
        }
        return false;
      
      default:
        return false;
    }
  }
  
  /**
   * Erstellt Snapshot
   */
  captureSnapshot(reason: string): SimulationSnapshot {
    const clock = this.engine.getClock();
    const stats = this.engine.getStatistics();
    
    const snapshot: SimulationSnapshot = {
      timestamp: clock.getTime(),
      realTimestamp: TimeUtils.now(),
      reason,
      progress: clock.getProgress(),
      
      isRunning: this.isRunning,
      isPaused: this.isPaused,
      speed: this.currentSpeed,
      speedMultiplier: this.speedMultiplier,
      
      simulationTime: clock.getTime(),
      eventsRemaining: stats.eventsRemaining,
      
      entities: this.captureEntityStates(),
      stages: this.captureStageStates(),
      resources: this.captureResourceStates(),
      queues: this.captureQueueStates(),
      
      metrics: null
    };
    
    this.snapshots.push(snapshot);
    
    if (this.snapshots.length > this.maxSnapshotHistory) {
      this.snapshots.shift();
    }
    
    return snapshot;
  }
  
  private captureEntityStates(): EntityState[] {
    // Simplified - would collect from engine
    return [];
  }
  
  private captureStageStates(): StageState[] {
    // Simplified - would collect from engine
    return [];
  }
  
  private captureResourceStates(): ResourceState[] {
    // Simplified - would collect from engine
    return [];
  }
  
  private captureQueueStates(): QueueState[] {
    // Simplified - would collect from engine
    return [];
  }
  
  /**
   * Callbacks
   */
  onSync(eventType: string, callback: SyncCallback): void {
    if (!this.syncCallbacks.has(eventType)) {
      this.syncCallbacks.set(eventType, []);
    }
    this.syncCallbacks.get(eventType)!.push(callback);
  }
  
  offSync(eventType: string, callback: SyncCallback): void {
    const callbacks = this.syncCallbacks.get(eventType);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index !== -1) callbacks.splice(index, 1);
    }
  }
  
  private notifyCallbacks(eventType: string, snapshot: SimulationSnapshot): void {
    const callbacks = this.syncCallbacks.get(eventType);
    if (callbacks) {
      for (const callback of callbacks) {
        try {
          callback(snapshot, eventType);
        } catch (error) {
          console.error(`Error in callback for ${eventType}:`, error);
        }
      }
    }
  }
  
  /**
   * Sync-Points
   */
  addSyncPoint(syncPoint: SyncPoint): void {
    this.syncPoints.push(syncPoint);
  }
  
  private setupDefaultSyncPoints(): void {
    const clock = this.engine.getClock();
    const endTime = clock.getSimulationEndTime();
    
    // Sync points every 60 seconds
    for (let time = 60; time < endTime; time += 60) {
      this.syncPoints.push({
        id: `TIME_${time}`,
        type: SyncPointType.TIME,
        value: time,
        triggered: false
      });
    }
  }
  
  /**
   * Accessors
   */
  getCurrentSnapshot(): SimulationSnapshot {
    if (this.snapshots.length === 0) {
      return this.captureSnapshot('CURRENT');
    }
    return this.snapshots[this.snapshots.length - 1]!;
  }
  
  getSnapshotHistory(): SimulationSnapshot[] {
    return this.snapshots;
  }
  
  getStatistics(): ControllerStatistics {
    return {
      isRunning: this.isRunning,
      isPaused: this.isPaused,
      speed: this.currentSpeed,
      speedMultiplier: this.speedMultiplier,
      snapshotCount: this.snapshots.length,
      syncPointCount: this.syncPoints.length,
      triggeredSyncPoints: this.syncPoints.filter(sp => sp.triggered).length,
      callbackCount: Array.from(this.syncCallbacks.values())
        .reduce((sum, arr) => sum + arr.length, 0)
    };
  }
}
