"use strict";
/**
 * Streaming Adapter
 *
 * Abstrahiert verschiedene Streaming-Protokolle für Frontend-Kommunikation.
 * Unterstützt: WebSocket, Server-Sent Events (SSE), HTTP Polling
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.exampleUsage = exports.MultiProtocolClient = exports.StreamingAdapterFactory = exports.HTTPPollingAdapter = exports.SSEAdapter = exports.WebSocketAdapter = exports.StreamingAdapter = void 0;
const SnapshotSerializer_1 = require("../core/SnapshotSerializer");
class StreamingAdapter {
    serializer;
    isConnected = false;
    constructor() {
        this.serializer = new SnapshotSerializer_1.SnapshotSerializer();
    }
    isActive() {
        return this.isConnected;
    }
}
exports.StreamingAdapter = StreamingAdapter;
/**
 * WebSocket-Adapter
 */
class WebSocketAdapter extends StreamingAdapter {
    ws = null;
    url;
    messageCallback = null;
    constructor(url) {
        super();
        this.url = url;
    }
    async connect() {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(this.url);
                this.ws.onopen = () => {
                    this.isConnected = true;
                    console.log('WebSocket connected');
                    resolve();
                };
                this.ws.onclose = () => {
                    this.isConnected = false;
                    console.log('WebSocket disconnected');
                };
                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    reject(error);
                };
                this.ws.onmessage = (event) => {
                    if (this.messageCallback) {
                        try {
                            const message = JSON.parse(event.data);
                            this.messageCallback(message);
                        }
                        catch (error) {
                            console.error('Failed to parse WebSocket message:', error);
                        }
                    }
                };
            }
            catch (error) {
                reject(error);
            }
        });
    }
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
            this.isConnected = false;
        }
    }
    send(message) {
        if (this.ws && this.isConnected) {
            this.ws.send(JSON.stringify(message));
        }
        else {
            console.warn('WebSocket not connected');
        }
    }
    onMessage(callback) {
        this.messageCallback = callback;
    }
}
exports.WebSocketAdapter = WebSocketAdapter;
/**
 * Server-Sent Events (SSE) Adapter
 */
class SSEAdapter extends StreamingAdapter {
    eventSource = null;
    url;
    messageCallback = null;
    constructor(url) {
        super();
        this.url = url;
    }
    async connect() {
        return new Promise((resolve, reject) => {
            try {
                this.eventSource = new EventSource(this.url);
                this.eventSource.onopen = () => {
                    this.isConnected = true;
                    console.log('SSE connected');
                    resolve();
                };
                this.eventSource.onerror = (error) => {
                    console.error('SSE error:', error);
                    this.isConnected = false;
                    reject(error);
                };
                this.eventSource.onmessage = (event) => {
                    if (this.messageCallback) {
                        try {
                            const message = JSON.parse(event.data);
                            this.messageCallback(message);
                        }
                        catch (error) {
                            console.error('Failed to parse SSE message:', error);
                        }
                    }
                };
                // Custom event types
                this.eventSource.addEventListener('snapshot', (event) => {
                    if (this.messageCallback) {
                        try {
                            const message = JSON.parse(event.data);
                            this.messageCallback({ type: 'SNAPSHOT', payload: message });
                        }
                        catch (error) {
                            console.error('Failed to parse SSE snapshot:', error);
                        }
                    }
                });
            }
            catch (error) {
                reject(error);
            }
        });
    }
    disconnect() {
        if (this.eventSource) {
            this.eventSource.close();
            this.eventSource = null;
            this.isConnected = false;
        }
    }
    send(message) {
        // SSE ist unidirektional (Server -> Client)
        // Für Client -> Server würde HTTP POST verwendet werden
        console.warn('SSE does not support client-to-server messages');
    }
    onMessage(callback) {
        this.messageCallback = callback;
    }
}
exports.SSEAdapter = SSEAdapter;
/**
 * HTTP Polling Adapter
 */
class HTTPPollingAdapter extends StreamingAdapter {
    url;
    pollInterval;
    pollTimer = null;
    messageCallback = null;
    lastTimestamp = 0;
    constructor(url, pollInterval = 1000) {
        super();
        this.url = url;
        this.pollInterval = pollInterval;
    }
    async connect() {
        this.isConnected = true;
        this.startPolling();
        return Promise.resolve();
    }
    disconnect() {
        this.stopPolling();
        this.isConnected = false;
    }
    send(message) {
        // HTTP POST für Client -> Server
        fetch(this.url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(message)
        }).catch((error) => {
            console.error('Failed to send HTTP message:', error);
        });
    }
    onMessage(callback) {
        this.messageCallback = callback;
    }
    startPolling() {
        this.pollTimer = setInterval(() => {
            this.poll();
        }, this.pollInterval);
        // Initial poll
        this.poll();
    }
    stopPolling() {
        if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
        }
    }
    async poll() {
        try {
            const response = await fetch(`${this.url}?since=${this.lastTimestamp}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();
            if (data.messages && data.messages.length > 0) {
                for (const message of data.messages) {
                    if (this.messageCallback) {
                        this.messageCallback(message);
                    }
                    // Update timestamp
                    if (message.timestamp > this.lastTimestamp) {
                        this.lastTimestamp = message.timestamp;
                    }
                }
            }
        }
        catch (error) {
            console.error('Polling error:', error);
        }
    }
}
exports.HTTPPollingAdapter = HTTPPollingAdapter;
/**
 * Adapter Factory
 */
class StreamingAdapterFactory {
    static create(protocol, url, options) {
        switch (protocol) {
            case 'websocket':
                return new WebSocketAdapter(url);
            case 'sse':
                return new SSEAdapter(url);
            case 'polling':
                const interval = options?.pollInterval || 1000;
                return new HTTPPollingAdapter(url, interval);
            default:
                throw new Error(`Unknown protocol: ${protocol}`);
        }
    }
}
exports.StreamingAdapterFactory = StreamingAdapterFactory;
/**
 * Multi-Protocol Client
 *
 * Versucht verschiedene Protokolle in Fallback-Reihenfolge
 */
class MultiProtocolClient {
    adapter = null;
    protocols;
    currentProtocolIndex = 0;
    constructor(protocols) {
        this.protocols = protocols;
    }
    async connect() {
        for (let i = this.currentProtocolIndex; i < this.protocols.length; i++) {
            const { protocol, url, options } = this.protocols[i];
            try {
                console.log(`Attempting to connect with ${protocol}...`);
                this.adapter = StreamingAdapterFactory.create(protocol, url, options);
                await this.adapter.connect();
                this.currentProtocolIndex = i;
                console.log(`Connected successfully with ${protocol}`);
                return;
            }
            catch (error) {
                console.error(`Failed to connect with ${protocol}:`, error);
                if (this.adapter) {
                    this.adapter.disconnect();
                    this.adapter = null;
                }
            }
        }
        throw new Error('Failed to connect with any protocol');
    }
    disconnect() {
        if (this.adapter) {
            this.adapter.disconnect();
            this.adapter = null;
        }
    }
    send(message) {
        if (this.adapter) {
            this.adapter.send(message);
        }
    }
    onMessage(callback) {
        if (this.adapter) {
            this.adapter.onMessage(callback);
        }
    }
    isConnected() {
        return this.adapter?.isActive() || false;
    }
    getCurrentProtocol() {
        if (!this.adapter)
            return null;
        if (this.adapter instanceof WebSocketAdapter)
            return 'websocket';
        if (this.adapter instanceof SSEAdapter)
            return 'sse';
        if (this.adapter instanceof HTTPPollingAdapter)
            return 'polling';
        return 'unknown';
    }
}
exports.MultiProtocolClient = MultiProtocolClient;
/**
 * Beispiel-Verwendung
 */
exports.exampleUsage = `
// Einzelnes Protokoll
const wsAdapter = new WebSocketAdapter('ws://localhost:8080');
await wsAdapter.connect();

wsAdapter.onMessage((message) => {
  console.log('Received:', message);
});

wsAdapter.send({ type: 'CONTROL_START' });

// Multi-Protocol mit Fallback
const client = new MultiProtocolClient([
  { protocol: 'websocket', url: 'ws://localhost:8080' },
  { protocol: 'sse', url: 'http://localhost:8080/events' },
  { protocol: 'polling', url: 'http://localhost:8080/poll', options: { pollInterval: 500 } }
]);

await client.connect(); // Versucht WebSocket, dann SSE, dann Polling

client.onMessage((message) => {
  if (message.type === 'SNAPSHOT') {
    updateUI(message.payload);
  }
});

console.log('Connected with:', client.getCurrentProtocol());
`;
//# sourceMappingURL=StreamingAdapter.js.map