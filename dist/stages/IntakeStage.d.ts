/**
 * Intake Stage - Spezialisierte Stage für Triage/Klassifizierung
 *
 * Eine Intake Stage ist der Einstiegspunkt in einen Process Flow.
 * Sie führt Triage durch, klassifiziert Entities und routet sie basierend auf Attributen.
 */
import { Stage } from './Stage';
import { ProcessingEntity, IntakeStageConfig, CategorizationRule } from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { DistributionSampler } from '../distributions/DistributionSampler';
export declare class IntakeStage extends Stage {
    private triageTimeDistribution?;
    private triageRules;
    constructor(config: IntakeStageConfig, triageTimeDistribution?: DistributionSampler);
    canStartProcessing(): boolean;
    startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity;
    completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void;
    /**
     * Führt Triage durch - klassifiziert Entity und setzt Attribute
     */
    private performTriage;
    /**
     * Evaluiert Triage-Bedingung
     */
    private evaluateTriageCondition;
    /**
     * Wendet Triage-Regel an
     */
    private applyTriageRule;
    /**
     * Fügt Triage-Regel hinzu
     */
    addTriageRule(rule: CategorizationRule): void;
    /**
     * Entfernt Triage-Regel
     */
    removeTriageRule(ruleId: string): void;
    /**
     * Gibt Triage-Statistiken zurück
     */
    getTriageStatistics(): TriageStatistics;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): any;
}
/**
 * Triage-Regel
 */
export interface TriageRule {
    id: string;
    name?: string;
    condition: string;
    classification?: string;
    priority?: number;
    attributes?: Record<string, any>;
    slaTime?: number;
    estimatedProcessingTime?: number;
    routeTo?: string;
    exclusive?: boolean;
}
/**
 * Triage-Statistiken
 */
export interface TriageStatistics {
    totalTriaged: number;
    classifications: Map<string, number>;
    averageTriageTime: number;
    rulesApplied: Map<string, number>;
}
//# sourceMappingURL=IntakeStage.d.ts.map