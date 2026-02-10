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
export declare class WebSocketServer {
    private controller;
    private serializer;
    private clients;
    private isRunning;
    private deltaMode;
    private compressionEnabled;
    private batchSize;
    private batchInterval;
    private pendingSnapshots;
    private batchTimer;
    private lastSnapshot;
    constructor(controller: SimulationController, config?: WebSocketServerConfig);
    /**
     * Startet WebSocket-Server
     */
    start(): void;
    /**
     * Stoppt WebSocket-Server
     */
    stop(): void;
    /**
     * Registriert neuen Client
     */
    connect(client: WebSocketClient): void;
    /**
     * Trennt Client
     */
    disconnect(client: WebSocketClient): void;
    /**
     * Behandelt Snapshot
     */
    private handleSnapshot;
    /**
     * Sendet Batch von Snapshots
     */
    private flushBatch;
    /**
     * Sendet einzelnen Snapshot
     */
    private sendSnapshot;
    /**
     * Behandelt Sync-Point
     */
    private handleSyncPoint;
    /**
     * Behandelt Step
     */
    private handleStep;
    /**
     * Behandelt Pause
     */
    private handlePause;
    /**
     * Behandelt Resume
     */
    private handleResume;
    /**
     * Behandelt Stop
     */
    private handleStop;
    /**
     * Behandelt Complete
     */
    private handleComplete;
    /**
     * Sendet Nachricht an alle Clients
     */
    private broadcast;
    /**
     * Sendet Nachricht an einzelnen Client
     */
    private sendToClient;
    /**
     * Behandelt Client-Nachricht
     */
    handleClientMessage(client: WebSocketClient, message: string): void;
    /**
     * Gibt Server-Statistiken zurück
     */
    getStatistics(): WebSocketServerStatistics;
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
//# sourceMappingURL=WebSocketServer.d.ts.map