"use strict";
/**
 * Simulation Engine v2.0
 *
 * Haupt-Engine für Discrete Event Simulation.
 * Führt den Event-Loop aus und koordiniert alle Komponenten.
 *
 * WICHTIG: Alle Zeitwerte sind in SEKUNDEN (nicht Millisekunden)
 *
 * Version 2.0 Changes:
 * - Zeiteinheit: Sekunden (statt Millisekunden)
 * - Verbesserte Event-Behandlung
 * - Integration mit SimulationController
 * - Bessere Metrics-Collection
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SimulationEngine = exports.EventType = void 0;
const EventList_1 = require("./EventList");
const Clock_1 = require("./Clock");
const MetricsCollector_1 = require("../metrics/MetricsCollector");
const RandomNumberGenerator_1 = require("../utils/RandomNumberGenerator");
const TimeUtils_1 = require("../utils/TimeUtils");
const entity_types_1 = require("../types/entity.types");
/**
 * Event Types
 */
var EventType;
(function (EventType) {
    EventType["ARRIVAL"] = "ARRIVAL";
    EventType["PROCESSING_START"] = "PROCESSING_START";
    EventType["PROCESSING_END"] = "PROCESSING_END";
    EventType["RESOURCE_ALLOCATED"] = "RESOURCE_ALLOCATED";
    EventType["RESOURCE_RELEASED"] = "RESOURCE_RELEASED";
    EventType["PREEMPTION"] = "PREEMPTION";
    EventType["REPRIORITIZATION"] = "REPRIORITIZATION";
    EventType["METRICS_COLLECTION"] = "METRICS_COLLECTION";
})(EventType || (exports.EventType = EventType = {}));
class SimulationEngine {
    // Core Components
    clock;
    eventList;
    rng;
    // Model Components
    model;
    config;
    stages;
    resourceManager;
    flowManager;
    // Entity Management
    entityFactories;
    arrivalDistributions;
    activeEntities = new Map();
    // Metrics
    metricsCollector;
    // State
    isRunning = false;
    isPaused = false;
    totalEventsProcessed = 0;
    lastMetricsTime = 0;
    constructor(model, config, stages, resourceManager, flowManager, entityFactories, arrivalDistributions) {
        this.model = model;
        this.config = config;
        this.stages = stages;
        this.resourceManager = resourceManager;
        this.flowManager = flowManager;
        this.entityFactories = entityFactories;
        this.arrivalDistributions = arrivalDistributions;
        // Initialize Core (Zeitwerte in Sekunden!)
        this.rng = new RandomNumberGenerator_1.RandomNumberGenerator(config.seed || 42);
        this.clock = new Clock_1.Clock(0, config.runDuration, config.warmupPeriod);
        this.eventList = new EventList_1.EventList();
        this.metricsCollector = new MetricsCollector_1.MetricsCollector();
        console.log('=== SimulationEngine v2.0 Initialized ===');
        console.log(`Run Duration: ${TimeUtils_1.TimeUtils.formatDuration(config.runDuration)}`);
        console.log(`Warmup Period: ${TimeUtils_1.TimeUtils.formatDuration(config.warmupPeriod || 0)}`);
        console.log(`Seed: ${config.seed}`);
        console.log(`Processes: ${model.processes.length}`);
        console.log(`Stages: ${stages.size}`);
    }
    /**
     * Initialisiert die Simulation
     */
    initialize() {
        console.log('\n=== Initializing Simulation ===');
        // Reset State
        this.activeEntities.clear();
        this.totalEventsProcessed = 0;
        this.lastMetricsTime = 0;
        // Schedule Initial Arrivals für alle Processes
        for (const process of this.model.processes) {
            this.scheduleArrival(process.id, 0);
        }
        // Metrics Collection starten
        this.metricsCollector.start(0);
        // Schedule periodische Metrics-Collection
        const interval = this.config.metricsCollectionInterval || 60; // Default: 60 Sekunden
        this.scheduleMetricsCollection(interval);
        console.log(`Scheduled ${this.eventList.size()} initial events`);
        console.log('Initialization complete\n');
    }
    /**
     * Führt die Simulation aus
     */
    run() {
        if (this.isRunning) {
            throw new Error('Simulation is already running');
        }
        this.isRunning = true;
        console.log('=== Starting Simulation ===\n');
        const startWallClock = Date.now();
        let lastProgressLog = 0;
        // Main Event Loop
        while (!this.eventList.isEmpty() && !this.clock.isFinished() && this.isRunning) {
            if (this.isPaused) {
                continue;
            }
            // Get next event
            const event = this.eventList.next();
            if (!event)
                break;
            // Advance clock
            this.clock.setTime(event.timestamp);
            // Execute event (cast to SimulationEvent as we know it has the required properties)
            this.executeEvent(event);
            this.totalEventsProcessed++;
            // Progress logging (alle 5% oder 1000 Events)
            const progress = this.clock.getProgress();
            if (progress - lastProgressLog >= 0.05 || this.totalEventsProcessed % 1000 === 0) {
                console.log(`Progress: ${(progress * 100).toFixed(1)}% | Events: ${this.totalEventsProcessed} | Time: ${TimeUtils_1.TimeUtils.formatDuration(this.clock.getTime())}`);
                lastProgressLog = progress;
            }
        }
        const endWallClock = Date.now();
        const wallClockTime = (endWallClock - startWallClock) / 1000; // Sekunden
        this.isRunning = false;
        console.log('\n=== Simulation Completed ===');
        console.log(`Total Events: ${this.totalEventsProcessed}`);
        console.log(`Final Simulation Time: ${TimeUtils_1.TimeUtils.formatDuration(this.clock.getTime())}`);
        console.log(`Wall-Clock Time: ${wallClockTime.toFixed(2)}s`);
        console.log(`Events/Second: ${(this.totalEventsProcessed / wallClockTime).toFixed(0)}`);
        console.log(`Completed Entities: ${this.metricsCollector.getCompletedEntities().length}`);
        console.log(`Active Entities: ${this.activeEntities.size}`);
        // Finalize and return results
        return this.finalizeResults();
    }
    /**
     * Führt ein Event aus
     */
    executeEvent(event) {
        // Custom execute function (falls vorhanden)
        if (event.execute) {
            event.execute(this);
            return;
        }
        // Standard event handling
        switch (event.type) {
            case EventType.ARRIVAL:
                this.handleArrival(event);
                break;
            case EventType.PROCESSING_END:
                this.handleProcessingEnd(event);
                break;
            case EventType.METRICS_COLLECTION:
                this.handleMetricsCollection(event);
                break;
            default:
                console.warn(`Unknown event type: ${event.type}`);
        }
    }
    /**
     * Behandelt Arrival-Event
     */
    handleArrival(event) {
        const processId = event.data.processId;
        const process = this.model.processes.find(p => p.id === processId);
        if (!process) {
            console.error(`Process ${processId} not found`);
            return;
        }
        // Create Entity
        const factory = this.entityFactories.get(processId);
        if (!factory) {
            console.error(`EntityFactory for process ${processId} not found`);
            return;
        }
        const entity = factory.create(event.timestamp);
        this.activeEntities.set(entity.id, entity);
        // Get Entry Stage
        const entryStage = this.stages.get(process.entryStage);
        if (!entryStage) {
            console.error(`Entry stage ${process.entryStage} not found`);
            return;
        }
        // Enqueue
        const enqueued = entryStage.inputQueue.enqueue(entity, event.timestamp);
        if (enqueued) {
            entity.currentStage = entryStage.id;
            this.tryStartProcessing(entryStage, event.timestamp);
        }
        else {
            console.warn(`Entity ${entity.id} rejected by ${entryStage.id} (queue full)`);
            this.activeEntities.delete(entity.id);
        }
        // Schedule next arrival
        this.scheduleArrival(processId, event.timestamp);
    }
    /**
     * Versucht Processing zu starten
     */
    tryStartProcessing(stage, timestamp) {
        while (stage.canStartProcessing()) {
            const entity = stage.inputQueue.dequeue(timestamp);
            if (!entity)
                break;
            // Allocate Resources
            const resources = this.resourceManager.allocateResources(stage.requiredResources, entity.id, stage.id, timestamp, 0);
            if (!resources) {
                // Requeue and wait
                stage.inputQueue.enqueue(entity, timestamp);
                break;
            }
            const resourceIds = resources.map(r => r.id);
            // Start Processing
            const processingEntity = stage.startProcessing(entity, timestamp, resourceIds);
            // Schedule Processing End
            this.eventList.add({
                timestamp: processingEntity.expectedEndTime,
                type: EventType.PROCESSING_END,
                priority: 1,
                entityId: entity.id,
                stageId: stage.id,
                data: { processingEntity }
            });
        }
    }
    /**
     * Behandelt Processing-End-Event
     */
    handleProcessingEnd(event) {
        const stage = this.stages.get(event.stageId);
        if (!stage) {
            console.error(`Stage ${event.stageId} not found`);
            return;
        }
        const processingEntity = event.data.processingEntity;
        const entity = processingEntity.entity;
        // Complete Processing
        stage.completeProcessing(processingEntity, event.timestamp);
        // Release Resources
        this.resourceManager.releaseAllForEntity(entity.id, event.timestamp);
        // Find Next Flow
        const nextFlow = this.flowManager.findNextFlow(entity, stage.id);
        if (nextFlow) {
            // Route to next stage
            const nextStage = this.stages.get(nextFlow.toStage);
            if (!nextStage) {
                console.error(`Next stage ${nextFlow.toStage} not found`);
                return;
            }
            const enqueued = nextStage.inputQueue.enqueue(entity, event.timestamp);
            if (enqueued) {
                entity.currentStage = nextStage.id;
                this.tryStartProcessing(nextStage, event.timestamp);
            }
            else {
                console.warn(`Entity ${entity.id} blocked at ${nextStage.id}`);
            }
        }
        else {
            // Completed
            this.completeEntity(entity, event.timestamp);
        }
        // Try next entity
        this.tryStartProcessing(stage, event.timestamp);
    }
    /**
     * Behandelt Metrics-Collection-Event
     */
    handleMetricsCollection(event) {
        this.metricsCollector.collect(event.timestamp, this.stages, this.resourceManager);
        this.lastMetricsTime = event.timestamp;
        // Schedule next collection
        const interval = this.config.metricsCollectionInterval || 60;
        this.scheduleMetricsCollection(event.timestamp + interval);
    }
    /**
     * Markiert Entity als completed
     */
    completeEntity(entity, timestamp) {
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.COMPLETED,
            details: { finalTime: timestamp }
        });
        this.activeEntities.delete(entity.id);
        this.metricsCollector.addCompletedEntity(entity);
    }
    /**
     * Scheduled nächste Arrival
     */
    scheduleArrival(processId, currentTime) {
        const process = this.model.processes.find(p => p.id === processId);
        if (!process || !process.arrivalConfig)
            return;
        // Check max arrivals
        const arrivedCount = this.metricsCollector.getCompletedEntities()
            .filter(e => e.type === process.entityType).length +
            Array.from(this.activeEntities.values())
                .filter(e => e.type === process.entityType).length;
        if (process.arrivalConfig.maxArrivals &&
            arrivedCount >= process.arrivalConfig.maxArrivals) {
            return;
        }
        // Sample inter-arrival time (in Sekunden)
        const distribution = this.arrivalDistributions.get(processId);
        if (!distribution)
            return;
        const interArrivalTime = distribution.sample();
        const nextArrivalTime = currentTime + interArrivalTime;
        // Don't schedule beyond end
        if (nextArrivalTime > this.config.runDuration) {
            return;
        }
        this.eventList.add({
            timestamp: nextArrivalTime,
            type: EventType.ARRIVAL,
            priority: 0,
            data: { processId }
        });
    }
    /**
     * Scheduled Metrics-Collection
     */
    scheduleMetricsCollection(timestamp) {
        if (timestamp > this.config.runDuration) {
            return;
        }
        this.eventList.add({
            timestamp,
            type: EventType.METRICS_COLLECTION,
            priority: 2,
            data: {}
        });
    }
    /**
     * Finalisiert Ergebnisse
     */
    finalizeResults() {
        const finalTime = this.clock.getTime();
        const warmupEndTime = this.config.warmupPeriod || 0;
        // Final metrics collection
        this.metricsCollector.collect(finalTime, this.stages, this.resourceManager);
        // Finalize
        const systemMetrics = this.metricsCollector.finalize(finalTime, this.stages, this.resourceManager, warmupEndTime);
        // Collect component metrics
        const stageMetrics = new Map();
        for (const [id, stage] of this.stages) {
            stageMetrics.set(id, stage.metrics);
        }
        const queueMetrics = new Map();
        for (const [id, stage] of this.stages) {
            queueMetrics.set(`${id}-input`, stage.inputQueue.metrics);
            queueMetrics.set(`${id}-output`, stage.outputQueue.metrics);
        }
        const resourceMetrics = new Map();
        for (const resource of this.resourceManager.getAllResources()) {
            resourceMetrics.set(resource.id, resource.metrics);
        }
        return {
            systemMetrics,
            stageMetrics,
            queueMetrics,
            resourceMetrics,
            entities: this.metricsCollector.getCompletedEntities(), // Required property
            completedEntities: this.metricsCollector.getCompletedEntities(),
            // samples: this.metricsCollector.getSamples(), // BasicMetricsSample[] - omitted, use separate metric
            simulationDuration: finalTime,
            warmupDuration: warmupEndTime,
            totalEvents: this.totalEventsProcessed,
            seed: this.config.seed || this.config.randomSeed
        };
    }
    // Accessor Methods
    getClock() { return this.clock; }
    getEventList() { return this.eventList; }
    isSimulationRunning() { return this.isRunning; }
    pause() { this.isPaused = true; }
    resume() { this.isPaused = false; }
    stop() { this.isRunning = false; }
    getStatistics() {
        return {
            currentTime: this.clock.getTime(),
            progress: this.clock.getProgress(),
            eventsProcessed: this.totalEventsProcessed,
            eventsRemaining: this.eventList.size(),
            activeEntities: this.activeEntities.size,
            completedEntities: this.metricsCollector.getCompletedEntities().length
        };
    }
}
exports.SimulationEngine = SimulationEngine;
//# sourceMappingURL=SimulationEngine.js.map