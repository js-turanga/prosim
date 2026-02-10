/**
 * Reprioritization Types
 *
 * Type definitions für dynamische Repriorisierung.
 * Alle Zeitwerte in SEKUNDEN.
 */
import { Queue } from '../queues/Queue';
/**
 * Reprioritization Policy
 */
export interface ReprioritizationPolicy {
    enabled: boolean;
    algorithm: ReprioritizationAlgorithm;
    throttling?: ThrottlingPolicy;
    customParameters?: Map<string, any>;
}
/**
 * Reprioritization Algorithms
 */
export declare enum ReprioritizationAlgorithm {
    WEIGHTED_SCORE = "WEIGHTED_SCORE",// Gewichtete Faktoren
    CRITICAL_RATIO = "CRITICAL_RATIO",// CR = (Due - Now) / Processing Time
    EDD = "EDD",// Earliest Due Date
    SLACK = "SLACK",// Slack Time = Due - Now - Processing Time
    WSPT = "WSPT",// Weighted Shortest Processing Time
    ATC = "ATC",// Apparent Tardiness Cost
    CUSTOM = "CUSTOM"
}
/**
 * Reprioritization Trigger Types
 */
export declare enum ReprioritizationTriggerType {
    ARRIVAL = "ARRIVAL",// Bei Entity-Ankunft
    COMPLETION = "COMPLETION",// Bei Entity-Abschluss
    QUEUE_LENGTH = "QUEUE_LENGTH",// Bei Queue-Längen-Schwellwert
    WAIT_TIME = "WAIT_TIME",// Bei Wartezeit-Schwellwert
    SLA_PROXIMITY = "SLA_PROXIMITY",// Bei SLA-Annäherung
    TIME_INTERVAL = "TIME_INTERVAL",// Periodisch
    CUSTOM = "CUSTOM"
}
/**
 * Reprioritization Trigger
 */
export interface ReprioritizationTrigger {
    type: ReprioritizationTriggerType;
    threshold?: number;
    interval?: number;
    condition?: (queue: Queue, currentTime: number) => boolean;
}
/**
 * Throttling Policy
 */
export interface ThrottlingPolicy {
    minInterval?: number;
    maxFrequency?: number;
    timeWindow?: number;
}
/**
 * Priority Function für WEIGHTED_SCORE
 */
export interface PriorityFunction {
    waitTimeWeight?: number;
    dueDateWeight?: number;
    priorityWeight?: number;
    valueWeight?: number;
    processingTimeWeight?: number;
}
/**
 * Reprioritization Statistics
 */
export interface ReprioritizationStatistics {
    enabled: boolean;
    algorithm: ReprioritizationAlgorithm;
    totalReprioritizations: number;
    entitiesAffected: number;
    averagePriorityChange: number;
    lastReprioritizationTime: number;
}
/**
 * Priority Change Reason
 */
export declare enum PriorityChangeReason {
    INITIAL = "INITIAL",
    REPRIORITIZATION = "REPRIORITIZATION",
    PREEMPTION = "PREEMPTION",
    MANUAL = "MANUAL",
    TRIAGE = "TRIAGE",
    SLA_ESCALATION = "SLA_ESCALATION"
}
//# sourceMappingURL=reprioritization.types.d.ts.map