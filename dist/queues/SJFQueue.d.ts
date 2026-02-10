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
import { Queue } from './Queue';
import { Entity } from '../entities/Entity';
export declare class SJFQueue extends Queue {
    private processingTimeAttribute;
    constructor(id: string, name: string, capacity?: number, processingTimeAttribute?: string, wipLimit?: number);
    enqueue(entity: Entity, timestamp: number): boolean;
    dequeue(timestamp: number): Entity | null;
    peek(): Entity | null;
    /**
     * Findet die korrekte Einfügeposition für eine Entity
     * Sortierung: Processing-Zeit ASC, dann Ankunftszeit ASC (FIFO bei gleicher Zeit)
     */
    private findInsertIndex;
    /**
     * Holt die geschätzte Processing-Zeit einer Entity
     */
    private getProcessingTime;
    /**
     * Aktualisiert Processing-Zeit einer Entity (falls sich Schätzung ändert)
     */
    updateEntityProcessingTime(entityId: string): void;
    /**
     * Re-sortiert die Queue (falls Processing-Zeiten sich ändern)
     */
    resort(): void;
    /**
     * Gibt durchschnittliche geschätzte Processing-Zeit zurück
     */
    getAverageEstimatedProcessingTime(): number;
    /**
     * Gibt Statistiken über Processing-Zeiten zurück
     */
    getProcessingTimeStatistics(): {
        min: number;
        max: number;
        avg: number;
        median: number;
    };
}
//# sourceMappingURL=SJFQueue.d.ts.map