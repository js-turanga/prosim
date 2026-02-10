"use strict";
/**
 * Event-Klassen für Discrete Event Simulation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomEvent = exports.MetricsCollectionEvent = exports.ResourceAvailableEvent = exports.ReprioritizationEvent = exports.ResumptionEvent = exports.PreemptionEvent = exports.ProcessingEndEvent = exports.ProcessingStartEvent = exports.ArrivalEvent = exports.Event = void 0;
/**
 * Basis Event-Klasse
 */
class Event {
    timestamp;
    priority;
    constructor(timestamp, priority = 0) {
        this.timestamp = timestamp;
        this.priority = priority;
    }
}
exports.Event = Event;
/**
 * Arrival Event - Entity kommt im System an
 */
class ArrivalEvent extends Event {
    entity;
    processId;
    constructor(timestamp, entity, processId) {
        super(timestamp, 0); // Niedrigste Priorität
        this.entity = entity;
        this.processId = processId;
    }
    execute(engine) {
        engine.handleArrival(this.entity, this.processId);
    }
    toString() {
        return `ArrivalEvent[t=${this.timestamp}, entity=${this.entity.id}, process=${this.processId}]`;
    }
}
exports.ArrivalEvent = ArrivalEvent;
/**
 * Processing Start Event - Entity beginnt Verarbeitung
 */
class ProcessingStartEvent extends Event {
    entity;
    stageId;
    constructor(timestamp, entity, stageId) {
        super(timestamp, 1);
        this.entity = entity;
        this.stageId = stageId;
    }
    execute(engine) {
        engine.handleProcessingStart(this.entity, this.stageId);
    }
    toString() {
        return `ProcessingStartEvent[t=${this.timestamp}, entity=${this.entity.id}, stage=${this.stageId}]`;
    }
}
exports.ProcessingStartEvent = ProcessingStartEvent;
/**
 * Processing End Event - Entity beendet Verarbeitung
 */
class ProcessingEndEvent extends Event {
    processingEntity;
    stageId;
    constructor(timestamp, processingEntity, stageId) {
        super(timestamp, 2);
        this.processingEntity = processingEntity;
        this.stageId = stageId;
    }
    execute(engine) {
        engine.handleProcessingEnd(this.processingEntity, this.stageId);
    }
    toString() {
        return `ProcessingEndEvent[t=${this.timestamp}, entity=${this.processingEntity.entity.id}, stage=${this.stageId}]`;
    }
}
exports.ProcessingEndEvent = ProcessingEndEvent;
/**
 * Preemption Event - Entity wird unterbrochen
 */
class PreemptionEvent extends Event {
    preemptedEntity;
    preemptingEntity;
    stageId;
    constructor(timestamp, preemptedEntity, preemptingEntity, stageId) {
        super(timestamp, 3); // Höhere Priorität
        this.preemptedEntity = preemptedEntity;
        this.preemptingEntity = preemptingEntity;
        this.stageId = stageId;
    }
    execute(engine) {
        engine.handlePreemption(this.preemptedEntity, this.preemptingEntity, this.stageId);
    }
    toString() {
        return `PreemptionEvent[t=${this.timestamp}, preempted=${this.preemptedEntity.entity.id}, preempting=${this.preemptingEntity.id}, stage=${this.stageId}]`;
    }
}
exports.PreemptionEvent = PreemptionEvent;
/**
 * Resumption Event - Entity nimmt Verarbeitung wieder auf
 */
class ResumptionEvent extends Event {
    entity;
    stageId;
    constructor(timestamp, entity, stageId) {
        super(timestamp, 1);
        this.entity = entity;
        this.stageId = stageId;
    }
    execute(engine) {
        engine.handleResumption(this.entity, this.stageId);
    }
    toString() {
        return `ResumptionEvent[t=${this.timestamp}, entity=${this.entity.id}, stage=${this.stageId}]`;
    }
}
exports.ResumptionEvent = ResumptionEvent;
/**
 * Reprioritization Event - Queue wird repriorisiert
 */
class ReprioritizationEvent extends Event {
    stageId;
    queueId;
    constructor(timestamp, stageId, queueId) {
        super(timestamp, 4); // Hohe Priorität
        this.stageId = stageId;
        this.queueId = queueId;
    }
    execute(engine) {
        engine.handleReprioritization(this.stageId, this.queueId);
    }
    toString() {
        return `ReprioritizationEvent[t=${this.timestamp}, stage=${this.stageId}, queue=${this.queueId}]`;
    }
}
exports.ReprioritizationEvent = ReprioritizationEvent;
/**
 * Resource Available Event - Ressource wird verfügbar
 */
class ResourceAvailableEvent extends Event {
    resourceId;
    constructor(timestamp, resourceId) {
        super(timestamp, 1);
        this.resourceId = resourceId;
    }
    execute(engine) {
        engine.handleResourceAvailable(this.resourceId);
    }
    toString() {
        return `ResourceAvailableEvent[t=${this.timestamp}, resource=${this.resourceId}]`;
    }
}
exports.ResourceAvailableEvent = ResourceAvailableEvent;
/**
 * Metrics Collection Event - Periodische Metriken-Sammlung
 */
class MetricsCollectionEvent extends Event {
    constructor(timestamp) {
        super(timestamp, 10); // Niedrigste Priorität
    }
    execute(engine) {
        engine.collectMetrics();
    }
    toString() {
        return `MetricsCollectionEvent[t=${this.timestamp}]`;
    }
}
exports.MetricsCollectionEvent = MetricsCollectionEvent;
/**
 * Custom Event - Benutzerdefiniertes Event
 */
class CustomEvent extends Event {
    eventType;
    data;
    handler;
    constructor(timestamp, priority, eventType, data, handler) {
        super(timestamp, priority);
        this.eventType = eventType;
        this.data = data;
        this.handler = handler;
    }
    execute(engine) {
        this.handler(engine, this.data);
    }
    toString() {
        return `CustomEvent[t=${this.timestamp}, type=${this.eventType}]`;
    }
}
exports.CustomEvent = CustomEvent;
//# sourceMappingURL=Event.js.map