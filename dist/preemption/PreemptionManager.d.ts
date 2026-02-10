/**
 * Preemption Manager v2.0
 *
 * Verwaltet Preemption-Logik und entscheidet über Unterbrechungen.
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 *
 * Unterstützte Modi:
 * - PRIORITY_BASED: Höhere Priorität kann unterbrechen
 * - RESOURCE_BASED: Bei Ressourcen-Konflikten
 * - TIME_BASED: Zeit-basierte Unterbrechungen
 * - CUSTOM: Benutzerdefiniert
 */
import { PreemptionPolicy, PreemptionMode, InterruptTrigger, InterruptTriggerType, PreemptionAction, PreemptionStatistics } from '../types/preemption.types';
import { Entity } from '../entities/Entity';
import { ProcessingEntity } from '../types/stage.types';
import { AtomicStage } from '../stages/AtomicStage';
export declare class PreemptionManager {
    private policy?;
    private totalPreemptions;
    private entitiesPreempted;
    private totalContextSwitchTime;
    private totalResumptionPenalty;
    constructor(policy?: PreemptionPolicy);
    /**
     * Prüft ob Preemption erlaubt ist
     */
    isEnabled(): boolean;
    /**
     * Evaluiert ob eine Preemption durchgeführt werden soll
     */
    shouldPreempt(trigger: InterruptTrigger, incomingEntity: Entity, processingEntity: ProcessingEntity, stage: AtomicStage, currentTime: number): boolean;
    /**
     * Prüft ob Entity preemptable ist
     */
    private isPreemptable;
    /**
     * Prüft ob Max Interrupts überschritten
     */
    private hasExceededMaxInterrupts;
    /**
     * Prüft ob in Cooldown-Periode
     */
    private isInCooldown;
    /**
     * Prüft Preemption-Mode
     */
    private checkMode;
    /**
     * Evaluiert Trigger
     */
    private evaluateTrigger;
    /**
     * PRIORITY_THRESHOLD: Prioritätsdifferenz
     */
    private evaluatePriorityThreshold;
    /**
     * SLA_PROXIMITY: Zeit bis Due Date
     */
    private evaluateSLAProximity;
    /**
     * BUSINESS_VALUE: Value-Differenz
     */
    private evaluateBusinessValue;
    /**
     * DEADLINE: Due Date Comparison
     */
    private evaluateDeadline;
    /**
     * Führt Preemption aus
     */
    preempt(processingEntity: ProcessingEntity, incomingEntity: Entity, currentTime: number): PreemptionResult;
    /**
     * Berechnet Context-Switch-Time (Sekunden)
     */
    private calculateContextSwitchTime;
    /**
     * Berechnet Resumption-Penalty (0.0 - 1.0)
     */
    private calculateResumptionPenalty;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): PreemptionStatistics;
    /**
     * Reset Statistics
     */
    resetStatistics(): void;
}
/**
 * Preemption Result
 */
export interface PreemptionResult {
    preempted: ProcessingEntity;
    contextSwitchTime: number;
    resumptionPenalty: number;
    elapsedTime: number;
    remainingTime: number;
    action: PreemptionAction;
}
export { PreemptionPolicy, PreemptionMode, InterruptTrigger, InterruptTriggerType, PreemptionAction, PreemptionStatistics };
//# sourceMappingURL=PreemptionManager.d.ts.map