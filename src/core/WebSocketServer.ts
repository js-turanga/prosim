/**
 * WebSocket Server
 * 
 * Ermöglicht Real-Time Kommunikation zwischen Simulation und Frontend.
 * Streamt Snapshots, Events und Metriken an verbundene Clients.
 * 
 * HINWEIS: Dies ist eine Basis-Implementierung. In Production würde
 * eine echte WebSocket-Library verwendet werden (z.B. ws, socket.io)
 */

import { SimulationController } from './SimulationController';
import { SnapshotSerializer } from './SnapshotSerializer';
import { SimulationSnapshot } from '../types/simulation-controller.types';

export class WebSocketServer {
  private controller: SimulationController;
  private serializer: SnapshotSerializer;
  private clients: Set<WebSocketClient> = new Set();
  private isRunning: boolean = false;
  
  // Konfiguration
  private deltaMode: boolean = true;
  private compressionEnabled: boolean = true;
  private batchSize: number = 10;
  private batchInterval: number = 100; // ms
  
  // Batching
  private pendingSnapshots: SimulationSnapshot[] = [];
  private batchTimer: any = null;
  
  // Previous snapshot für Delta-Berechnung
  private lastSnapshot: SimulationSnapshot | null = null;
  
  constructor(
    controller: SimulationController,
    config: WebSocketServerConfig = {}
  ) {
    this.controller = controller;
    this.serializer = new SnapshotSerializer();
    
    this.deltaMode = config.deltaMode !== false;
    this.compressionEnabled = config.compressionEnabled !== false;
    this.batchSize = config.batchSize || 10;
    this.batchInterval = config.batchInterval || 100;
  }
  
  /**
   * Startet WebSocket-Server
   */
  start(): void {
    if (this.isRunning) {
      console.warn('WebSocket server already running');
      return;
    }
    
    this.isRunning = true;
    
    // Registriere Callbacks beim Controller
    this.controller.onSync('sync', (snapshot) => this.handleSnapshot(snapshot));
    this.controller.onSync('syncPoint', (snapshot) => this.handleSyncPoint(snapshot));
    this.controller.onSync('step', (snapshot) => this.handleStep(snapshot));
    this.controller.onSync('pause', (snapshot) => this.handlePause(snapshot));
    this.controller.onSync('resume', (snapshot) => this.handleResume(snapshot));
    this.controller.onSync('stop', (snapshot) => this.handleStop(snapshot));
    this.controller.onSync('complete', (snapshot) => this.handleComplete(snapshot));
    
    console.log('WebSocket server started');
  }
  
  /**
   * Stoppt WebSocket-Server
   */
  stop(): void {
    this.isRunning = false;
    
    // Sende finale Nachricht an alle Clients
    this.broadcast({
      type: 'SERVER_STOPPED',
      timestamp: Date.now(),
      payload: null
    });
    
    // Trenne alle Clients
    for (const client of this.clients) {
      this.disconnect(client);
    }
    
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
    }
    
    console.log('WebSocket server stopped');
  }
  
  /**
   * Registriert neuen Client
   */
  connect(client: WebSocketClient): void {
    this.clients.add(client);
    
    console.log(`Client connected: ${client.id}, total clients: ${this.clients.size}`);
    
    // Sende aktuellen Snapshot an neuen Client
    const currentSnapshot = this.controller.getCurrentSnapshot();
    this.sendToClient(client, {
      type: 'INITIAL_SNAPSHOT',
      timestamp: Date.now(),
      payload: currentSnapshot
    });
    
    // Sende Controller-Status
    this.sendToClient(client, {
      type: 'CONTROLLER_STATUS',
      timestamp: Date.now(),
      payload: this.controller.getStatistics()
    });
  }
  
  /**
   * Trennt Client
   */
  disconnect(client: WebSocketClient): void {
    this.clients.delete(client);
    
    console.log(`Client disconnected: ${client.id}, remaining clients: ${this.clients.size}`);
    
    // Cleanup
    if (client.close) {
      client.close();
    }
  }
  
  /**
   * Behandelt Snapshot
   */
  private handleSnapshot(snapshot: SimulationSnapshot): void {
    if (this.batchSize > 1) {
      // Batching aktiviert
      this.pendingSnapshots.push(snapshot);
      
      if (this.pendingSnapshots.length >= this.batchSize) {
        this.flushBatch();
      } else if (!this.batchTimer) {
        this.batchTimer = setTimeout(() => this.flushBatch(), this.batchInterval);
      }
    } else {
      // Sofort senden
      this.sendSnapshot(snapshot);
    }
  }
  
  /**
   * Sendet Batch von Snapshots
   */
  private flushBatch(): void {
    if (this.pendingSnapshots.length === 0) {
      return;
    }
    
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }
    
    const batch = this.serializer.batchSerialize(this.pendingSnapshots);
    
    this.broadcast({
      type: 'SNAPSHOT_BATCH',
      timestamp: Date.now(),
      payload: JSON.parse(batch)
    });
    
    this.lastSnapshot = this.pendingSnapshots[this.pendingSnapshots.length - 1]!;
    this.pendingSnapshots = [];
  }
  
  /**
   * Sendet einzelnen Snapshot
   */
  private sendSnapshot(snapshot: SimulationSnapshot): void {
    if (this.deltaMode && this.lastSnapshot) {
      // Delta-Modus
      const delta = this.serializer.toDelta(snapshot, this.lastSnapshot);
      const message = this.serializer.createDeltaMessage('SNAPSHOT_DELTA', delta);
      
      this.broadcast({
        type: 'SNAPSHOT_DELTA',
        timestamp: Date.now(),
        payload: JSON.parse(message).payload
      });
    } else {
      // Full-Modus
      let payload: any;
      
      if (this.compressionEnabled) {
        payload = this.serializer.toCompressed(snapshot);
      } else {
        payload = snapshot;
      }
      
      this.broadcast({
        type: 'SNAPSHOT',
        timestamp: Date.now(),
        payload
      });
    }
    
    this.lastSnapshot = snapshot;
  }
  
  /**
   * Behandelt Sync-Point
   */
  private handleSyncPoint(snapshot: SimulationSnapshot): void {
    this.broadcast({
      type: 'SYNC_POINT',
      timestamp: Date.now(),
      payload: {
        reason: snapshot.reason,
        simulationTime: snapshot.simulationTime,
        progress: snapshot.progress
      }
    });
  }
  
  /**
   * Behandelt Step
   */
  private handleStep(snapshot: SimulationSnapshot): void {
    this.sendSnapshot(snapshot);
  }
  
  /**
   * Behandelt Pause
   */
  private handlePause(snapshot: SimulationSnapshot): void {
    this.broadcast({
      type: 'PAUSED',
      timestamp: Date.now(),
      payload: {
        simulationTime: snapshot.simulationTime,
        progress: snapshot.progress
      }
    });
  }
  
  /**
   * Behandelt Resume
   */
  private handleResume(snapshot: SimulationSnapshot): void {
    this.broadcast({
      type: 'RESUMED',
      timestamp: Date.now(),
      payload: {
        simulationTime: snapshot.simulationTime,
        speed: snapshot.speed
      }
    });
  }
  
  /**
   * Behandelt Stop
   */
  private handleStop(snapshot: SimulationSnapshot): void {
    // Flush pending batch
    this.flushBatch();
    
    this.broadcast({
      type: 'STOPPED',
      timestamp: Date.now(),
      payload: {
        finalTime: snapshot.simulationTime,
        reason: snapshot.reason
      }
    });
  }
  
  /**
   * Behandelt Complete
   */
  private handleComplete(snapshot: SimulationSnapshot): void {
    // Flush pending batch
    this.flushBatch();
    
    this.broadcast({
      type: 'COMPLETED',
      timestamp: Date.now(),
      payload: {
        finalSnapshot: snapshot,
        statistics: this.controller.getStatistics()
      }
    });
  }
  
  /**
   * Sendet Nachricht an alle Clients
   */
  private broadcast(message: any): void {
    const messageStr = JSON.stringify(message);
    
    for (const client of this.clients) {
      this.sendToClient(client, message, messageStr);
    }
  }
  
  /**
   * Sendet Nachricht an einzelnen Client
   */
  private sendToClient(client: WebSocketClient, message: any, messageStr?: string): void {
    try {
      if (client.send) {
        client.send(messageStr || JSON.stringify(message));
      } else if (client.onMessage) {
        client.onMessage(message);
      }
    } catch (error) {
      console.error(`Failed to send message to client ${client.id}:`, error);
      this.disconnect(client);
    }
  }
  
  /**
   * Behandelt Client-Nachricht
   */
  handleClientMessage(client: WebSocketClient, message: string): void {
    try {
      const parsed = JSON.parse(message);
      
      switch (parsed.type) {
        case 'CONTROL_START':
          this.controller.start();
          break;
        
        case 'CONTROL_PAUSE':
          this.controller.pause();
          break;
        
        case 'CONTROL_RESUME':
          this.controller.resume();
          break;
        
        case 'CONTROL_STOP':
          this.controller.stop();
          break;
        
        case 'CONTROL_STEP':
          this.controller.step();
          break;
        
        case 'CONTROL_SPEED':
          if (parsed.payload && parsed.payload.speed) {
            this.controller.setSpeed(parsed.payload.speed);
          }
          break;
        
        case 'REQUEST_SNAPSHOT':
          const snapshot = this.controller.getCurrentSnapshot();
          this.sendToClient(client, {
            type: 'SNAPSHOT',
            timestamp: Date.now(),
            payload: snapshot
          });
          break;
        
        case 'REQUEST_STATISTICS':
          const stats = this.controller.getStatistics();
          this.sendToClient(client, {
            type: 'STATISTICS',
            timestamp: Date.now(),
            payload: stats
          });
          break;
        
        default:
          console.warn(`Unknown message type: ${parsed.type}`);
      }
    } catch (error) {
      console.error('Failed to handle client message:', error);
    }
  }
  
  /**
   * Gibt Server-Statistiken zurück
   */
  getStatistics(): WebSocketServerStatistics {
    return {
      isRunning: this.isRunning,
      clientCount: this.clients.size,
      deltaMode: this.deltaMode,
      compressionEnabled: this.compressionEnabled,
      batchSize: this.batchSize,
      pendingSnapshots: this.pendingSnapshots.length
    };
  }
}

/**
 * WebSocket-Client Interface
 */
export interface WebSocketClient {
  id: string;
  send?: (message: string) => void;
  close?: () => void;
  onMessage?: (message: any) => void;
}

/**
 * WebSocket-Server-Konfiguration
 */
export interface WebSocketServerConfig {
  deltaMode?: boolean;
  compressionEnabled?: boolean;
  batchSize?: number;
  batchInterval?: number;
}

/**
 * Server-Statistiken
 */
export interface WebSocketServerStatistics {
  isRunning: boolean;
  clientCount: number;
  deltaMode: boolean;
  compressionEnabled: boolean;
  batchSize: number;
  pendingSnapshots: number;
}
