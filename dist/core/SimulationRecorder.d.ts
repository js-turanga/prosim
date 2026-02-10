/**
 * Simulation Recorder
 *
 * Zeichnet Simulationsläufe auf und ermöglicht Replay mit Zeitraffer-Steuerung.
 * Nützlich für: Debugging, Präsentationen, Training, A/B-Tests
 */
import { SimulationSnapshot } from '../types/simulation-controller.types';
import { SimulationController } from '../core/SimulationController';
export declare class SimulationRecorder {
    private recordings;
    private currentRecording;
    private isRecording;
    private serializer;
    constructor();
    /**
     * Startet Aufzeichnung
     */
    startRecording(name: string, metadata?: any): void;
    /**
     * Stoppt Aufzeichnung
     */
    stopRecording(): Recording | null;
    /**
     * Zeichnet Snapshot auf
     */
    recordSnapshot(snapshot: SimulationSnapshot): void;
    /**
     * Zeichnet Event auf
     */
    recordEvent(event: RecordedEvent): void;
    /**
     * Verbindet mit SimulationController für automatische Aufzeichnung
     */
    attachToController(controller: SimulationController, recordingName: string): void;
    /**
     * Gibt alle Aufzeichnungen zurück
     */
    getRecordings(): Recording[];
    /**
     * Gibt spezifische Aufzeichnung zurück
     */
    getRecording(id: string): Recording | null;
    /**
     * Löscht Aufzeichnung
     */
    deleteRecording(id: string): boolean;
    /**
     * Exportiert Aufzeichnung zu JSON
     */
    exportRecording(id: string): string;
    /**
     * Importiert Aufzeichnung aus JSON
     */
    importRecording(json: string): Recording;
    /**
     * Erstellt Replay-Player
     */
    createPlayer(recordingId: string): RecordingPlayer;
    /**
     * Generiert eindeutige ID
     */
    private generateId;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): RecorderStatistics;
}
/**
 * Recording Player für Replay
 */
export declare class RecordingPlayer {
    private recording;
    private currentIndex;
    private isPlaying;
    private isPaused;
    private playbackSpeed;
    private playTimer;
    private callbacks;
    constructor(recording: Recording);
    /**
     * Startet Replay
     */
    play(): void;
    /**
     * Pausiert Replay
     */
    pause(): void;
    /**
     * Setzt Replay fort
     */
    resume(): void;
    /**
     * Stoppt Replay
     */
    stop(): void;
    /**
     * Springt zu bestimmtem Snapshot
     */
    seek(index: number): void;
    /**
     * Springt zu bestimmter Simulationszeit
     */
    seekToTime(simulationTime: number): void;
    /**
     * Setzt Wiedergabegeschwindigkeit
     */
    setSpeed(speed: number): void;
    /**
     * Spielt nächsten Snapshot
     */
    private playNext;
    /**
     * Registriert Callback
     */
    on(event: string, callback: (snapshot: SimulationSnapshot) => void): void;
    /**
     * Benachrichtigt Callbacks
     */
    private notifyCallbacks;
    /**
     * Gibt aktuellen Snapshot zurück
     */
    getCurrentSnapshot(): SimulationSnapshot | null;
    /**
     * Gibt Player-Status zurück
     */
    getStatus(): PlayerStatus;
}
/**
 * Recording
 */
export interface Recording {
    id: string;
    name: string;
    startTime: number;
    endTime: number;
    metadata: any;
    snapshots: SimulationSnapshot[];
    events: RecordedEvent[];
}
/**
 * Recorded Event
 */
export interface RecordedEvent {
    type: string;
    timestamp: number;
    data: any;
    recordedAt?: number;
}
/**
 * Recorder-Statistiken
 */
export interface RecorderStatistics {
    recordingCount: number;
    isRecording: boolean;
    currentRecording: string | null;
    totalSnapshots: number;
    totalEvents: number;
    totalDuration: number;
}
/**
 * Player-Status
 */
export interface PlayerStatus {
    isPlaying: boolean;
    isPaused: boolean;
    currentIndex: number;
    totalSnapshots: number;
    progress: number;
    playbackSpeed: number;
}
//# sourceMappingURL=SimulationRecorder.d.ts.map