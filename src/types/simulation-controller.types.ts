/**
 * Zusätzliche Type Definitions für Simulation Controller
 * (Ergänzung zu existierendem all-types.ts)
 */

/**
 * Playback-Geschwindigkeiten
 */
export enum PlaybackSpeed {
  PAUSED = 'PAUSED',
  SLOW = 'SLOW',           // 0.5x
  NORMAL = 'NORMAL',       // 1.0x
  FAST = 'FAST',           // 2.0x
  FASTEST = 'FASTEST',     // 10.0x
  UNLIMITED = 'UNLIMITED', // Infinity
  CUSTOM = 'CUSTOM'        // Benutzer-definiert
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
 * Simulation Snapshot - Kompletter State zu einem Zeitpunkt
 */
export interface SimulationSnapshot {
  timestamp: number;           // Simulationszeit
  realTimestamp: number;       // Real-Zeit (Date.now())
  reason: string;              // Grund für Snapshot
  progress: number;            // Fortschritt 0-1
  
  // System-Status
  isRunning: boolean;
  isPaused: boolean;
  speed: PlaybackSpeed;
  speedMultiplier: number;
  
  // Simulation-Status
  simulationTime: number;
  eventsRemaining: number;
  
  // Component-States
  entities: any[];             // EntityState[]
  stages: any[];               // StageState[]
  resources: any[];            // ResourceState[]
  queues: any[];               // QueueState[]
  
  // Metriken
  metrics?: any;
}

/**
 * Sync-Point Definition
 */
export interface SyncPoint {
  id: string;
  type: SyncPointType;
  value: number;               // Threshold-Wert
  triggered?: boolean;         // Wurde bereits getriggert
  condition?: (snapshot: SimulationSnapshot) => boolean; // Für CUSTOM
  metadata?: any;              // Zusätzliche Daten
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
  endpoint?: string;           // WebSocket endpoint
  protocol?: 'ws' | 'sse';     // WebSocket oder Server-Sent Events
  batchSize?: number;          // Anzahl Events pro Batch
  compressionEnabled?: boolean;
}
