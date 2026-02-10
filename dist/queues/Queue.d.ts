/**
 * Queue - Basis-Klasse für alle Warteschlangen
 */
import { Queue as IQueue, QueueDiscipline, QueueMetrics } from '../types/stage.types';
import { Entity } from '../entities/Entity';
export declare abstract class Queue implements IQueue {
    id: string;
    name: string;
    capacity: number;
    discipline: QueueDiscipline;
    wipLimit?: number | undefined;
    entities: Entity[];
    isBeingReprioritized: boolean;
    lastReprioritizationTime?: number;
    reprioritizationInProgress: boolean;
    metrics: QueueMetrics;
    private totalWaitTime;
    private totalLengthSamples;
    private lengthSum;
    constructor(id: string, name: string, capacity: number, discipline: QueueDiscipline, wipLimit?: number | undefined);
    /**
     * Fügt eine Entity zur Queue hinzu
     * @returns true wenn erfolgreich, false wenn Queue voll
     */
    abstract enqueue(entity: Entity, timestamp: number): boolean;
    /**
     * Entfernt die nächste Entity aus der Queue
     * @returns Entity oder null wenn leer
     */
    abstract dequeue(timestamp: number): Entity | null;
    /**
     * Gibt die nächste Entity zurück ohne sie zu entfernen
     */
    abstract peek(): Entity | null;
    /**
     * Prüft ob Queue voll ist
     */
    isFull(): boolean;
    /**
     * Prüft ob Queue leer ist
     */
    isEmpty(): boolean;
    /**
     * Gibt die aktuelle Länge zurück
     */
    getLength(): number;
    /**
     * Entfernt eine spezifische Entity aus der Queue
     */
    remove(entityId: string): Entity | null;
    /**
     * Prüft ob WIP-Limit erreicht ist
     */
    isWipLimitReached(): boolean;
    /**
     * Aktualisiert Metriken
     */
    protected updateMetrics(waitTime: number, timestamp: number): void;
    /**
     * Samplet die Queue-Länge (für Time-Weighted Average)
     */
    sampleLength(): void;
    /**
     * Initialisiert Metriken
     */
    private initializeMetrics;
    /**
     * Setzt Metriken zurück
     */
    resetMetrics(): void;
    /**
     * Gibt alle Entities in der Queue zurück (Kopie)
     */
    getEntities(): Entity[];
    /**
     * Findet eine Entity anhand ihrer ID
     */
    findEntity(entityId: string): Entity | null;
    /**
     * Zählt Entities die eine Bedingung erfüllen
     */
    countWhere(predicate: (entity: Entity) => boolean): number;
}
//# sourceMappingURL=Queue.d.ts.map