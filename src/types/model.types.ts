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