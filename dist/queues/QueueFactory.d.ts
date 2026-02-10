/**
 * Queue Factory
 *
 * Erstellt Queue-Instanzen basierend auf Konfiguration.
 */
import { Queue as IQueue } from '../types/stage.types';
import { Queue } from './Queue';
import { FIFOQueue } from './FIFOQueue';
import { PriorityQueue } from './PriorityQueue';
export declare class QueueFactory {
    /**
     * Erstellt eine Queue basierend auf Konfiguration
     */
    static create(config: IQueue): Queue;
    /**
     * Erstellt eine einfache FIFO Queue
     */
    static createFIFO(id: string, name: string, capacity?: number): FIFOQueue;
    /**
     * Erstellt eine Priority Queue
     */
    static createPriority(id: string, name: string, capacity?: number): PriorityQueue;
}
//# sourceMappingURL=QueueFactory.d.ts.map