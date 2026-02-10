/**
 * Composite Stage - Delegiert an Child-Stages
 *
 * Eine Composite Stage enthält mehrere Child-Stages und
 * delegiert die Verarbeitung an diese.
 */
import { Stage } from './Stage';
import { ProcessingEntity } from '../types/stage.types';
import { Entity } from '../entities/Entity';
export declare class CompositeStage extends Stage {
    private childStageInstances;
    constructor(config: any, childStages: Stage[]);
    canStartProcessing(): boolean;
    startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity;
    completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void;
    /**
     * Gibt das erste Child zurück
     */
    getFirstChild(): Stage | null;
    /**
     * Gibt das letzte Child zurück
     */
    getLastChild(): Stage | null;
    /**
     * Gibt ein Child anhand der ID zurück
     */
    getChild(childId: string): Stage | null;
    /**
     * Gibt alle Children zurück
     */
    getChildren(): Stage[];
    /**
     * Berechnet Gesamt-WIP über alle Children
     */
    getCurrentWIP(): number;
    /**
     * Prüft ob irgendein Child an Kapazitätsgrenze ist
     */
    isAtCapacity(): boolean;
    /**
     * Aggregiert Metriken von allen Children
     */
    aggregateChildMetrics(): void;
    /**
     * Detektiert Bottleneck unter den Children
     */
    private detectBottleneck;
    /**
     * Findet den Bottleneck-Child
     */
    findBottleneck(): Stage | null;
    /**
     * Finalisiert Metriken
     */
    finalizeMetrics(currentTime: number, simulationDuration: number): void;
    /**
     * Gibt hierarchische Statistiken zurück
     */
    getHierarchicalStatistics(): any;
    /**
     * Gibt String-Repräsentation zurück
     */
    toString(): string;
}
//# sourceMappingURL=CompositeStage.d.ts.map