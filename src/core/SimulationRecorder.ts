/**
 * Simulation Recorder
 * 
 * Zeichnet Simulationsläufe auf und ermöglicht Replay mit Zeitraffer-Steuerung.
 * Nützlich für: Debugging, Präsentationen, Training, A/B-Tests
 */

import { SimulationSnapshot } from '../types/simulation-controller.types';
import { SimulationController } from '../core/SimulationController';
import { SnapshotSerializer } from '../core/SnapshotSerializer';

export class SimulationRecorder {
  private recordings: Recording[] = [];
  private currentRecording: Recording | null = null;
  private isRecording: boolean = false;
  private serializer: SnapshotSerializer;
  
  constructor() {
    this.serializer = new SnapshotSerializer();
  }
  
  /**
   * Startet Aufzeichnung
   */
  startRecording(name: string, metadata?: any): void {
    if (this.isRecording) {
      console.warn('Already recording, stopping previous recording');
      this.stopRecording();
    }
    
    this.currentRecording = {
      id: this.generateId(),
      name,
      startTime: Date.now(),
      endTime: 0,
      metadata: metadata || {},
      snapshots: [],
      events: []
    };
    
    this.isRecording = true;
    
    console.log(`Recording started: ${name}`);
  }
  
  /**
   * Stoppt Aufzeichnung
   */
  stopRecording(): Recording | null {
    if (!this.isRecording || !this.currentRecording) {
      console.warn('Not currently recording');
      return null;
    }
    
    this.currentRecording.endTime = Date.now();
    this.isRecording = false;
    
    // Zur Liste hinzufügen
    this.recordings.push(this.currentRecording);
    
    const recording = this.currentRecording;
    this.currentRecording = null;
    
    console.log(`Recording stopped: ${recording.name}, ${recording.snapshots.length} snapshots`);
    
    return recording;
  }
  
  /**
   * Zeichnet Snapshot auf
   */
  recordSnapshot(snapshot: SimulationSnapshot): void {
    if (!this.isRecording || !this.currentRecording) {
      return;
    }
    
    this.currentRecording.snapshots.push(snapshot);
  }
  
  /**
   * Zeichnet Event auf
   */
  recordEvent(event: RecordedEvent): void {
    if (!this.isRecording || !this.currentRecording) {
      return;
    }
    
    this.currentRecording.events.push({
      ...event,
      recordedAt: Date.now()
    });
  }
  
  /**
   * Verbindet mit SimulationController für automatische Aufzeichnung
   */
  attachToController(controller: SimulationController, recordingName: string): void {
    this.startRecording(recordingName);
    
    // Registriere Callbacks
    controller.onSync('sync', (snapshot) => {
      this.recordSnapshot(snapshot);
    });
    
    controller.onSync('syncPoint', (snapshot) => {
      this.recordEvent({
        type: 'SYNC_POINT',
        timestamp: snapshot.timestamp,
        data: { reason: snapshot.reason }
      });
    });
    
    controller.onSync('pause', (snapshot) => {
      this.recordEvent({
        type: 'PAUSE',
        timestamp: snapshot.timestamp,
        data: {}
      });
    });
    
    controller.onSync('resume', (snapshot) => {
      this.recordEvent({
        type: 'RESUME',
        timestamp: snapshot.timestamp,
        data: {}
      });
    });
    
    controller.onSync('speedChange', (snapshot) => {
      this.recordEvent({
        type: 'SPEED_CHANGE',
        timestamp: snapshot.timestamp,
        data: { speed: snapshot.speed }
      });
    });
    
    controller.onSync('complete', () => {
      this.stopRecording();
    });
  }
  
  /**
   * Gibt alle Aufzeichnungen zurück
   */
  getRecordings(): Recording[] {
    return this.recordings;
  }
  
  /**
   * Gibt spezifische Aufzeichnung zurück
   */
  getRecording(id: string): Recording | null {
    return this.recordings.find(r => r.id === id) || null;
  }
  
  /**
   * Löscht Aufzeichnung
   */
  deleteRecording(id: string): boolean {
    const index = this.recordings.findIndex(r => r.id === id);
    
    if (index !== -1) {
      this.recordings.splice(index, 1);
      return true;
    }
    
    return false;
  }
  
  /**
   * Exportiert Aufzeichnung zu JSON
   */
  exportRecording(id: string): string {
    const recording = this.getRecording(id);
    
    if (!recording) {
      throw new Error(`Recording ${id} not found`);
    }
    
    return JSON.stringify(recording, null, 2);
  }
  
  /**
   * Importiert Aufzeichnung aus JSON
   */
  importRecording(json: string): Recording {
    const recording = JSON.parse(json) as Recording;
    
    // Validierung
    if (!recording.id || !recording.name || !recording.snapshots) {
      throw new Error('Invalid recording format');
    }
    
    this.recordings.push(recording);
    
    return recording;
  }
  
  /**
   * Erstellt Replay-Player
   */
  createPlayer(recordingId: string): RecordingPlayer {
    const recording = this.getRecording(recordingId);
    
    if (!recording) {
      throw new Error(`Recording ${recordingId} not found`);
    }
    
    return new RecordingPlayer(recording);
  }
  
  /**
   * Generiert eindeutige ID
   */
  private generateId(): string {
    return `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  /**
   * Gibt Statistiken zurück
   */
  getStatistics(): RecorderStatistics {
    const totalSnapshots = this.recordings.reduce((sum, r) => sum + r.snapshots.length, 0);
    const totalEvents = this.recordings.reduce((sum, r) => sum + r.events.length, 0);
    const totalDuration = this.recordings.reduce((sum, r) => sum + (r.endTime - r.startTime), 0);
    
    return {
      recordingCount: this.recordings.length,
      isRecording: this.isRecording,
      currentRecording: this.currentRecording?.name || null,
      totalSnapshots,
      totalEvents,
      totalDuration
    };
  }
}

/**
 * Recording Player für Replay
 */
export class RecordingPlayer {
  private recording: Recording;
  private currentIndex: number = 0;
  private isPlaying: boolean = false;
  private isPaused: boolean = false;
  private playbackSpeed: number = 1.0;
  private playTimer: any = null;
  
  private callbacks: Map<string, Array<(snapshot: SimulationSnapshot) => void>> = new Map();
  
  constructor(recording: Recording) {
    this.recording = recording;
  }
  
  /**
   * Startet Replay
   */
  play(): void {
    if (this.isPlaying && !this.isPaused) {
      console.warn('Already playing');
      return;
    }
    
    this.isPlaying = true;
    this.isPaused = false;
    
    this.playNext();
  }
  
  /**
   * Pausiert Replay
   */
  pause(): void {
    this.isPaused = true;
    
    if (this.playTimer) {
      clearTimeout(this.playTimer);
      this.playTimer = null;
    }
  }
  
  /**
   * Setzt Replay fort
   */
  resume(): void {
    if (!this.isPlaying || !this.isPaused) {
      return;
    }
    
    this.isPaused = false;
    this.playNext();
  }
  
  /**
   * Stoppt Replay
   */
  stop(): void {
    this.isPlaying = false;
    this.isPaused = false;
    this.currentIndex = 0;
    
    if (this.playTimer) {
      clearTimeout(this.playTimer);
      this.playTimer = null;
    }
  }
  
  /**
   * Springt zu bestimmtem Snapshot
   */
  seek(index: number): void {
    if (index < 0 || index >= this.recording.snapshots.length) {
      throw new Error('Index out of bounds');
    }
    
    this.currentIndex = index;
    
    const snapshot = this.recording.snapshots[index];
    if (snapshot) {
      this.notifyCallbacks('snapshot', snapshot);
    }
  }
  
  /**
   * Springt zu bestimmter Simulationszeit
   */
  seekToTime(simulationTime: number): void {
    const index = this.recording.snapshots.findIndex(s => s.simulationTime >= simulationTime);
    
    if (index !== -1) {
      this.seek(index);
    }
  }
  
  /**
   * Setzt Wiedergabegeschwindigkeit
   */
  setSpeed(speed: number): void {
    if (speed <= 0) {
      throw new Error('Speed must be positive');
    }
    
    this.playbackSpeed = speed;
  }
  
  /**
   * Spielt nächsten Snapshot
   */
  private playNext(): void {
    if (!this.isPlaying || this.isPaused) {
      return;
    }
    
    if (this.currentIndex >= this.recording.snapshots.length) {
      this.stop();
      this.notifyCallbacks('complete', null as any);
      return;
    }
    
    const snapshot = this.recording.snapshots[this.currentIndex]!;
    this.notifyCallbacks('snapshot', snapshot);
    
    this.currentIndex++;
    
    // Berechne Delay bis zum nächsten Snapshot
    if (this.currentIndex < this.recording.snapshots.length) {
      const nextSnapshot = this.recording.snapshots[this.currentIndex]!;
      const timeDiff = nextSnapshot.simulationTime - snapshot.simulationTime;
      const delay = timeDiff / this.playbackSpeed;
      
      this.playTimer = setTimeout(() => this.playNext(), delay);
    } else {
      this.stop();
      this.notifyCallbacks('complete', null as any);
    }
  }
  
  /**
   * Registriert Callback
   */
  on(event: string, callback: (snapshot: SimulationSnapshot) => void): void {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event)!.push(callback);
  }
  
  /**
   * Benachrichtigt Callbacks
   */
  private notifyCallbacks(event: string, snapshot: SimulationSnapshot): void {
    const callbacks = this.callbacks.get(event);
    if (callbacks) {
      for (const callback of callbacks) {
        callback(snapshot);
      }
    }
  }
  
  /**
   * Gibt aktuellen Snapshot zurück
   */
  getCurrentSnapshot(): SimulationSnapshot | null {
    if (this.currentIndex === 0) {
      return this.recording.snapshots[0] || null;
    }
    return this.recording.snapshots[this.currentIndex - 1] || null;
  }
  
  /**
   * Gibt Player-Status zurück
   */
  getStatus(): PlayerStatus {
    const total = this.recording.snapshots.length;
    const current = this.currentIndex;
    
    return {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      currentIndex: this.currentIndex,
      totalSnapshots: total,
      progress: total > 0 ? current / total : 0,
      playbackSpeed: this.playbackSpeed
    };
  }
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
