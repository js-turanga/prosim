"use strict";
/**
 * SJF Queue - Shortest Job First
 *
 * Entities mit der kürzesten erwarteten Processing-Zeit werden zuerst verarbeitet.
 *
 * Vorteile:
 * - Minimiert durchschnittliche Wartezeit
 * - Maximiert Throughput bei variablen Service-Zeiten
 *
 * Nachteile:
 * - Starvation von großen Jobs möglich
 * - Benötigt Schätzung der Processing-Zeit
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SJFQueue = void 0;
const Queue_1 = require("./Queue");
const stage_types_1 = require("../types/stage.types");
const entity_types_1 = require("../types/entity.types");
class SJFQueue extends Queue_1.Queue {
    processingTimeAttribute;
    constructor(id, name, capacity = Infinity, processingTimeAttribute = 'estimatedProcessingTime', wipLimit) {
        super(id, name, capacity, stage_types_1.QueueDiscipline.SJF, wipLimit);
        this.processingTimeAttribute = processingTimeAttribute;
    }
    enqueue(entity, timestamp) {
        // Prüfe Kapazität
        if (this.isFull()) {
            return false;
        }
        // Prüfe WIP Limit
        if (this.isWipLimitReached()) {
            this.metrics.wipLimitHits++;
            return false;
        }
        // Finde Einfügeposition (sortiert nach Processing-Zeit)
        const insertIndex = this.findInsertIndex(entity);
        this.entities.splice(insertIndex, 0, entity);
        // Event zur Entity-Historie hinzufügen
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.QUEUE_ENTERED,
            queueId: this.id,
            details: {
                estimatedProcessingTime: this.getProcessingTime(entity),
                position: insertIndex
            }
        });
        // Metriken aktualisieren
        this.metrics.totalEntries++;
        this.metrics.currentLength = this.entities.length;
        this.metrics.maxLength = Math.max(this.metrics.maxLength, this.entities.length);
        return true;
    }
    dequeue(timestamp) {
        if (this.isEmpty()) {
            return null;
        }
        // Erstes Element entfernen (kürzeste Processing-Zeit)
        const entity = this.entities.shift();
        // Wartezeit berechnen
        const queueEnterEvent = entity.history
            .slice()
            .reverse()
            .find(e => e.eventType === entity_types_1.EntityEventType.QUEUE_ENTERED && e.queueId === this.id);
        const waitTime = queueEnterEvent ? timestamp - queueEnterEvent.timestamp : 0;
        // Event zur Entity-Historie hinzufügen
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.QUEUE_EXITED,
            queueId: this.id,
            details: {
                waitTime,
                estimatedProcessingTime: this.getProcessingTime(entity)
            }
        });
        // Metriken aktualisieren
        this.updateMetrics(waitTime, timestamp);
        return entity;
    }
    peek() {
        return this.entities[0] || null;
    }
    /**
     * Findet die korrekte Einfügeposition für eine Entity
     * Sortierung: Processing-Zeit ASC, dann Ankunftszeit ASC (FIFO bei gleicher Zeit)
     */
    findInsertIndex(entity) {
        const entityTime = this.getProcessingTime(entity);
        for (let i = 0; i < this.entities.length; i++) {
            const current = this.entities[i];
            const currentTime = this.getProcessingTime(current);
            // Kürzere Processing-Zeit = früher in der Queue
            if (entityTime < currentTime) {
                return i;
            }
            // Bei gleicher Processing-Zeit: FIFO (frühere Ankunft = früher)
            if (entityTime === currentTime && entity.arrivalTime < current.arrivalTime) {
                return i;
            }
        }
        // Am Ende einfügen
        return this.entities.length;
    }
    /**
     * Holt die geschätzte Processing-Zeit einer Entity
     */
    getProcessingTime(entity) {
        const time = entity.getAttribute(this.processingTimeAttribute);
        if (time === undefined) {
            console.warn(`Entity ${entity.id} has no ${this.processingTimeAttribute} attribute. Using 0.`);
            return 0;
        }
        return Number(time);
    }
    /**
     * Aktualisiert Processing-Zeit einer Entity (falls sich Schätzung ändert)
     */
    updateEntityProcessingTime(entityId) {
        const entity = this.findEntity(entityId);
        if (!entity) {
            return;
        }
        // Entity entfernen
        const index = this.entities.findIndex(e => e.id === entityId);
        if (index !== -1) {
            this.entities.splice(index, 1);
        }
        // An neuer Position einfügen
        const newIndex = this.findInsertIndex(entity);
        this.entities.splice(newIndex, 0, entity);
    }
    /**
     * Re-sortiert die Queue (falls Processing-Zeiten sich ändern)
     */
    resort() {
        this.entities.sort((a, b) => {
            const timeA = this.getProcessingTime(a);
            const timeB = this.getProcessingTime(b);
            // Processing-Zeit aufsteigend
            if (timeA !== timeB) {
                return timeA - timeB;
            }
            // Bei gleicher Zeit: Ankunftszeit aufsteigend (FIFO)
            return a.arrivalTime - b.arrivalTime;
        });
    }
    /**
     * Gibt durchschnittliche geschätzte Processing-Zeit zurück
     */
    getAverageEstimatedProcessingTime() {
        if (this.entities.length === 0) {
            return 0;
        }
        const totalTime = this.entities.reduce((sum, entity) => sum + this.getProcessingTime(entity), 0);
        return totalTime / this.entities.length;
    }
    /**
     * Gibt Statistiken über Processing-Zeiten zurück
     */
    getProcessingTimeStatistics() {
        if (this.entities.length === 0) {
            return { min: 0, max: 0, avg: 0, median: 0 };
        }
        const times = this.entities.map(e => this.getProcessingTime(e)).sort((a, b) => a - b);
        return {
            min: times[0],
            max: times[times.length - 1],
            avg: times.reduce((a, b) => a + b, 0) / times.length,
            median: times[Math.floor(times.length / 2)]
        };
    }
}
exports.SJFQueue = SJFQueue;
//# sourceMappingURL=SJFQueue.js.map