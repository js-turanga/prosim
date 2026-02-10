"use strict";
/**
 * Priority Queue
 *
 * Entities werden nach Priorität sortiert (höhere Priorität = zuerst).
 * Bei gleicher Priorität: FIFO (Ankunftszeit).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityQueue = void 0;
const Queue_1 = require("./Queue");
const stage_types_1 = require("../types/stage.types");
const entity_types_1 = require("../types/entity.types");
class PriorityQueue extends Queue_1.Queue {
    constructor(id, name, capacity = Infinity, wipLimit) {
        super(id, name, capacity, stage_types_1.QueueDiscipline.PRIORITY, wipLimit);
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
        // Finde Einfügeposition (sortiert nach Priorität)
        const insertIndex = this.findInsertIndex(entity);
        this.entities.splice(insertIndex, 0, entity);
        // Event zur Entity-Historie hinzufügen
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.QUEUE_ENTERED,
            queueId: this.id,
            details: {
                priority: entity.priority,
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
        // Erstes Element entfernen (höchste Priorität)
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
            details: {
                waitTime,
                priority: entity.priority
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
     * Sortierung: Priorität DESC, dann Ankunftszeit ASC
     */
    findInsertIndex(entity) {
        for (let i = 0; i < this.entities.length; i++) {
            const current = this.entities[i];
            // Höhere Priorität = früher in der Queue
            if (entity.priority > current.priority) {
                return i;
            }
            // Bei gleicher Priorität: FIFO (frühere Ankunft = früher)
            if (entity.priority === current.priority && entity.arrivalTime < current.arrivalTime) {
                return i;
            }
        }
        // Am Ende einfügen
        return this.entities.length;
    }
    /**
     * Re-sortiert die Queue (nach Prioritätsänderungen)
     */
    resort() {
        this.entities.sort((a, b) => {
            // Priorität absteigend
            if (b.priority !== a.priority) {
                return b.priority - a.priority;
            }
            // Bei gleicher Priorität: Ankunftszeit aufsteigend
            return a.arrivalTime - b.arrivalTime;
        });
    }
    /**
     * Aktualisiert die Position einer Entity nach Prioritätsänderung
     */
    updateEntityPriority(entityId) {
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
}
exports.PriorityQueue = PriorityQueue;
//# sourceMappingURL=PriorityQueue.js.map