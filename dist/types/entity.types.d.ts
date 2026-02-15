/**
 * Entity (Work Item) Types v2.0
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN (nicht Millisekunden)
 */
import { AttributeDistribution } from './distribution.types';
/**
 * Konfiguration für Entity-Erstellung
 */
export interface EntityCreationConfig {
    type: string;
    basePriority?: number;
    attributeDistributions?: Map<string, AttributeDistribution>;
    idGenerator?: () => string;
}
export interface Entity {
    id: string;
    type: string;
    priority: number;
    arrivalTime: number;
    dueDate?: number;
    currentStage?: string;
    history: EntityHistoryEvent[];
    attributes: Map<string, any>;
    priorityHistory: PriorityChange[];
    interruptCount: number;
    totalInterruptTime: number;
    totalContextSwitchTime: number;
    lastInterruptTime?: number;
    lastPriorityChangeTime?: number;
    isPreempted: boolean;
    savedState?: EntityProcessingState;
    sourceStage?: string;
    sourceTimestamp?: number;
    addHistoryEvent(event: EntityHistoryEvent): void;
    updatePriority(newPriority: number, reason: PriorityChangeReason, timestamp: number, details?: string): void;
    preempt(state: EntityProcessingState, timestamp: number): void;
    resume(timestamp: number, contextSwitchTime: number): void;
    setAttribute(key: string, value: any): void;
    getAttribute(key: string): any;
    hasAttribute(key: string): boolean;
    deleteAttribute(key: string): boolean;
    getLastInterruptTime(): number | undefined;
    calculateLeadTime(currentTime: number): number;
    calculateCycleTime(): number;
    calculateWaitTime(): number;
    getTimeUntilDue(currentTime: number): number | null;
    isOverdue(currentTime: number): boolean;
    getStatistics(currentTime: number): EntityStatistics;
    clone(): Entity;
    toString(): string;
}
export interface EntityProcessingState {
    stageId: string;
    elapsedTime: number;
    remainingTime: number;
    allocatedResources: string[];
    timestamp: number;
    preemptionTime?: number;
    completionPercentage?: number;
}
export interface EntityHistoryEvent {
    timestamp: number;
    eventType: EntityEventType;
    queueId?: string;
    stageId?: string;
    resourceIds?: string[];
    details?: any;
}
export declare enum EntityEventType {
    CREATED = "CREATED",
    ARRIVED = "ARRIVED",
    QUEUE_ENTERED = "QUEUE_ENTERED",
    QUEUE_EXITED = "QUEUE_EXITED",
    PROCESSING_STARTED = "PROCESSING_STARTED",
    PROCESSING_COMPLETED = "PROCESSING_COMPLETED",
    STAGE_ENTERED = "STAGE_ENTERED",
    STAGE_EXITED = "STAGE_EXITED",
    RESOURCE_ALLOCATED = "RESOURCE_ALLOCATED",
    RESOURCE_RELEASED = "RESOURCE_RELEASED",
    PRIORITY_CHANGED = "PRIORITY_CHANGED",
    PREEMPTED = "PREEMPTED",
    RESUMED = "RESUMED",
    REPRIORITIZED = "REPRIORITIZED",
    BLOCKED = "BLOCKED",
    UNBLOCKED = "UNBLOCKED",
    QUALITY_PASSED = "QUALITY_PASSED",
    QUALITY_FAILED = "QUALITY_FAILED",
    REWORK_REQUIRED = "REWORK_REQUIRED",
    COMPLETED = "COMPLETED",
    ABORTED = "ABORTED"
}
export interface PriorityChange {
    timestamp: number;
    oldPriority: number;
    newPriority: number;
    reason: PriorityChangeReason;
    details?: string;
}
export declare enum PriorityChangeReason {
    INITIAL = "INITIAL",
    REPRIORITIZATION = "REPRIORITIZATION",
    PREEMPTION = "PREEMPTION",
    MANUAL = "MANUAL",
    TRIAGE = "TRIAGE",
    SLA_ESCALATION = "SLA_ESCALATION",
    SLA_PROXIMITY = "SLA_PROXIMITY",
    AGING = "AGING",
    VALUE_ADJUSTMENT = "VALUE_ADJUSTMENT"
}
export interface EntityStatistics {
    totalTime: number;
    waitTime: number;
    processingTime: number;
    transportTime: number;
    contextSwitchTime: number;
    interruptCount: number;
    priorityChanges: number;
    stagesVisited: number;
    queuesVisited: number;
    waitToProcessRatio: number;
    leadTime?: number;
    cycleTime?: number;
    totalQueueTime?: number;
    totalProcessingTime?: number;
    flowEfficiency?: number;
    reworkCount?: number;
}
//# sourceMappingURL=entity.types.d.ts.map