/**
 * Model Types - Process Flow Model Definitions
 */
import type { Stage } from './stage.types';
import type { Flow } from './flow.types';
import type { Resource } from './resource.types';
import type { SimulationConfig, ArrivalConfig, SystemConstraint } from './simulation.types';
/**
 * Complete Process Flow Model
 */
export interface ProcessFlowModel {
    id?: string;
    name: string;
    description?: string;
    version?: string;
    processes: Process[];
    resources: Resource[];
    arrivals: ArrivalConfig[];
    constraints?: SystemConstraint[];
    simulation: SimulationConfig;
    stages?: Stage[];
    flows?: Flow[];
    systemConstraints?: SystemConstraint[];
    preemptionHierarchy?: PreemptionHierarchy[];
}
/**
 * Process Definition
 */
export interface Process {
    id: string;
    name: string;
    type: string;
    stages: Stage[];
    flows: Flow[];
    entryStage?: string;
    arrivalConfig?: ArrivalConfig;
    entityType?: string;
    maxConcurrent?: number;
}
/**
 * Preemption Hierarchy
 */
export interface PreemptionHierarchy {
    flowId: string;
    priority: number;
}
//# sourceMappingURL=model.types.d.ts.map