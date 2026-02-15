"use strict";
/**
 * Stage - Basis-Klasse für alle Verarbeitungseinheiten
 *
 * Stages sind die zentralen Komponenten im Process Flow.
 * Sie können Atomic (führen Arbeit aus) oder Composite (delegieren) sein.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stage = void 0;
class Stage {
    id;
    name;
    type;
    isComposite;
    childStages;
    inputQueue;
    outputQueue;
    requiredResources;
    capacity;
    queueDiscipline;
    internalFlows;
    interruptTriggers;
    reprioritizationTriggers;
    parentStage;
    suspendedQueue;
    processingTime;
    setupTime;
    wipLimit;
    batchSize;
    failureRate;
    reworkProbability;
    valueAdded;
    preemptionPolicy;
    reprioritizationPolicy;
    description;
    processingEntities = [];
    preemptedEntities = [];
    blocked = false;
    metrics;
    // Interne Tracking-Variablen für Metriken
    totalProcessingTime = 0;
    totalQueueTime = 0;
    busyTime = 0;
    lastStateChangeTime = 0;
    constructor(id, name, type, isComposite, childStages, inputQueue, outputQueue, requiredResources, capacity, queueDiscipline, internalFlows, interruptTriggers, reprioritizationTriggers, parentStage, suspendedQueue, processingTime, setupTime, wipLimit, batchSize, failureRate, reworkProbability, valueAdded, preemptionPolicy, reprioritizationPolicy, description) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.isComposite = isComposite;
        this.childStages = childStages;
        this.inputQueue = inputQueue;
        this.outputQueue = outputQueue;
        this.requiredResources = requiredResources;
        this.capacity = capacity;
        this.queueDiscipline = queueDiscipline;
        this.internalFlows = internalFlows;
        this.interruptTriggers = interruptTriggers;
        this.reprioritizationTriggers = reprioritizationTriggers;
        this.parentStage = parentStage;
        this.suspendedQueue = suspendedQueue;
        this.processingTime = processingTime;
        this.setupTime = setupTime;
        this.wipLimit = wipLimit;
        this.batchSize = batchSize;
        this.failureRate = failureRate;
        this.reworkProbability = reworkProbability;
        this.valueAdded = valueAdded;
        this.preemptionPolicy = preemptionPolicy;
        this.reprioritizationPolicy = reprioritizationPolicy;
        this.description = description;
        this.metrics = this.initializeMetrics();
        this.lastStateChangeTime = 0;
    }
    /**
     * Gibt das aktuelle WIP-Level zurück
     */
    getCurrentWIP() {
        return this.inputQueue.getLength() + this.processingEntities.length;
    }
    /**
     * Prüft ob Stage an Kapazitätsgrenze ist
     */
    isAtCapacity() {
        return this.processingEntities.length >= this.capacity;
    }
    /**
     * Prüft ob WIP-Limit erreicht ist
     */
    isWipLimitReached() {
        if (!this.wipLimit) {
            return false;
        }
        return this.getCurrentWIP() >= this.wipLimit;
    }
    /**
     * Blockiert die Stage
     */
    block(timestamp) {
        if (!this.blocked) {
            this.blocked = true;
            this.updateStateChange(timestamp);
        }
    }
    /**
     * Hebt Blockierung auf
     */
    unblock(timestamp) {
        if (this.blocked) {
            this.blocked = false;
            this.updateStateChange(timestamp);
        }
    }
    /**
     * Findet eine Processing Entity anhand der Entity-ID
     */
    findProcessingEntity(entityId) {
        return this.processingEntities.find(pe => pe.entity.id === entityId) || null;
    }
    /**
     * Entfernt eine Processing Entity
     */
    removeProcessingEntity(entityId) {
        const index = this.processingEntities.findIndex(pe => pe.entity.id === entityId);
        if (index === -1) {
            return null;
        }
        const pe = this.processingEntities[index];
        this.processingEntities.splice(index, 1);
        return pe;
    }
    /**
     * Aktualisiert Metriken bei Zustandsänderung
     */
    updateStateChange(timestamp) {
        // Track busy time für die Periode seit letzter State change
        // Wichtig: >= 0 damit wir auch von t=0 tracken können
        if (timestamp > this.lastStateChangeTime) {
            const duration = timestamp - this.lastStateChangeTime;
            if (this.processingEntities.length > 0) {
                this.busyTime += duration;
            }
        }
        this.lastStateChangeTime = timestamp;
    }
    /**
     * Berechnet Auslastung
     * Utilization = busyTime / totalElapsedTime
     * Assumes simulation starts at t=0
     */
    calculateUtilization(currentTime) {
        if (currentTime === 0) {
            return 0;
        }
        return this.busyTime / currentTime;
    }
    /**
     * Aktualisiert Metriken nach Verarbeitung
     */
    updateMetrics(processingEntity, timestamp) {
        const processingTime = timestamp - processingEntity.startTime;
        this.totalProcessingTime += processingTime;
        this.metrics.entitiesProcessed++;
        if (this.metrics.entitiesProcessed > 0) {
            this.metrics.averageProcessingTime = this.totalProcessingTime / this.metrics.entitiesProcessed;
        }
        this.metrics.wipLevel = this.getCurrentWIP();
        this.updateStateChange(timestamp);
    }
    /**
     * Initialisiert Metriken
     */
    initializeMetrics() {
        return {
            throughput: 0,
            averageQueueTime: 0,
            averageProcessingTime: 0,
            utilization: 0,
            wipLevel: 0,
            blockingFrequency: 0,
            bottleneckIndicator: false,
            reprioritizationCount: 0,
            averageReprioritizationTime: 0,
            reprioritizationBlockingTime: 0,
            priorityChangeFrequency: 0,
            preemptionCount: 0,
            totalContextSwitchTime: 0,
            productivityLoss: 0,
            entitiesProcessed: 0,
            reworkCount: 0,
            averageSetupTime: 0
        };
    }
    /**
     * Finalisiert Metriken am Ende der Simulation
     */
    finalizeMetrics(currentTime, simulationDuration) {
        // Update state change um letzte Periode zu erfassen
        this.updateStateChange(currentTime);
        // Utilization
        this.metrics.utilization = this.calculateUtilization(currentTime);
        // Throughput (Entities pro Stunde)
        if (simulationDuration > 0) {
            this.metrics.throughput = (this.metrics.entitiesProcessed / simulationDuration) * 3600000;
        }
        // Bottleneck-Indikator (Utilization > 90%)
        this.metrics.bottleneckIndicator = this.metrics.utilization > 0.9;
        // Productivity Loss durch Preemption
        if (this.totalProcessingTime > 0) {
            this.metrics.productivityLoss = (this.metrics.totalContextSwitchTime / this.totalProcessingTime) * 100;
        }
    }
    /**
     * Gibt eine String-Repräsentation zurück
     */
    toString() {
        return `${this.type}Stage[id=${this.id}, name=${this.name}, wip=${this.getCurrentWIP()}/${this.wipLimit || '∞'}]`;
    }
}
exports.Stage = Stage;
//# sourceMappingURL=Stage.js.map