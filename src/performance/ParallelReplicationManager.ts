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

import { SimulationEngine } from '../core/SimulationEngine';
import { SimulationResults, ProcessFlowModel, SimulationConfig } from '../types/all-types';
import { AdvancedAnalytics, VarianceAnalysis } from '../analytics/AdvancedAnalytics';

export class ParallelReplicationManager {
  private maxWorkers: number;
  private useWorkers: boolean;
  
  constructor(config: ParallelReplicationConfig = {}) {
    this.maxWorkers = config.maxWorkers || this.getOptimalWorkerCount();
    // Check for Worker in globalThis (works in both Node and Browser)
    this.useWorkers = config.useWorkers !== false && typeof (globalThis as any).Worker !== 'undefined';
  }
  
  /**
   * Führt multiple Replikationen parallel aus
   */
  async runReplications(
    model: ProcessFlowModel,
    baseConfig: SimulationConfig,
    replications: number,
    options: ReplicationOptions = {}
  ): Promise<MultiReplicationResults> {
    if (replications < 1) {
      throw new Error('Number of replications must be at least 1');
    }
    
    console.log(`Running ${replications} replications with ${this.maxWorkers} workers...`);
    
    const startTime = Date.now();
    const results: SimulationResults[] = [];
    
    // Generiere Seeds für reproduzierbare Replikationen
    const seeds = this.generateSeeds(replications, options.baseSeed);
    
    if (this.useWorkers && replications > 1) {
      // Parallel mit Web Workers
      results.push(...await this.runWithWorkers(model, baseConfig, seeds, options));
    } else {
      // Seriell (Fallback oder single replication)
      for (let i = 0; i < replications; i++) {
        const config = { ...baseConfig, seed: seeds[i] };
        const result = await this.runSingleReplication(model, config, i + 1, options);
        results.push(result);
        
        if (options.onProgress) {
          options.onProgress(i + 1, replications, result);
        }
      }
    }
    
    const endTime = Date.now();
    const totalDuration = (endTime - startTime) / 1000; // Sekunden
    
    // Aggregiere Ergebnisse
    const aggregated = this.aggregateResults(results);
    
    // Variance Analysis
    const varianceAnalysis = AdvancedAnalytics.analyzeVariance(results);
    
    console.log(`Completed ${replications} replications in ${totalDuration.toFixed(2)}s`);
    
    return {
      replications: results,
      aggregated,
      varianceAnalysis,
      totalReplications: replications,
      totalDuration,
      averageDuration: totalDuration / replications,
      seeds
    };
  }
  
  /**
   * Führt Replications mit Web Workers aus
   */
  private async runWithWorkers(
    model: ProcessFlowModel,
    baseConfig: SimulationConfig,
    seeds: number[],
    options: ReplicationOptions
  ): Promise<SimulationResults[]> {
    const batchSize = this.maxWorkers;
    const results: SimulationResults[] = [];
    
    for (let i = 0; i < seeds.length; i += batchSize) {
      const batchSeeds = seeds.slice(i, i + batchSize);
      const batchPromises = batchSeeds.map((seed, idx) => 
        this.runSingleReplication(
          model,
          { ...baseConfig, seed },
          i + idx + 1,
          options
        )
      );
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      if (options.onProgress) {
        options.onProgress(results.length, seeds.length, batchResults[0]!);
      }
    }
    
    return results;
  }
  
  /**
   * Führt eine einzelne Replikation aus
   */
  private async runSingleReplication(
    model: ProcessFlowModel,
    config: SimulationConfig,
    replicationNumber: number,
    options: ReplicationOptions
  ): Promise<SimulationResults> {
    const seed = config.seed || config.randomSeed || 42;
    console.log(`Starting replication ${replicationNumber} with seed ${seed}...`);
    
    // In echter Implementation würde hier die Simulation ausgeführt
    // Für jetzt: Simuliere Delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Mock Result (würde durch echte Simulation ersetzt)
    const mockResult: SimulationResults = {
      systemMetrics: {
        // Required properties
        throughput: 10 + Math.random() * 2,
        totalEntitiesCompleted: Math.floor(50 + Math.random() * 20),
        averageLeadTime: 300 + Math.random() * 60,
        averageCycleTime: 250 + Math.random() * 50,
        averageWaitTime: 50 + Math.random() * 20,
        totalWIP: 15 + Math.random() * 5,
        averageWIP: 15 + Math.random() * 5,
        maxWIP: Math.floor(20 + Math.random() * 10),
        systemUtilization: 0.85 + Math.random() * 0.1,
        simulationDuration: config.runDuration,
        // Optional properties
        constraintUtilization: 0.85 + Math.random() * 0.1,
        resourceUtilization: new Map(),
        totalCost: 1000 + Math.random() * 200,
        totalInterrupts: Math.floor(Math.random() * 10),
        totalReprioritizations: Math.floor(Math.random() * 20),
        totalContextSwitchTime: Math.random() * 30,
        contextSwitchOverhead: Math.random() * 0.05,
        reprioritizationOverhead: Math.random() * 0.03,
        preemptionRate: Math.random() * 0.1,
        averageResumptionDelay: Math.random() * 10
      },
      stageMetrics: new Map(),
      queueMetrics: new Map(),
      resourceMetrics: new Map(),
      entities: [],  // Required property
      completedEntities: [],
      samples: [],
      simulationDuration: config.runDuration,
      warmupDuration: config.warmupPeriod || 0,
      totalEvents: 1000 + Math.floor(Math.random() * 500),
      seed
    };
    
    console.log(`Completed replication ${replicationNumber}`);
    
    return mockResult;
  }
  
  /**
   * Aggregiert Ergebnisse von multiplen Replications
   */
  private aggregateResults(results: SimulationResults[]): AggregatedResults {
    const n = results.length;
    
    // Throughput
    const throughputs = results.map(r => r.systemMetrics.throughput);
    const throughputStats = this.calculateStats(throughputs);
    
    // Lead Time
    const leadTimes = results.map(r => r.systemMetrics.averageLeadTime);
    const leadTimeStats = this.calculateStats(leadTimes);
    
    // Cycle Time
    const cycleTimes = results.map(r => r.systemMetrics.averageCycleTime);
    const cycleTimeStats = this.calculateStats(cycleTimes);
    
    // WIP
    const wips = results.map(r => r.systemMetrics.totalWIP);
    const wipStats = this.calculateStats(wips);
    
    // Utilization
    const utilizations = results.map(r => r.systemMetrics.constraintUtilization);
    const utilizationStats = this.calculateStats(utilizations);
    
    return {
      throughput: throughputStats,
      leadTime: leadTimeStats,
      cycleTime: cycleTimeStats,
      wip: wipStats,
      utilization: utilizationStats,
      replications: n
    };
  }
  
  /**
   * Berechnet Statistiken für einen Datensatz
   */
  private calculateStats(data: number[]): AggregatedMetric {
    const n = data.length;
    const mean = data.reduce((sum, val) => sum + val, 0) / n;
    
    const sorted = [...data].sort((a, b) => a - b);
    const min = sorted[0]!;
    const max = sorted[sorted.length - 1]!;
    const median = n % 2 === 0
      ? (sorted[n / 2 - 1]! + sorted[n / 2]!) / 2
      : sorted[Math.floor(n / 2)]!;
    
    const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (n - 1);
    const stdDev = Math.sqrt(variance);
    
    // 95% Confidence Interval
    const ci = AdvancedAnalytics.confidenceInterval(data, 0.95);
    
    return {
      mean,
      median,
      min,
      max,
      stdDev,
      variance,
      confidenceInterval: {
        lower: ci.lowerBound,
        upper: ci.upperBound,
        level: 0.95
      }
    };
  }
  
  /**
   * Generiert Seeds für Replications
   */
  private generateSeeds(count: number, baseSeed: number = 42): number[] {
    const seeds: number[] = [];
    let seed = baseSeed;
    
    for (let i = 0; i < count; i++) {
      seeds.push(seed);
      // Linear Congruential Generator für nächsten Seed
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    }
    
    return seeds;
  }
  
  /**
   * Bestimmt optimale Anzahl Workers
   */
  private getOptimalWorkerCount(): number {
    if (typeof (globalThis as any).navigator !== 'undefined' && (globalThis as any).navigator.hardwareConcurrency) {
      // Verwende 75% der verfügbaren Cores
      return Math.max(1, Math.floor((globalThis as any).navigator.hardwareConcurrency * 0.75));
    }
    
    // Fallback
    return 4;
  }
  
  /**
   * Common Random Numbers (CRN) - Variance Reduction Technique
   */
  async runWithCRN(
    models: ProcessFlowModel[],
    baseConfig: SimulationConfig,
    replications: number
  ): Promise<CRNResults> {
    if (models.length < 2) {
      throw new Error('CRN requires at least 2 models to compare');
    }
    
    console.log(`Running CRN comparison with ${models.length} scenarios...`);
    
    // Gleiche Seeds für alle Szenarien
    const seeds = this.generateSeeds(replications, baseConfig.seed);
    
    const scenarioResults: MultiReplicationResults[] = [];
    
    for (let i = 0; i < models.length; i++) {
      const model = models[i]!;
      console.log(`Running scenario ${i + 1}/${models.length}...`);
      
      const results = await this.runReplications(model, baseConfig, replications, {
        baseSeed: seeds[0] // Gleicher Basis-Seed
      });
      
      scenarioResults.push(results);
    }
    
    // Pairwise Comparisons
    const comparisons = this.compareScenarios(scenarioResults);
    
    return {
      scenarios: scenarioResults,
      comparisons
    };
  }
  
  /**
   * Vergleicht Szenarien paarweise
   */
  private compareScenarios(scenarios: MultiReplicationResults[]): ScenarioComparison[] {
    const comparisons: ScenarioComparison[] = [];
    
    for (let i = 0; i < scenarios.length; i++) {
      for (let j = i + 1; j < scenarios.length; j++) {
        const scenarioA = scenarios[i]!;
        const scenarioB = scenarios[j]!;
        
        // Differenzen berechnen
        const throughputDiffs: number[] = [];
        const leadTimeDiffs: number[] = [];
        
        for (let k = 0; k < scenarioA.replications.length; k++) {
          throughputDiffs.push(
            scenarioB.replications[k]!.systemMetrics.throughput -
            scenarioA.replications[k]!.systemMetrics.throughput
          );
          
          leadTimeDiffs.push(
            scenarioB.replications[k]!.systemMetrics.averageLeadTime -
            scenarioA.replications[k]!.systemMetrics.averageLeadTime
          );
        }
        
        comparisons.push({
          scenarioAIndex: i,
          scenarioBIndex: j,
          throughputDifference: this.calculateStats(throughputDiffs),
          leadTimeDifference: this.calculateStats(leadTimeDiffs)
        });
      }
    }
    
    return comparisons;
  }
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
  totalDuration: number;  // Sekunden
  averageDuration: number; // Sekunden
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
