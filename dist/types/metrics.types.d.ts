/**
 * Metrics Types
 */
export interface SystemMetrics {
    throughput: number;
    averageLeadTime: number;
    averageCycleTime: number;
    totalWIP: number;
    resourceUtilization: Map<string, number>;
    constraintUtilization: number;
    totalCost: number;
    totalReprioritizations: number;
    totalReprioritizationTime: number;
    reprioritizationOverhead: number;
    reprioritizationCost: number;
    totalInterrupts: number;
    totalContextSwitches: number;
    totalContextSwitchTime: number;
    contextSwitchOverhead: number;
    averageInterruptsPerEntity: number;
    preemptionRate: number;
    resumptionDelayAverage: number;
}
//# sourceMappingURL=metrics.types.d.ts.map