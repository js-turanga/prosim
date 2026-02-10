/**
 * Flow Types
 */

export interface Flow {
  id: string;
  fromStage: string;
  toStage: string;
  condition?: FlowCondition;
  transportStage?: string;
}

export interface FlowCondition {
  expression: string;
}

/**
 * Preemption Types - Re-exported from preemption.types.ts
 */

export { 
  PreemptionPolicy,
  PreemptionMode,
  PreemptionTrigger,
  PreemptabilityCheck,
  PreemptionAction,
  InterruptTrigger,
  InterruptTriggerType
} from './preemption.types';

export interface TriggerCondition {
  expression?: string;
  evaluationFrequency?: number;
}

export interface InterruptSource {
  sourceType: string;
  sourceId: string;
  interruptData?: Record<string, any>;
}

/**
 * Reprioritization Types - Re-exported from reprioritization.types.ts
 */

export {
  ReprioritizationPolicy,
  ReprioritizationAlgorithm,
  ReprioritizationTrigger,
  ReprioritizationTriggerType,
  ThrottlingPolicy,
  PriorityFunction
} from './reprioritization.types';

export interface PriorityFactor {
  name: string;
  weight: number;
  evaluator?: string;
}

/**
 * Simulation Types
 */

export interface SimulationConfig {
  warmupPeriod: number;
  runDuration: number;
  replications: number;
  randomSeed?: number;
  timeUnit?: 'milliseconds' | 'seconds' | 'minutes' | 'hours' | 'days';
}

export interface ArrivalConfig {
  flow: string;
  distributionType: import('./distribution.types').DistributionType;
  parameters: import('./distribution.types').DistributionParameters;
  arrivalPattern?: ArrivalPattern[];
  entityAttributes?: Map<string, import('./distribution.types').AttributeDistribution>;
}

export interface ArrivalPattern {
  timeRange?: string;
  daysOfWeek?: import('./resource.types').DayOfWeek[];
  multiplier: number;
}

export interface SimulationResults {
  systemMetrics: SystemMetrics;
  stageMetrics: Map<string, import('./stage.types').StageMetrics>;
  queueMetrics: Map<string, import('./stage.types').QueueMetrics>;
  resourceMetrics: Map<string, import('./resource.types').ResourceMetrics>;
  entities: import('./entity.types').Entity[];
  replicationResults?: ReplicationResults[];
}

export interface ReplicationResults {
  replicationNumber: number;
  systemMetrics: SystemMetrics;
  randomSeed: number;
}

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

/**
 * TOC Types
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

export interface BufferManagementAction {
  timestamp: number;
  zone: string;
  action: string;
  reason: string;
}

export interface RopeReleasePolicy {
  releaseStrategy: string;
  maxReleaseRate?: number;
  condition?: TriggerCondition;
  releaseInterval?: number;
}

/**
 * Model Types
 */

export interface ProcessFlowModel {
  name: string;
  description?: string;
  processes: Process[];
  resources: import('./resource.types').Resource[];
  arrivals: ArrivalConfig[];
  constraints?: SystemConstraint[];
  preemptionHierarchy?: PreemptionHierarchy[];
  simulation: SimulationConfig;
}

export interface Process {
  id: string;
  name: string;
  type: string;
  stages: import('./stage.types').Stage[];
  flows: Flow[];
}

export interface PreemptionHierarchy {
  flowId: string;
  priority: number;
}
