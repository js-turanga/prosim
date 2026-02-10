/**
 * Priority Queue
 *
 * Entities werden nach Priorität sortiert (höhere Priorität = zuerst).
 * Bei gleicher Priorität: FIFO (Ankunftszeit).
 */
import { Queue } from './Queue';
import { Entity } from '../entities/Entity';
export declare class PriorityQueue extends Queue {
    constructor(id: string, name: string, capacity?: number, wipLimit?: number);
    enqueue(entity: Entity, timestamp: number): boolean;
    dequeue(timestamp: number): Entity | null;
    peek(): Entity | null;
    /**
     * Findet die korrekte Einfügeposition für eine Entity
     * Sortierung: Priorität DESC, dann Ankunftszeit ASC
     */
    private findInsertIndex;
    /**
     * Re-sortiert die Queue (nach Prioritätsänderungen)
     */
    resort(): void;
    /**
     * Aktualisiert die Position einer Entity nach Prioritätsänderung
     */
    updateEntityPriority(entityId: string): void;
}
//# sourceMappingURL=PriorityQueue.d.ts.map