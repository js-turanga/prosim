/**
 * FIFO Queue - First In, First Out
 *
 * Standard-Warteschlange: Entities werden in der Reihenfolge ihrer Ankunft bedient.
 */
import { Queue } from './Queue';
import { Entity } from '../entities/Entity';
export declare class FIFOQueue extends Queue {
    constructor(id: string, name: string, capacity?: number, wipLimit?: number);
    enqueue(entity: Entity, timestamp: number): boolean;
    dequeue(timestamp: number): Entity | null;
    peek(): Entity | null;
}
//# sourceMappingURL=FIFOQueue.d.ts.map