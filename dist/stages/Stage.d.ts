/**
 * Stage - Basis-Klasse für alle Verarbeitungseinheiten
 *
 * Stages sind die zentralen Komponenten im Process Flow.
 * Sie können Atomic (führen Arbeit aus) oder Composite (delegieren) sein.
 */
import { Stage as IStage, StageType, StageMetrics, ProcessingEntity, QueueDiscipline } from '../types/stage.types';
import { Queue } from '../queues/Queue';
import { Entity } from '../entities/Entity';
import { Flow } from '../types/flow.types';
import { ResourceRequirement } from '../types/resource.types';
import { PreemptionPolicy, InterruptTrigger } from '../types/all-types';
import { ReprioritizationPolicy, ReprioritizationTrigger } from '../types/all-types';
import { TimeDistribution } from '../types/distribution.types';
export declare abstract class Stage implements IStage {
    id: string;
    name: string;
    type: StageType;
    isComposite: boolean;
    childStages: string[];
    inputQueue: Queue;
    outputQueue: Queue;
    requiredResources: ResourceRequirement[];
    capacity: number;
    queueDiscipline: QueueDiscipline;
    internalFlows: Flow[];
    interruptTriggers: InterruptTrigger[];
    reprioritizationTriggers: ReprioritizationTrigger[];
    parentStage?: string | undefined;
    suspendedQueue?: Queue | undefined;
    processingTime?: TimeDistribution | undefined;
    setupTime?: TimeDistribution | undefined;
    wipLimit?: number | undefined;
    batchSize?: number | undefined;
    failureRate?: number | undefined;
    reworkProbability?: number | undefined;
    valueAdded?: boolean | undefined;
    preemptionPolicy?: PreemptionPolicy | undefined;
    reprioritizationPolicy?: ReprioritizationPolicy | undefined;
    description?: string | undefined;
    processingEntities: ProcessingEntity[];
    preemptedEntities: ProcessingEntity[];
    blocked: boolean;
    metrics: StageMetrics;
    private totalProcessingTime;
    private totalQueueTime;
    private busyTime;
    private lastStateChangeTime;
    constructor(id: string, name: string, type: StageType, isComposite: boolean, childStages: string[], inputQueue: Queue, outputQueue: Queue, requiredResources: ResourceRequirement[], capacity: number, queueDiscipline: QueueDiscipline, internalFlows: Flow[], interruptTriggers: InterruptTrigger[], reprioritizationTriggers: ReprioritizationTrigger[], parentStage?: string | undefined, suspendedQueue?: Queue | undefined, processingTime?: TimeDistribution | undefined, setupTime?: TimeDistribution | undefined, wipLimit?: number | undefined, batchSize?: number | undefined, failureRate?: number | undefined, reworkProbability?: number | undefined, valueAdded?: boolean | undefined, preemptionPolicy?: PreemptionPolicy | undefined, reprioritizationPolicy?: ReprioritizationPolicy | undefined, description?: string | undefined);
    /**
     * Prüft ob Stage bereit ist eine Entity zu verarbeiten
     */
    abstract canStartProcessing(): boolean;
    /**
     * Startet die Verarbeitung einer Entity
     */
    abstract startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity;
    /**
     * Schließt die Verarbeitung einer Entity ab
     */
    abstract completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void;
    /**
     * Gibt das aktuelle WIP-Level zurück
     */
    getCurrentWIP(): number;
    /**
     * Prüft ob Stage an Kapazitätsgrenze ist
     */
    isAtCapacity(): boolean;
    /**
     * Prüft ob WIP-Limit erreicht ist
     */
    isWipLimitReached(): boolean;
    /**
     * Blockiert die Stage
     */
    block(timestamp: number): void;
    /**
     * Hebt Blockierung auf
     */
    unblock(timestamp: number): void;
    /**
     * Findet eine Processing Entity anhand der Entity-ID
     */
    findProcessingEntity(entityId: string): ProcessingEntity | null;
    /**
     * Entfernt eine Processing Entity
     */
    removeProcessingEntity(entityId: string): ProcessingEntity | null;
    /**
     * Aktualisiert Metriken bei Zustandsänderung
     */
    protected updateStateChange(timestamp: number): void;
    /**
     * Berechnet Auslastung
     */
    calculateUtilization(currentTime: number): number;
    /**
     * Aktualisiert Metriken nach Verarbeitung
     */
    protected updateMetrics(processingEntity: ProcessingEntity, timestamp: number): void;
    /**
     * Initialisiert Metriken
     */
    private initializeMetrics;
    /**
     * Finalisiert Metriken am Ende der Simulation
     */
    finalizeMetrics(currentTime: number, simulationDuration: number): void;
    /**
     * Gibt eine String-Repräsentation zurück
     */
    toString(): string;
}
//# sourceMappingURL=Stage.d.ts.map