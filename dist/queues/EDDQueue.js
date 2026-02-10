"use strict";
/**
 * EDD Queue - Earliest Due Date
 *
 * Entities mit dem frühesten Due Date werden zuerst verarbeitet.
 *
 * Vorteile:
 * - Minimiert Anzahl verspäteter Jobs
 * - Optimal für Tardiness-Minimierung
 * - Einfach zu implementieren
 *
 * Nachteile:
 * - Ignoriert Processing-Zeiten
 * - Jobs ohne Due Date benötigen Fallback
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EDDQueue = void 0;
const Queue_1 = require("./Queue");
const stage_types_1 = require("../types/stage.types");
const entity_types_1 = require("../types/entity.types");
class EDDQueue extends Queue_1.Queue {
    noDueDatePriority;
    constructor(id, name, capacity = Infinity, noDueDatePriority = 'LAST', wipLimit) {
        super(id, name, capacity, stage_types_1.QueueDiscipline.EDD, wipLimit);
        this.noDueDatePriority = noDueDatePriority;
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
        // Finde Einfügeposition (sortiert nach Due Date)
        const insertIndex = this.findInsertIndex(entity);
        this.entities.splice(insertIndex, 0, entity);
        // Event zur Entity-Historie hinzufügen
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.QUEUE_ENTERED,
            queueId: this.id,
            details: {
                dueDate: entity.dueDate,
                slack: entity.dueDate ? entity.dueDate - timestamp : null,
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
        // Erstes Element entfernen (frühestes Due Date)
        const entity = this.entities.shift();
        // Wartezeit berechnen
        const queueEnterEvent = entity.history
            .slice()
            .reverse()
            .find(e => e.eventType === entity_types_1.EntityEventType.QUEUE_ENTERED && e.queueId === this.id);
        const waitTime = queueEnterEvent ? timestamp - queueEnterEvent.timestamp : 0;
        // Tardiness berechnen (falls überfällig)
        const tardiness = entity.dueDate && timestamp > entity.dueDate
            ? timestamp - entity.dueDate
            : 0;
        // Event zur Entity-Historie hinzufügen
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.QUEUE_EXITED,
            queueId: this.id,
            details: {
                waitTime,
                dueDate: entity.dueDate,
                tardiness,
                onTime: tardiness === 0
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
     * Sortierung: Due Date ASC, dann Ankunftszeit ASC
     */
    findInsertIndex(entity) {
        for (let i = 0; i < this.entities.length; i++) {
            const current = this.entities[i];
            // Entities ohne Due Date behandeln
            if (!entity.dueDate) {
                if (this.noDueDatePriority === 'FIRST') {
                    return 0;
                }
                else if (this.noDueDatePriority === 'LAST') {
                    continue; // Am Ende einfügen
                }
                else {
                    // DEFAULT: Nach Priority fallback
                    if (entity.priority > current.priority) {
                        return i;
                    }
                    continue;
                }
            }
            if (!current.dueDate) {
                if (this.noDueDatePriority === 'FIRST') {
                    continue; // Nach Entities ohne Due Date
                }
                else {
                    return i; // Vor Entities ohne Due Date
                }
            }
            // Beide haben Due Date: Früheres Due Date = früher
            if (entity.dueDate < current.dueDate) {
                return i;
            }
            // Bei gleichem Due Date: FIFO (frühere Ankunft = früher)
            if (entity.dueDate === current.dueDate && entity.arrivalTime < current.arrivalTime) {
                return i;
            }
        }
        // Am Ende einfügen
        return this.entities.length;
    }
    /**
     * Aktualisiert Due Date einer Entity (falls sich ändert)
     */
    updateEntityDueDate(entityId, newDueDate) {
        const entity = this.findEntity(entityId);
        if (!entity) {
            return;
        }
        // Due Date aktualisieren
        entity.dueDate = newDueDate;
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
     * Re-sortiert die Queue
     */
    resort() {
        this.entities.sort((a, b) => {
            // Entities ohne Due Date behandeln
            if (!a.dueDate && !b.dueDate) {
                return a.arrivalTime - b.arrivalTime;
            }
            if (!a.dueDate) {
                return this.noDueDatePriority === 'FIRST' ? -1 : 1;
            }
            if (!b.dueDate) {
                return this.noDueDatePriority === 'FIRST' ? 1 : -1;
            }
            // Due Date aufsteigend
            if (a.dueDate !== b.dueDate) {
                return a.dueDate - b.dueDate;
            }
            // Bei gleichem Due Date: Ankunftszeit aufsteigend
            return a.arrivalTime - b.arrivalTime;
        });
    }
    /**
     * Gibt Entities zurück die überfällig sind
     */
    getTardyEntities(currentTime) {
        return this.entities.filter(e => e.dueDate && currentTime > e.dueDate);
    }
    /**
     * Gibt Entities zurück die in den nächsten X ms überfällig werden
     */
    getEntitiesAtRisk(currentTime, lookAheadTime) {
        const threshold = currentTime + lookAheadTime;
        return this.entities.filter(e => e.dueDate && e.dueDate <= threshold);
    }
    /**
     * Berechnet durchschnittlichen Slack
     */
    getAverageSlack(currentTime) {
        const entitiesWithDueDate = this.entities.filter(e => e.dueDate);
        if (entitiesWithDueDate.length === 0) {
            return 0;
        }
        const totalSlack = entitiesWithDueDate.reduce((sum, entity) => {
            const slack = entity.dueDate - currentTime;
            return sum + slack;
        }, 0);
        return totalSlack / entitiesWithDueDate.length;
    }
    /**
     * Gibt Due-Date-Statistiken zurück
     */
    getDueDateStatistics(currentTime) {
        const withDueDate = this.entities.filter(e => e.dueDate);
        const withoutDueDate = this.entities.filter(e => !e.dueDate);
        const tardy = this.getTardyEntities(currentTime);
        const atRisk = this.getEntitiesAtRisk(currentTime, 3600000); // 1 Stunde Look-Ahead
        const slacks = withDueDate.map(e => e.dueDate - currentTime);
        return {
            entitiesWithDueDate: withDueDate.length,
            entitiesWithoutDueDate: withoutDueDate.length,
            tardyCount: tardy.length,
            atRiskCount: atRisk.length,
            avgSlack: this.getAverageSlack(currentTime),
            minSlack: slacks.length > 0 ? Math.min(...slacks) : 0,
            maxSlack: slacks.length > 0 ? Math.max(...slacks) : 0
        };
    }
}
exports.EDDQueue = EDDQueue;
//# sourceMappingURL=EDDQueue.js.map