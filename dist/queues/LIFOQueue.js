"use strict";
/**
 * LIFO Queue - Last In, First Out (Stack)
 *
 * Die zuletzt angekommene Entity wird zuerst verarbeitet.
 * Verwendung: Rework-Prioritisierung, Hot-Fixes, etc.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LIFOQueue = void 0;
const Queue_1 = require("./Queue");
const stage_types_1 = require("../types/stage.types");
const entity_types_1 = require("../types/entity.types");
class LIFOQueue extends Queue_1.Queue {
    constructor(id, name, capacity = Infinity, wipLimit) {
        super(id, name, capacity, stage_types_1.QueueDiscipline.LIFO, wipLimit);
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
        // Entity ans Ende anfügen (wird dann als erstes rausgeholt)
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
        // Letztes Element entfernen (LIFO - Stack pop)
        const entity = this.entities.pop();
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
            details: { waitTime }
        });
        // Metriken aktualisieren
        this.updateMetrics(waitTime, timestamp);
        return entity;
    }
    peek() {
        // LIFO: Letztes Element ist das nächste
        return this.entities[this.entities.length - 1] || null;
    }
    /**
     * Gibt die Position einer Entity in der Queue zurück
     * (0 = nächste zu verarbeiten)
     */
    getEntityPosition(entityId) {
        const index = this.entities.findIndex(e => e.id === entityId);
        if (index === -1) {
            return -1;
        }
        // In LIFO ist Position invertiert: letztes Element = Position 0
        return this.entities.length - 1 - index;
    }
}
exports.LIFOQueue = LIFOQueue;
//# sourceMappingURL=LIFOQueue.js.map