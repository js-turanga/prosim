/**
 * Playback-Geschwindigkeiten
 */
export declare enum PlaybackSpeed {
    PAUSED = "PAUSED",
    SLOW = "SLOW",// 0.5x
    NORMAL = "NORMAL",// 1.0x
    FAST = "FAST",// 2.0x
    FASTEST = "FASTEST",// 10.0x
    UNLIMITED = "UNLIMITED",// Infinity
    CUSTOM = "CUSTOM"
}
/**
 * Simulation Snapshot - Kompletter State zu einem Zeitpunkt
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
    entities: any[];
    stages: any[];
    resources: any[];
    queues: any[];
    metrics?: any;
}
/**
 * Sync-Point Definition
 */
export interface SyncPoint {
    id: string;
    type: 'TIME' | 'EVENT_COUNT' | 'ENTITY_COUNT' | 'CUSTOM';
    value: number;
    triggered?: boolean;
    condition?: (snapshot: SimulationSnapshot) => boolean;
    metadata?: any;
}
/**
 * WebSocket Message für Real-Time Updates
 */
export interface SimulationMessage {
    type: 'SNAPSHOT' | 'SYNC_POINT' | 'EVENT' | 'METRICS' | 'CONTROL';
    timestamp: number;
    payload: any;
}
/**
 * Simulation-Event für Frontend
 */
export interface SimulationEvent {
    id: string;
    type: string;
    timestamp: number;
    data: any;
}
/**
 * Streaming-Konfiguration
 */
export interface StreamingConfig {
    enabled: boolean;
    endpoint?: string;
    protocol?: 'ws' | 'sse';
    batchSize?: number;
    compressionEnabled?: boolean;
}
//# sourceMappingURL=simulation-controller.types.d.ts.map