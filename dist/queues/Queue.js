"use strict";
/**
 * Queue - Basis-Klasse für alle Warteschlangen
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Queue = void 0;
class Queue {
    id;
    name;
    capacity;
    discipline;
    wipLimit;
    entities = [];
    isBeingReprioritized = false;
    lastReprioritizationTime;
    reprioritizationInProgress = false;
    metrics;
    // Interne Tracking-Variablen für Metriken
    totalWaitTime = 0;
    totalLengthSamples = 0;
    lengthSum = 0;
    constructor(id, name, capacity, discipline, wipLimit) {
        this.id = id;
        this.name = name;
        this.capacity = capacity;
        this.discipline = discipline;
        this.wipLimit = wipLimit;
        this.metrics = this.initializeMetrics();
    }
    /**
     * Prüft ob Queue voll ist
     */
    isFull() {
        if (this.capacity === Infinity) {
            return false;
        }
        return this.entities.length >= this.capacity;
    }
    /**
     * Prüft ob Queue leer ist
     */
    isEmpty() {
        return this.entities.length === 0;
    }
    /**
     * Gibt die aktuelle Länge zurück
     */
    getLength() {
        return this.entities.length;
    }
    /**
     * Entfernt eine spezifische Entity aus der Queue
     */
    remove(entityId) {
        const index = this.entities.findIndex(e => e.id === entityId);
        if (index === -1) {
            return null;
        }
        const entity = this.entities[index];
        this.entities.splice(index, 1);
        this.metrics.currentLength = this.entities.length;
        return entity;
    }
    /**
     * Prüft ob WIP-Limit erreicht ist
     */
    isWipLimitReached() {
        if (!this.wipLimit) {
            return false;
        }
        return this.entities.length >= this.wipLimit;
    }
    /**
     * Aktualisiert Metriken
     */
    updateMetrics(waitTime, timestamp) {
        this.totalWaitTime += waitTime;
        this.metrics.totalExits++;
        // Durchschnittliche Wartezeit
        if (this.metrics.totalExits > 0) {
            this.metrics.averageWaitTime = this.totalWaitTime / this.metrics.totalExits;
        }
        // Aktuelle Länge
        this.metrics.currentLength = this.entities.length;
    }
    /**
     * Samplet die Queue-Länge (für Time-Weighted Average)
     */
    sampleLength() {
        this.lengthSum += this.entities.length;
        this.totalLengthSamples++;
        if (this.totalLengthSamples > 0) {
            this.metrics.averageLength = this.lengthSum / this.totalLengthSamples;
        }
        // Max Length tracken
        this.metrics.maxLength = Math.max(this.metrics.maxLength, this.entities.length);
    }
    /**
     * Initialisiert Metriken
     */
    initializeMetrics() {
        return {
            averageWaitTime: 0,
            averageLength: 0,
            maxLength: 0,
            totalEntries: 0,
            totalExits: 0,
            reprioritizationCount: 0,
            currentLength: 0,
            wipLimitHits: 0
        };
    }
    /**
     * Setzt Metriken zurück
     */
    resetMetrics() {
        this.metrics = this.initializeMetrics();
        this.totalWaitTime = 0;
        this.totalLengthSamples = 0;
        this.lengthSum = 0;
    }
    /**
     * Gibt alle Entities in der Queue zurück (Kopie)
     */
    getEntities() {
        return [...this.entities];
    }
    /**
     * Findet eine Entity anhand ihrer ID
     */
    findEntity(entityId) {
        return this.entities.find(e => e.id === entityId) || null;
    }
    /**
     * Zählt Entities die eine Bedingung erfüllen
     */
    countWhere(predicate) {
        return this.entities.filter(predicate).length;
    }
}
exports.Queue = Queue;
//# sourceMappingURL=Queue.js.map