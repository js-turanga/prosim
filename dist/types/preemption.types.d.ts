/**
 * Preemption Types
 *
 * Type definitions für Preemption/Interrupt-System.
 * Alle Zeitwerte in SEKUNDEN.
 */
import { Entity } from '../entities/Entity';
/**
 * Preemption Policy
 */
export interface PreemptionPolicy {
    enabled: boolean;
    mode: PreemptionMode;
    contextSwitchTime: number;
    resumptionPenalty: number;
    maxInterruptsPerEntity?: number;
    cooldownPeriod?: number;
    preemptabilityCheck?: PreemptabilityCheck;
}
/**
 * Preemption Modes
 */
export declare enum PreemptionMode {
    NONE = "NONE",
    PRIORITY_BASED = "PRIORITY_BASED",
    RESOURCE_BASED = "RESOURCE_BASED",
    TIME_BASED = "TIME_BASED",
    CUSTOM = "CUSTOM"
}
/**
 * Interrupt Trigger Types
 */
export declare enum InterruptTriggerType {
    PRIORITY_THRESHOLD = "PRIORITY_THRESHOLD",
    RESOURCE_CONTENTION = "RESOURCE_CONTENTION",
    SLA_PROXIMITY = "SLA_PROXIMITY",
    PROCESSING_TIME = "PROCESSING_TIME",
    QUEUE_LENGTH = "QUEUE_LENGTH",
    BUSINESS_VALUE = "BUSINESS_VALUE",
    EMERGENCY = "EMERGENCY",
    TIME_SLICE = "TIME_SLICE",
    DEADLINE = "DEADLINE",
    CUSTOM = "CUSTOM"
}
/**
 * Interrupt Trigger
 */
export interface InterruptTrigger {
    type: InterruptTriggerType;
    threshold?: number;
    condition?: (incoming: Entity, processing: Entity, currentTime: number) => boolean;
}
/**
 * Preemptability Check
 */
export interface PreemptabilityCheck {
    minProcessingTime?: number;
    protectedStages?: string[];
    protectedEntityTypes?: string[];
}
/**
 * Preemption Action
 */
export declare enum PreemptionAction {
    SUSPEND = "SUSPEND",// Suspend current, start new
    QUEUE = "QUEUE",// Queue incoming
    ABORT = "ABORT",// Abort current
    SHARE = "SHARE"
}
/**
 * Preemption Statistics
 */
export interface PreemptionStatistics {
    enabled: boolean;
    mode: PreemptionMode;
    totalPreemptions: number;
    entitiesPreempted: number;
    averageContextSwitchTime: number;
    averageResumptionPenalty: number;
    totalContextSwitchTime: number;
    preemptionRate: number;
}
//# sourceMappingURL=preemption.types.d.ts.map