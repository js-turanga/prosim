"use strict";
/**
 * Queue Factory
 *
 * Erstellt Queue-Instanzen basierend auf Konfiguration.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueFactory = void 0;
const stage_types_1 = require("../types/stage.types");
const FIFOQueue_1 = require("./FIFOQueue");
const PriorityQueue_1 = require("./PriorityQueue");
class QueueFactory {
    /**
     * Erstellt eine Queue basierend auf Konfiguration
     */
    static create(config) {
        const { id, name, capacity, discipline, wipLimit } = config;
        switch (discipline) {
            case stage_types_1.QueueDiscipline.FIFO:
                return new FIFOQueue_1.FIFOQueue(id, name, capacity, wipLimit);
            case stage_types_1.QueueDiscipline.PRIORITY:
            case stage_types_1.QueueDiscipline.DYNAMIC:
                return new PriorityQueue_1.PriorityQueue(id, name, capacity, wipLimit);
            case stage_types_1.QueueDiscipline.LIFO:
                // TODO: Implement LIFOQueue
                throw new Error('LIFO Queue not yet implemented');
            case stage_types_1.QueueDiscipline.SJF:
                // TODO: Implement SJFQueue
                throw new Error('SJF Queue not yet implemented');
            case stage_types_1.QueueDiscipline.EDD:
                // TODO: Implement EDDQueue
                throw new Error('EDD Queue not yet implemented');
            default:
                throw new Error(`Unknown queue discipline: ${discipline}`);
        }
    }
    /**
     * Erstellt eine einfache FIFO Queue
     */
    static createFIFO(id, name, capacity = Infinity) {
        return new FIFOQueue_1.FIFOQueue(id, name, capacity);
    }
    /**
     * Erstellt eine Priority Queue
     */
    static createPriority(id, name, capacity = Infinity) {
        return new PriorityQueue_1.PriorityQueue(id, name, capacity);
    }
}
exports.QueueFactory = QueueFactory;
//# sourceMappingURL=QueueFactory.js.map