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
/**
 * Playback Speeds
 */
export declare enum PlaybackSpeed {
    PAUSED = "PAUSED",
    SLOW = "SLOW",// 0.5x
    NORMAL = "NORMAL",// 1.0x
    FAST = "FAST",// 2.0x
    FASTEST = "FASTEST",// 10.0x
    UNLIMITED = "UNLIMITED",// Max Speed
    CUSTOM = "CUSTOM"
}
/**
 * Sync Point Types
 */
export declare enum SyncPointType {
    TIME = "TIME",// Specific simulation time
    EVENT_COUNT = "EVENT_COUNT",// After N events
    ENTITY_COUNT = "ENTITY_COUNT",// After N entities completed
    CUSTOM = "CUSTOM"
}
/**
 * Sync Point Definition
 */
export interface SyncPoint {
    id: string;
    type: SyncPointType;
    value: number;
    triggered?: boolean;
    condition?: (snapshot: SimulationSnapshot) => boolean;
    metadata?: any;
}
/**
 * Simulation Snapshot
 */
export interface SimulationSnapshot {
    timestamp: number;
    realTimestamp: number;
    reason: string;
    progress: number;
    isRunning: boolean;
    isPaused: boolean;
    speed: PlaybackSpeed;
    speedMultiplier: number;
    simulationTime: number;
    eventsRemaining: number;
    entities: EntityState[];
    stages: StageState[];
    resources: ResourceState[];
    queues: QueueState[];
    metrics?: any;
}
export interface EntityState {
    id: string;
    type: string;
    priority: number;
    status: string;
    currentStage?: string;
    arrivalTime: number;
    dueDate?: number;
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
        startTime: number;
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
    syncInterval?: number;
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
export declare class SimulationController {
    private engine;
    private isRunning;
    private isPaused;
    private currentSpeed;
    private syncPoints;
    private syncCallbacks;
    private lastSyncTime;
    private speedMultiplier;
    private maxEventsPerFrame;
    private syncInterval;
    private snapshots;
    private maxSnapshotHistory;
    private loopIntervalId;
    private loopInterval;
    constructor(engine: SimulationEngine, config?: SimulationControllerConfig);
    /**
     * Startet die Simulation
     */
    start(): void;
    /**
     * Pausiert die Simulation
     */
    pause(): void;
    /**
     * Setzt Simulation fort
     */
    resume(): void;
    /**
     * Stoppt die Simulation
     */
    stop(): void;
    /**
     * Führt einen Event-Schritt aus
     */
    step(): void;
    /**
     * Setzt Wiedergabegeschwindigkeit
     */
    setSpeed(speed: PlaybackSpeed): void;
    /**
     * Setzt custom Speed
     */
    setCustomSpeed(multiplier: number): void;
    /**
     * Main Loop
     */
    private runLoop;
    /**
     * Führt einen Frame aus
     */
    private executeFrame;
    /**
     * Prüft Sync-Points
     */
    private checkSyncPoints;
    /**
     * Prüft ob Sync-Point getriggert werden soll
     */
    private shouldTriggerSyncPoint;
    /**
     * Erstellt Snapshot
     */
    captureSnapshot(reason: string): SimulationSnapshot;
    private captureEntityStates;
    private captureStageStates;
    private captureResourceStates;
    private captureQueueStates;
    /**
     * Callbacks
     */
    onSync(eventType: string, callback: SyncCallback): void;
    offSync(eventType: string, callback: SyncCallback): void;
    private notifyCallbacks;
    /**
     * Sync-Points
     */
    addSyncPoint(syncPoint: SyncPoint): void;
    private setupDefaultSyncPoints;
    /**
     * Accessors
     */
    getCurrentSnapshot(): SimulationSnapshot;
    getSnapshotHistory(): SimulationSnapshot[];
    getStatistics(): ControllerStatistics;
}
//# sourceMappingURL=SimulationController.d.ts.map