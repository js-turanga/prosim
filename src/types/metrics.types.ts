/**
 * Metrics Types v2.0
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { Stage } from './stage.types';
import { Resource } from './resource.types';

/**
 * System-weite Metriken
 */
export interface SystemMetrics {
  // Throughput
  throughput: number;                    // Entities/Sekunde
  totalEntitiesCompleted: number;        // Required now
  
  // Time Metrics (alle in SEKUNDEN)
  averageLeadTime: number;
  averageCycleTime: number;
  averageWaitTime: number;               // Required now
  
  // WIP
  totalWIP: number;                      // Required now
  averageWIP: number;                    // Required now
  maxWIP: number;                        // Required now
  
  // Utilization
  systemUtilization: number;             // Required now (0.0 - 1.0)
  resourceUtilization?: Map<string, number>;
  constraintUtilization?: number;
  
  // Cost
  totalCost?: number;
  
  // Reprioritization Metrics
  totalReprioritizations?: number;
  totalReprioritizationTime?: number;
  reprioritizationOverhead?: number;
  reprioritizationCost?: number;
  
  // Preemption/Interrupt Metrics
  totalInterrupts?: number;
  totalContextSwitches?: number;
  totalContextSwitchTime?: number;
  contextSwitchOverhead?: number;
  averageInterruptsPerEntity?: number;
  preemptionRate?: number;
  resumptionDelayAverage?: number;
  averageResumptionDelay?: number;
  
  // Duration
  simulationDuration: number;            // Required now (Sekunden)
  warmupDuration?: number;               // Sekunden
}

/**
 * Metrics Sample (Point-in-time snapshot)
 */
/**
 * Basic Metrics Sample (simplified version)
 */
export interface BasicMetricsSample {
  timestamp: number;                     // Sekunden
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
  
  // Processing
  totalEntitiesProcessed: number;
  totalProcessingTime: number;           // Sekunden
  averageProcessingTime: number;         // Sekunden
  
  // Queue
  totalQueueTime: number;                // Sekunden
  averageQueueTime: number;              // Sekunden
  averageQueueLength: number;
  maxQueueLength: number;
  
  // WIP
  currentWIP: number;
  averageWIP: number;
  maxWIP: number;
  
  // Utilization
  utilizationRate: number;               // 0.0 - 1.0
  
  // Throughput
  throughput: number;                    // Entities/Sekunde
  
  // Blockage
  blocked: boolean;
  blockageCount: number;
  totalBlockageTime: number;             // Sekunden
  
  // Value-Add
  valueAddedTime: number;                // Sekunden
  nonValueAddedTime: number;             // Sekunden
}

/**
 * Resource-spezifische Metriken
 */
export interface ResourceMetrics {
  resourceId: string;
  resourceName: string;
  
  // Allocation
  totalAllocations: number;
  totalReleases: number;
  currentlyAllocated: number;
  
  // Time (alle in SEKUNDEN)
  totalBusyTime: number;
  totalIdleTime: number;
  
  // Utilization
  utilizationRate: number;               // 0.0 - 1.0
  
  // Efficiency
  averageAllocationSize: number;
  averageAllocationDuration: number;     // Sekunden
}

/**
 * Queue-spezifische Metriken
 */
export interface QueueMetrics {
  queueId: string;
  queueName: string;
  
  // Length
  currentLength: number;
  averageLength: number;                 // Time-weighted average
  maxLength: number;
  
  // Time (alle in SEKUNDEN)
  averageWaitTime: number;
  maxWaitTime: number;
  
  // Throughput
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
  averageTransitTime: number;            // Sekunden
}

/**
 * Metriken-Aggregation-Optionen
 */
export interface MetricsAggregationOptions {
  includeWarmup: boolean;
  percentiles: number[];                 // e.g., [50, 90, 95, 99]
  timeWindow?: number;                   // Sekunden - rolling window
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
  percentiles: Map<number, number>;      // percentile -> value
}