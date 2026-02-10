"use strict";
/**
 * FIFO Queue - First In, First Out
 *
 * Standard-Warteschlange: Entities werden in der Reihenfolge ihrer Ankunft bedient.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FIFOQueue = void 0;
const Queue_1 = require("./Queue");
const stage_types_1 = require("../types/stage.types");
const entity_types_1 = require("../types/entity.types");
class FIFOQueue extends Queue_1.Queue {
    constructor(id, name, capacity = Infinity, wipLimit) {
        super(id, name, capacity, stage_types_1.QueueDiscipline.FIFO, wipLimit);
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
        // Entity ans Ende anfügen
        this.entities.push(entity);
        // Event zur Entity-Historie hinzufügen
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.QUEUE_ENTERED,
            queueId: this.id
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
        // Erstes Element entfernen (FIFO)
        const entity = this.entities.shift();
        // Wartezeit berechnen
        const queueEnterEvent = entity.history
            .reverse()
            .find(e => e.eventType === entity_types_1.EntityEventType.QUEUE_ENTERED && e.queueId === this.id);
        const waitTime = queueEnterEvent ? timestamp - queueEnterEvent.timestamp : 0;
        // Event zur Entity-Historie hinzufügen
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.QUEUE_EXITED,
            queueId: this.id,
            details: { waitTime }
        });
        // Metriken aktualisieren
        this.updateMetrics(waitTime, timestamp);
        return entity;
    }
    peek() {
        return this.entities[0] || null;
    }
}
exports.FIFOQueue = FIFOQueue;
//# sourceMappingURL=FIFOQueue.js.map