/**
 * Atomic Stage - Führt tatsächliche Verarbeitung durch
 *
 * Eine Atomic Stage ist eine Blatt-Stage in der Hierarchie,
 * die Entities tatsächlich verarbeitet.
 */
import { Stage } from './Stage';
import { ProcessingEntity } from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { DistributionSampler } from '../distributions/DistributionSampler';
export declare class AtomicStage extends Stage {
    private processingTimeDistribution;
    private setupTimeDistribution?;
    constructor(config: any, // Stage configuration
    processingTimeDistribution: DistributionSampler, setupTimeDistribution?: DistributionSampler | undefined);
    canStartProcessing(): boolean;
    startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity;
    completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void;
    /**
     * Unterbricht eine laufende Verarbeitung (Preemption)
     */
    preemptProcessing(processingEntity: ProcessingEntity, timestamp: number): void;
    /**
     * Nimmt unterbrochene Verarbeitung wieder auf
     */
    resumeProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity;
    /**
     * Prüft ob Rework notwendig ist
     */
    private checkRework;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): any;
}
//# sourceMappingURL=AtomicStage.d.ts.map