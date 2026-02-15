/**
 * Parallel Replication Manager
 *
 * Führt mehrere Simulationsläufe parallel aus für:
 * - Variance Reduction
 * - Confidence Intervals
 * - Performance-Optimierung
 *
 * HINWEIS: Zeiteinheit ist SEKUNDEN
 */
import { SimulationResults, ProcessFlowModel, SimulationConfig } from '../types/all-types';
import { VarianceAnalysis } from '../analytics/AdvancedAnalytics';
export declare class ParallelReplicationManager {
    private maxWorkers;
    private useWorkers;
    constructor(config?: ParallelReplicationConfig);
    /**
     * Führt multiple Replikationen parallel aus
     */
    runReplications(model: ProcessFlowModel, baseConfig: SimulationConfig, replications: number, options?: ReplicationOptions): Promise<MultiReplicationResults>;
    /**
     * Führt Replications mit Web Workers aus
     */
    private runWithWorkers;
    /**
     * Führt eine einzelne Replikation aus
     */
    private runSingleReplication;
    /**
     * Aggregiert Ergebnisse von multiplen Replications
     */
    private aggregateResults;
    /**
     * Berechnet Statistiken für einen Datensatz
     */
    private calculateStats;
    /**
     * Generiert Seeds für Replications
     */
    private generateSeeds;
    /**
     * Bestimmt optimale Anzahl Workers
     */
    private getOptimalWorkerCount;
    /**
     * Common Random Numbers (CRN) - Variance Reduction Technique
     */
    runWithCRN(models: ProcessFlowModel[], baseConfig: SimulationConfig, replications: number): Promise<CRNResults>;
    /**
     * Vergleicht Szenarien paarweise
     */
    private compareScenarios;
}
/**
 * Parallel Replication Configuration
 */
export interface ParallelReplicationConfig {
    maxWorkers?: number;
    useWorkers?: boolean;
}
/**
 * Replication Options
 */
export interface ReplicationOptions {
    baseSeed?: number;
    onProgress?: (current: number, total: number, latestResult: SimulationResults) => void;
}
/**
 * Replication Results
 */
export interface MultiReplicationResults {
    replications: SimulationResults[];
    aggregated: AggregatedResults;
    varianceAnalysis: VarianceAnalysis;
    totalReplications: number;
    totalDuration: number;
    averageDuration: number;
    seeds: number[];
}
/**
 * Aggregated Results
 */
export interface AggregatedResults {
    throughput: AggregatedMetric;
    leadTime: AggregatedMetric;
    cycleTime: AggregatedMetric;
    wip: AggregatedMetric;
    utilization: AggregatedMetric;
    replications: number;
}
/**
 * Aggregated Metric
 */
export interface AggregatedMetric {
    mean: number;
    median: number;
    min: number;
    max: number;
    stdDev: number;
    variance: number;
    confidenceInterval: {
        lower: number;
        upper: number;
        level: number;
    };
}
/**
 * CRN Results
 */
export interface CRNResults {
    scenarios: MultiReplicationResults[];
    comparisons: ScenarioComparison[];
}
/**
 * Scenario Comparison
 */
export interface ScenarioComparison {
    scenarioAIndex: number;
    scenarioBIndex: number;
    throughputDifference: AggregatedMetric;
    leadTimeDifference: AggregatedMetric;
}
//# sourceMappingURL=ParallelReplicationManager.d.ts.map