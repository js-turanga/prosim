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
import { Queue } from './Queue';
import { Entity } from '../entities/Entity';
export declare class EDDQueue extends Queue {
    private noDueDatePriority;
    constructor(id: string, name: string, capacity?: number, noDueDatePriority?: 'FIRST' | 'LAST' | 'DEFAULT', wipLimit?: number);
    enqueue(entity: Entity, timestamp: number): boolean;
    dequeue(timestamp: number): Entity | null;
    peek(): Entity | null;
    /**
     * Findet die korrekte Einfügeposition für eine Entity
     * Sortierung: Due Date ASC, dann Ankunftszeit ASC
     */
    private findInsertIndex;
    /**
     * Aktualisiert Due Date einer Entity (falls sich ändert)
     */
    updateEntityDueDate(entityId: string, newDueDate: number): void;
    /**
     * Re-sortiert die Queue
     */
    resort(): void;
    /**
     * Gibt Entities zurück die überfällig sind
     */
    getTardyEntities(currentTime: number): Entity[];
    /**
     * Gibt Entities zurück die in den nächsten X ms überfällig werden
     */
    getEntitiesAtRisk(currentTime: number, lookAheadTime: number): Entity[];
    /**
     * Berechnet durchschnittlichen Slack
     */
    getAverageSlack(currentTime: number): number;
    /**
     * Gibt Due-Date-Statistiken zurück
     */
    getDueDateStatistics(currentTime: number): {
        entitiesWithDueDate: number;
        entitiesWithoutDueDate: number;
        tardyCount: number;
        atRiskCount: number;
        avgSlack: number;
        minSlack: number;
        maxSlack: number;
    };
}
//# sourceMappingURL=EDDQueue.d.ts.map