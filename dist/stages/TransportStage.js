"use strict";
/**
 * Transport Stage - Spezialisierte Stage für Transport/Bewegung
 *
 * Eine Transport Stage repräsentiert die Bewegung von Entities zwischen Locations.
 * Typisch für Manufacturing, Logistics, oder räumliche Simulationen.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransportMode = exports.TransportStage = void 0;
const Stage_1 = require("./Stage");
const stage_types_1 = require("../types/stage.types");
const entity_types_1 = require("../types/entity.types");
class TransportStage extends Stage_1.Stage {
    transportTimeDistribution;
    loadingTimeDistribution;
    unloadingTimeDistribution;
    distance;
    speed;
    transportMode;
    constructor(config, transportTimeDistribution, loadingTimeDistribution, unloadingTimeDistribution) {
        super(config.id, config.name, stage_types_1.StageType.TRANSPORT, false, // isComposite
        [], // childStages
        config.inputQueue, config.outputQueue, config.requiredResources || [], config.capacity || 1, // Anzahl paralleler Transporte
        config.queueDiscipline, [], // internalFlows
        config.interruptTriggers || [], config.reprioritizationTriggers || [], config.parentStage, config.suspendedQueue, undefined, // processingTime (wird durch transport ersetzt)
        undefined, // setupTime
        config.wipLimit, config.batchSize, undefined, // failureRate
        undefined, // reworkProbability
        false, // valueAdded (Transport ist non-value-added)
        config.preemptionPolicy, config.reprioritizationPolicy, config.description);
        this.transportTimeDistribution = transportTimeDistribution;
        this.loadingTimeDistribution = loadingTimeDistribution;
        this.unloadingTimeDistribution = unloadingTimeDistribution;
        this.distance = config.distance || 0;
        this.speed = config.speed || 1;
        this.transportMode = config.transportMode || TransportMode.DIRECT;
    }
    canStartProcessing() {
        if (this.isAtCapacity()) {
            return false;
        }
        if (this.inputQueue.isEmpty()) {
            return false;
        }
        if (this.outputQueue.isFull()) {
            return false;
        }
        if (this.blocked) {
            return false;
        }
        return true;
    }
    startProcessing(entity, timestamp, allocatedResources) {
        // Loading-Zeit samplen
        const loadingTime = this.loadingTimeDistribution?.sample() || 0;
        // Transport-Zeit samplen oder berechnen
        const baseTransportTime = this.calculateTransportTime(entity);
        // Unloading-Zeit samplen
        const unloadingTime = this.unloadingTimeDistribution?.sample() || 0;
        // Gesamt-Zeit
        const totalTime = loadingTime + baseTransportTime + unloadingTime;
        // Processing Entity erstellen
        const processingEntity = {
            entity,
            startTime: timestamp,
            expectedEndTime: timestamp + totalTime,
            elapsedTime: 0,
            remainingTime: totalTime,
            allocatedResourceIds: allocatedResources
        };
        // Zu Processing-Liste hinzufügen
        this.processingEntities.push(processingEntity);
        // Transport-Attribute setzen
        entity.setAttribute('transportStartTime', timestamp);
        entity.setAttribute('transportDistance', this.distance);
        entity.setAttribute('transportMode', this.transportMode);
        // Entity aktualisieren
        entity.currentStage = this.id;
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.PROCESSING_STARTED,
            stageId: this.id,
            details: {
                loadingTime,
                transportTime: baseTransportTime,
                unloadingTime,
                totalTime,
                distance: this.distance,
                mode: this.transportMode
            }
        });
        // State-Change tracken
        this.updateStateChange(timestamp);
        return processingEntity;
    }
    completeProcessing(processingEntity, timestamp) {
        // Aus Processing-Liste entfernen
        const index = this.processingEntities.indexOf(processingEntity);
        if (index === -1) {
            throw new Error(`Processing entity ${processingEntity.entity.id} not found in transport stage ${this.id}`);
        }
        this.processingEntities.splice(index, 1);
        const entity = processingEntity.entity;
        // Transport abgeschlossen
        const startTime = entity.getAttribute('transportStartTime');
        const actualTransportTime = timestamp - startTime;
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.PROCESSING_COMPLETED,
            stageId: this.id,
            details: {
                actualTransportTime,
                distance: this.distance,
                avgSpeed: this.distance / (actualTransportTime / 1000) // m/s
            }
        });
        // In Output Queue legen
        this.outputQueue.enqueue(entity, timestamp);
        // Metriken aktualisieren
        this.updateMetrics(processingEntity, timestamp);
    }
    /**
     * Berechnet Transport-Zeit basierend auf Distanz und Geschwindigkeit
     */
    calculateTransportTime(entity) {
        // Wenn Distribution vorhanden, samplen
        if (this.transportTimeDistribution) {
            return this.transportTimeDistribution.sample();
        }
        // Sonst basierend auf Distanz/Geschwindigkeit berechnen
        if (this.distance > 0 && this.speed > 0) {
            return (this.distance / this.speed) * 1000; // Konvertiere zu Millisekunden
        }
        // Fallback
        return 0;
    }
    /**
     * Aktualisiert Distanz (dynamisch)
     */
    setDistance(distance) {
        if (distance < 0) {
            throw new Error('Distance cannot be negative');
        }
        this.distance = distance;
    }
    /**
     * Aktualisiert Geschwindigkeit (dynamisch)
     */
    setSpeed(speed) {
        if (speed <= 0) {
            throw new Error('Speed must be positive');
        }
        this.speed = speed;
    }
    /**
     * Berechnet geschätzte Ankunftszeit für Entity
     */
    estimateArrivalTime(entity, currentTime) {
        const transportTime = this.calculateTransportTime(entity);
        const loadingTime = this.loadingTimeDistribution?.sample() || 0;
        const unloadingTime = this.unloadingTimeDistribution?.sample() || 0;
        return currentTime + loadingTime + transportTime + unloadingTime;
    }
    /**
     * Gibt Transport-Statistiken zurück
     */
    getTransportStatistics() {
        return {
            totalTransports: this.metrics.entitiesProcessed,
            totalDistance: this.metrics.entitiesProcessed * this.distance,
            avgTransportTime: this.metrics.averageProcessingTime,
            avgSpeed: this.distance / (this.metrics.averageProcessingTime / 1000),
            currentlyInTransit: this.processingEntities.length,
            mode: this.transportMode
        };
    }
    /**
     * Gibt Statistiken zurück
     */
    getStatistics() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            distance: this.distance,
            speed: this.speed,
            mode: this.transportMode,
            currentWIP: this.getCurrentWIP(),
            inTransit: this.processingEntities.length,
            entitiesTransported: this.metrics.entitiesProcessed,
            avgTransportTime: this.metrics.averageProcessingTime,
            blocked: this.blocked
        };
    }
}
exports.TransportStage = TransportStage;
/**
 * Transport Mode
 */
var TransportMode;
(function (TransportMode) {
    TransportMode["DIRECT"] = "DIRECT";
    TransportMode["CONVEYOR"] = "CONVEYOR";
    TransportMode["FORKLIFT"] = "FORKLIFT";
    TransportMode["AGV"] = "AGV";
    TransportMode["DRONE"] = "DRONE";
    TransportMode["TRUCK"] = "TRUCK";
    TransportMode["TRAIN"] = "TRAIN";
    TransportMode["SHIP"] = "SHIP";
    TransportMode["AIRPLANE"] = "AIRPLANE";
    TransportMode["PIPELINE"] = "PIPELINE";
    TransportMode["MANUAL"] = "MANUAL"; // Manueller Transport
})(TransportMode || (exports.TransportMode = TransportMode = {}));
//# sourceMappingURL=TransportStage.js.map