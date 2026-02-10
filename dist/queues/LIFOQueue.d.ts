/**
 * LIFO Queue - Last In, First Out (Stack)
 *
 * Die zuletzt angekommene Entity wird zuerst verarbeitet.
 * Verwendung: Rework-Prioritisierung, Hot-Fixes, etc.
 */
import { Queue } from './Queue';
import { Entity } from '../entities/Entity';
export declare class LIFOQueue extends Queue {
    constructor(id: string, name: string, capacity?: number, wipLimit?: number);
    enqueue(entity: Entity, timestamp: number): boolean;
    dequeue(timestamp: number): Entity | null;
    peek(): Entity | null;
    /**
     * Gibt die Position einer Entity in der Queue zurück
     * (0 = nächste zu verarbeiten)
     */
    getEntityPosition(entityId: string): number;
}
//# sourceMappingURL=LIFOQueue.d.ts.map