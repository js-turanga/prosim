/**
 * Streaming Adapter
 *
 * Abstrahiert verschiedene Streaming-Protokolle für Frontend-Kommunikation.
 * Unterstützt: WebSocket, Server-Sent Events (SSE), HTTP Polling
 */
import { SnapshotSerializer } from '../core/SnapshotSerializer';
export declare abstract class StreamingAdapter {
    protected serializer: SnapshotSerializer;
    protected isConnected: boolean;
    constructor();
    abstract connect(): Promise<void>;
    abstract disconnect(): void;
    abstract send(message: any): void;
    abstract onMessage(callback: (message: any) => void): void;
    isActive(): boolean;
}
/**
 * WebSocket-Adapter
 */
export declare class WebSocketAdapter extends StreamingAdapter {
    private ws;
    private url;
    private messageCallback;
    constructor(url: string);
    connect(): Promise<void>;
    disconnect(): void;
    send(message: any): void;
    onMessage(callback: (message: any) => void): void;
}
/**
 * Server-Sent Events (SSE) Adapter
 */
export declare class SSEAdapter extends StreamingAdapter {
    private eventSource;
    private url;
    private messageCallback;
    constructor(url: string);
    connect(): Promise<void>;
    disconnect(): void;
    send(message: any): void;
    onMessage(callback: (message: any) => void): void;
}
/**
 * HTTP Polling Adapter
 */
export declare class HTTPPollingAdapter extends StreamingAdapter {
    private url;
    private pollInterval;
    private pollTimer;
    private messageCallback;
    private lastTimestamp;
    constructor(url: string, pollInterval?: number);
    connect(): Promise<void>;
    disconnect(): void;
    send(message: any): void;
    onMessage(callback: (message: any) => void): void;
    private startPolling;
    private stopPolling;
    private poll;
}
/**
 * Adapter Factory
 */
export declare class StreamingAdapterFactory {
    static create(protocol: 'websocket' | 'sse' | 'polling', url: string, options?: any): StreamingAdapter;
}
/**
 * Multi-Protocol Client
 *
 * Versucht verschiedene Protokolle in Fallback-Reihenfolge
 */
export declare class MultiProtocolClient {
    private adapter;
    private protocols;
    private currentProtocolIndex;
    constructor(protocols: Array<{
        protocol: 'websocket' | 'sse' | 'polling';
        url: string;
        options?: any;
    }>);
    connect(): Promise<void>;
    disconnect(): void;
    send(message: any): void;
    onMessage(callback: (message: any) => void): void;
    isConnected(): boolean;
    getCurrentProtocol(): string | null;
}
/**
 * Beispiel-Verwendung
 */
export declare const exampleUsage = "\n// Einzelnes Protokoll\nconst wsAdapter = new WebSocketAdapter('ws://localhost:8080');\nawait wsAdapter.connect();\n\nwsAdapter.onMessage((message) => {\n  console.log('Received:', message);\n});\n\nwsAdapter.send({ type: 'CONTROL_START' });\n\n// Multi-Protocol mit Fallback\nconst client = new MultiProtocolClient([\n  { protocol: 'websocket', url: 'ws://localhost:8080' },\n  { protocol: 'sse', url: 'http://localhost:8080/events' },\n  { protocol: 'polling', url: 'http://localhost:8080/poll', options: { pollInterval: 500 } }\n]);\n\nawait client.connect(); // Versucht WebSocket, dann SSE, dann Polling\n\nclient.onMessage((message) => {\n  if (message.type === 'SNAPSHOT') {\n    updateUI(message.payload);\n  }\n});\n\nconsole.log('Connected with:', client.getCurrentProtocol());\n";
//# sourceMappingURL=StreamingAdapter.d.ts.map