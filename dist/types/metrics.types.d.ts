/**
 * Metrics Types v2.0
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */
/**
 * System-weite Metriken
 */
export interface SystemMetrics {
    throughput: number;
    totalEntitiesCompleted: number;
    averageLeadTime: number;
    averageCycleTime: number;
    averageWaitTime: number;
    totalWIP: number;
    averageWIP: number;
    maxWIP: number;
    systemUtilization: number;
    resourceUtilization?: Map<string, number>;
    constraintUtilization?: number;
    totalCost?: number;
    totalReprioritizations?: number;
    totalReprioritizationTime?: number;
    reprioritizationOverhead?: number;
    reprioritizationCost?: number;
    totalInterrupts?: number;
    totalContextSwitches?: number;
    totalContextSwitchTime?: number;
    contextSwitchOverhead?: number;
    averageInterruptsPerEntity?: number;
    preemptionRate?: number;
    resumptionDelayAverage?: number;
    averageResumptionDelay?: number;
    simulationDuration: number;
    warmupDuration?: number;
}
/**
 * Metrics Sample (Point-in-time snapshot)
 */
/**
 * Basic Metrics Sample (simplified version)
 */
export interface BasicMetricsSample {
    timestamp: number;
    totalWIP: number;
    stageUtilizations: Map<string, number>;
    resourceUtilizations: Map<string, number>;
    queueLengths: Map<string, number>;
}
/**
 * Stage-spezifische Metriken
 */
export interface StageMetrics {
    stageId: string;
    stageName: string;
    totalEntitiesProcessed: number;
    totalProcessingTime: number;
    averageProcessingTime: number;
    totalQueueTime: number;
    averageQueueTime: number;
    averageQueueLength: number;
    maxQueueLength: number;
    currentWIP: number;
    averageWIP: number;
    maxWIP: number;
    utilizationRate: number;
    throughput: number;
    blocked: boolean;
    blockageCount: number;
    totalBlockageTime: number;
    valueAddedTime: number;
    nonValueAddedTime: number;
}
/**
 * Resource-spezifische Metriken
 */
export interface ResourceMetrics {
    resourceId: string;
    resourceName: string;
    totalAllocations: number;
    totalReleases: number;
    currentlyAllocated: number;
    totalBusyTime: number;
    totalIdleTime: number;
    utilizationRate: number;
    averageAllocationSize: number;
    averageAllocationDuration: number;
}
/**
 * Queue-spezifische Metriken
 */
export interface QueueMetrics {
    queueId: string;
    queueName: string;
    currentLength: number;
    averageLength: number;
    maxLength: number;
    averageWaitTime: number;
    maxWaitTime: number;
    totalEntries: number;
    totalExits: number;
}
/**
 * Flow-spezifische Metriken
 */
export interface FlowMetrics {
    flowId: string;
    fromStage: string;
    toStage: string;
    totalEntities: number;
    averageTransitTime: number;
}
/**
 * Metriken-Aggregation-Optionen
 */
export interface MetricsAggregationOptions {
    includeWarmup: boolean;
    percentiles: number[];
    timeWindow?: number;
}
/**
 * Aggregierte Metriken mit Perzentilen
 */
export interface AggregatedMetrics {
    mean: number;
    median: number;
    stdDev: number;
    min: number;
    max: number;
    percentiles: Map<number, number>;
}
//# sourceMappingURL=metrics.types.d.ts.map