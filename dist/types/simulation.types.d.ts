/**
 * Simulation Types - Configuration and Results
 */
import type { SystemMetrics } from './metrics.types';
import type { StageMetrics, QueueMetrics } from './stage.types';
import type { ResourceMetrics } from './resource.types';
import type { Entity } from './entity.types';
import type { DistributionType, DistributionParameters, AttributeDistribution } from './distribution.types';
import type { DayOfWeek } from './resource.types';
import type { TriggerCondition } from './toc.types';
/**
 * Simulation Configuration
 */
export interface SimulationConfig {
    warmupPeriod: number;
    runDuration: number;
    replications: number;
    randomSeed?: number;
    seed?: number;
    timeUnit?: 'milliseconds' | 'seconds' | 'minutes' | 'hours' | 'days';
    metricsCollectionInterval?: number;
}
/**
 * Arrival Configuration
 */
export interface ArrivalConfig {
    flow: string;
    distributionType: DistributionType;
    parameters: DistributionParameters;
    arrivalPattern?: ArrivalPattern[];
    entityAttributes?: Map<string, AttributeDistribution>;
    maxArrivals?: number;
}
/**
 * Arrival Pattern
 */
export interface ArrivalPattern {
    timeRange?: string;
    daysOfWeek?: DayOfWeek[];
    multiplier: number;
}
/**
 * Simulation Results
 */
export interface SimulationResults {
    systemMetrics: SystemMetrics;
    stageMetrics: Map<string, StageMetrics>;
    queueMetrics: Map<string, QueueMetrics>;
    resourceMetrics: Map<string, ResourceMetrics>;
    entities: Entity[];
    replicationResults?: ReplicationResults[];
    completedEntities?: Entity[];
    simulationDuration?: number;
    warmupDuration?: number;
    totalEvents?: number;
    samples?: MetricsSample[];
    seed?: number;
}
/**
 * Metrics Sample
 */
export interface MetricsSample {
    timestamp: number;
    systemMetrics: SystemMetrics;
    stageMetrics?: Map<string, StageMetrics>;
    queueMetrics?: Map<string, QueueMetrics>;
}
/**
 * Replication Results
 */
export interface ReplicationResults {
    replicationNumber: number;
    systemMetrics: SystemMetrics;
    randomSeed: number;
}
/**
 * System Constraint (TOC)
 */
export interface SystemConstraint {
    stageId: string;
    utilizationRate: number;
    capacity: number;
    currentLoad: number;
    bufferSize: number;
    protectionTime: number;
    name?: string;
    constraintType?: string;
    constrainedStage?: string;
    description?: string;
    thresholds?: {
        warning?: number;
        critical?: number;
    };
    constraintBuffer?: ConstraintBuffer;
    ropeReleasePolicy?: RopeReleasePolicy;
}
/**
 * Constraint Buffer
 */
export interface ConstraintBuffer {
    id: string;
    constraintStageId: string;
    targetLevel: number;
    currentLevel: number;
    redZone: number;
    yellowZone: number;
    greenZone: number;
    penetrationFrequency: number;
    averageRecoveryTime: number;
    managementActions: BufferManagementAction[];
    bufferTime?: number;
    bufferStatus?: 'GREEN' | 'YELLOW' | 'RED';
}
/**
 * Buffer Management Action
 */
export interface BufferManagementAction {
    timestamp: number;
    zone: string;
    action: string;
    reason: string;
}
/**
 * Rope Release Policy
 */
export interface RopeReleasePolicy {
    releaseStrategy: string;
    maxReleaseRate?: number;
    condition?: TriggerCondition;
    releaseInterval?: number;
}
//# sourceMappingURL=simulation.types.d.ts.map