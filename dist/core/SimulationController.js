"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SimulationController = exports.SyncPointType = exports.PlaybackSpeed = void 0;
const TimeUtils_1 = require("../utils/TimeUtils");
/**
 * Playback Speeds
 */
var PlaybackSpeed;
(function (PlaybackSpeed) {
    PlaybackSpeed["PAUSED"] = "PAUSED";
    PlaybackSpeed["SLOW"] = "SLOW";
    PlaybackSpeed["NORMAL"] = "NORMAL";
    PlaybackSpeed["FAST"] = "FAST";
    PlaybackSpeed["FASTEST"] = "FASTEST";
    PlaybackSpeed["UNLIMITED"] = "UNLIMITED";
    PlaybackSpeed["CUSTOM"] = "CUSTOM"; // User-defined
})(PlaybackSpeed || (exports.PlaybackSpeed = PlaybackSpeed = {}));
/**
 * Sync Point Types
 */
var SyncPointType;
(function (SyncPointType) {
    SyncPointType["TIME"] = "TIME";
    SyncPointType["EVENT_COUNT"] = "EVENT_COUNT";
    SyncPointType["ENTITY_COUNT"] = "ENTITY_COUNT";
    SyncPointType["CUSTOM"] = "CUSTOM"; // Custom condition
})(SyncPointType || (exports.SyncPointType = SyncPointType = {}));
class SimulationController {
    engine;
    isRunning = false;
    isPaused = false;
    currentSpeed = PlaybackSpeed.NORMAL;
    // Sync Configuration
    syncPoints = [];
    syncCallbacks = new Map();
    lastSyncTime = 0; // Real-time (Sekunden)
    // Speed Configuration
    speedMultiplier = 1.0;
    maxEventsPerFrame = 100;
    syncInterval = 1; // Sekunden (nicht Millisekunden!)
    // State Tracking
    snapshots = [];
    maxSnapshotHistory = 100;
    // Animation/Loop Control
    loopIntervalId = null;
    loopInterval = 16; // ~60fps (Millisekunden für setInterval)
    constructor(engine, config = {}) {
        this.engine = engine;
        this.syncInterval = config.syncInterval || 1; // Sekunden!
        this.maxSnapshotHistory = config.maxSnapshotHistory || 100;
        this.maxEventsPerFrame = config.maxEventsPerFrame || 100;
        if (config.syncPoints) {
            this.syncPoints = config.syncPoints;
        }
        else {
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
    start() {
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
    pause() {
        if (!this.isRunning || this.isPaused)
            return;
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
    resume() {
        if (!this.isRunning || !this.isPaused)
            return;
        this.isPaused = false;
        console.log('Simulation resumed');
        this.captureSnapshot('SIMULATION_RESUMED');
        this.notifyCallbacks('resume', this.getCurrentSnapshot());
        this.runLoop();
    }
    /**
     * Stoppt die Simulation
     */
    stop() {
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
    step() {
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
    setSpeed(speed) {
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
    setCustomSpeed(multiplier) {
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
    runLoop() {
        if (!this.isRunning || this.isPaused)
            return;
        // Use setInterval for cross-platform compatibility
        this.loopIntervalId = setInterval(() => {
            this.executeFrame();
        }, this.loopInterval);
    }
    /**
     * Führt einen Frame aus
     */
    executeFrame() {
        if (!this.isRunning || this.isPaused)
            return;
        const eventList = this.engine.getEventList();
        const clock = this.engine.getClock();
        let eventsProcessed = 0;
        while (eventsProcessed < this.maxEventsPerFrame && !eventList.isEmpty()) {
            const event = eventList.next();
            if (!event)
                break;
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
        const currentRealTime = TimeUtils_1.TimeUtils.now();
        if (currentRealTime - this.lastSyncTime >= this.syncInterval) {
            this.captureSnapshot('PERIODIC_SYNC');
            this.notifyCallbacks('sync', this.getCurrentSnapshot());
            this.lastSyncTime = currentRealTime;
        }
    }
    /**
     * Prüft Sync-Points
     */
    checkSyncPoints(currentTime) {
        for (const syncPoint of this.syncPoints) {
            if (syncPoint.triggered)
                continue;
            if (this.shouldTriggerSyncPoint(syncPoint, currentTime)) {
                syncPoint.triggered = true;
                const snapshot = this.captureSnapshot(syncPoint.id);
                this.notifyCallbacks('syncPoint', snapshot);
                console.log(`Sync-Point: ${syncPoint.id} at ${TimeUtils_1.TimeUtils.formatDuration(currentTime)}`);
            }
        }
    }
    /**
     * Prüft ob Sync-Point getriggert werden soll
     */
    shouldTriggerSyncPoint(syncPoint, currentTime) {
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
    captureSnapshot(reason) {
        const clock = this.engine.getClock();
        const stats = this.engine.getStatistics();
        const snapshot = {
            timestamp: clock.getTime(),
            realTimestamp: TimeUtils_1.TimeUtils.now(),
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
    captureEntityStates() {
        // Simplified - would collect from engine
        return [];
    }
    captureStageStates() {
        // Simplified - would collect from engine
        return [];
    }
    captureResourceStates() {
        // Simplified - would collect from engine
        return [];
    }
    captureQueueStates() {
        // Simplified - would collect from engine
        return [];
    }
    /**
     * Callbacks
     */
    onSync(eventType, callback) {
        if (!this.syncCallbacks.has(eventType)) {
            this.syncCallbacks.set(eventType, []);
        }
        this.syncCallbacks.get(eventType).push(callback);
    }
    offSync(eventType, callback) {
        const callbacks = this.syncCallbacks.get(eventType);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index !== -1)
                callbacks.splice(index, 1);
        }
    }
    notifyCallbacks(eventType, snapshot) {
        const callbacks = this.syncCallbacks.get(eventType);
        if (callbacks) {
            for (const callback of callbacks) {
                try {
                    callback(snapshot, eventType);
                }
                catch (error) {
                    console.error(`Error in callback for ${eventType}:`, error);
                }
            }
        }
    }
    /**
     * Sync-Points
     */
    addSyncPoint(syncPoint) {
        this.syncPoints.push(syncPoint);
    }
    setupDefaultSyncPoints() {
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
    getCurrentSnapshot() {
        if (this.snapshots.length === 0) {
            return this.captureSnapshot('CURRENT');
        }
        return this.snapshots[this.snapshots.length - 1];
    }
    getSnapshotHistory() {
        return this.snapshots;
    }
    getStatistics() {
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
exports.SimulationController = SimulationController;
//# sourceMappingURL=SimulationController.js.map