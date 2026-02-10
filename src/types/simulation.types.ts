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