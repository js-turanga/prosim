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
 * Preemption Types
 */
export interface PreemptionPolicy {
    enabled: boolean;
    preemptionMode: PreemptionMode;
    preemptionRules: PreemptionRule[];
    contextSwitchTime: import('./distribution.types').TimeDistribution;
    contextSwitchResources?: import('./resource.types').ResourceRequirement[];
    resumptionPenalty: number;
    maxInterruptsPerEntity?: number;
    cooldownPeriod?: number;
    timeSlice?: number;
}
export declare enum PreemptionMode {
    NONE = "NONE",
    PRIORITY_BASED = "PRIORITY_BASED",
    CLASS_OF_SERVICE = "CLASS_OF_SERVICE",
    RESOURCE_REALLOCATION = "RESOURCE_REALLOCATION",
    EMERGENCY_ONLY = "EMERGENCY_ONLY",
    TIME_SLICING = "TIME_SLICING",
    CUSTOM = "CUSTOM"
}
export interface PreemptionRule {
    name: string;
    triggerCondition: string;
    canPreemptCondition: string;
    actionOnPreemption: PreemptionAction;
    priority: number;
}
export declare enum PreemptionAction {
    PREEMPT_AND_REQUEUE = "PREEMPT_AND_REQUEUE",
    PREEMPT_AND_HOLD = "PREEMPT_AND_HOLD",
    PREEMPT_AND_DEPRIORITIZE = "PREEMPT_AND_DEPRIORITIZE",
    ABORT_AND_RESTART = "ABORT_AND_RESTART",
    SAVE_STATE_AND_RESUME = "SAVE_STATE_AND_RESUME"
}
export interface InterruptTrigger {
    triggerType: InterruptTriggerType;
    enabled: boolean;
    probability?: number;
    condition?: TriggerCondition;
    interruptSource?: InterruptSource;
}
export declare enum InterruptTriggerType {
    HIGH_PRIORITY_ARRIVAL = "HIGH_PRIORITY_ARRIVAL",
    RESOURCE_EMERGENCY = "RESOURCE_EMERGENCY",
    EXTERNAL_EVENT = "EXTERNAL_EVENT",
    DEADLINE_PROXIMITY = "DEADLINE_PROXIMITY",
    ESCALATION = "ESCALATION",
    RANDOM_INTERRUPTION = "RANDOM_INTERRUPTION",
    DEPENDENCY_READY = "DEPENDENCY_READY",
    QUALITY_ALERT = "QUALITY_ALERT",
    RESOURCE_FAILURE = "RESOURCE_FAILURE",
    TIME_SLICE_EXPIRY = "TIME_SLICE_EXPIRY"
}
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
 * Reprioritization Types
 */
export interface ReprioritizationPolicy {
    enabled: boolean;
    reprioritizationTime: import('./distribution.types').TimeDistribution;
    requiredResources: import('./resource.types').ResourceRequirement[];
    reprioritizationAlgorithm: ReprioritizationAlgorithm;
    blockingBehavior: 'BLOCKING' | 'NON_BLOCKING' | 'PARTIAL_BLOCKING';
    costPerReprioritization?: number;
}
export interface ReprioritizationAlgorithm {
    algorithmType: string;
    priorityFunction?: PriorityFunction;
    parameters?: Map<string, any>;
    customFunction?: string;
}
export interface PriorityFunction {
    factors: PriorityFactor[];
}
export interface PriorityFactor {
    name: string;
    weight: number;
    evaluator?: string;
}
export interface ReprioritizationTrigger {
    triggerType: ReprioritizationTriggerType;
    enabled: boolean;
    condition?: TriggerCondition;
    throttling?: ThrottlingPolicy;
}
export declare enum ReprioritizationTriggerType {
    ON_ENTITY_ARRIVAL = "ON_ENTITY_ARRIVAL",
    ON_ENTITY_COMPLETION = "ON_ENTITY_COMPLETION",
    ON_PROCESSING_START = "ON_PROCESSING_START",
    ON_QUEUE_THRESHOLD = "ON_QUEUE_THRESHOLD",
    ON_TIME_INTERVAL = "ON_TIME_INTERVAL",
    ON_PRIORITY_CHANGE = "ON_PRIORITY_CHANGE",
    ON_DUE_DATE_PROXIMITY = "ON_DUE_DATE_PROXIMITY",
    ON_EXTERNAL_EVENT = "ON_EXTERNAL_EVENT",
    ON_RESOURCE_AVAILABLE = "ON_RESOURCE_AVAILABLE",
    ON_WIP_CHANGE = "ON_WIP_CHANGE"
}
export interface ThrottlingPolicy {
    minTimeBetweenReprioritizations?: number;
    maxReprioritizationsPerTimeWindow?: number;
    timeWindow?: number;
    hysteresis?: number;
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
    name: string;
    constraintType: string;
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
    bufferTime: number;
    greenZone: number;
    yellowZone: number;
    redZone: number;
    bufferStatus?: 'GREEN' | 'YELLOW' | 'RED';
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
//# sourceMappingURL=all-types.d.ts.map