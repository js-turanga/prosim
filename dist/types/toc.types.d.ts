/**
 * Theory of Constraints (TOC) Types
 */
/**
 * Trigger Condition
 */
export interface TriggerCondition {
    expression?: string;
    evaluationFrequency?: number;
}
/**
 * Interrupt Source
 */
export interface InterruptSource {
    sourceType: string;
    sourceId: string;
    interruptData?: Record<string, any>;
}
/**
 * Priority Factor
 */
export interface PriorityFactor {
    name: string;
    weight: number;
    evaluator?: string;
}
//# sourceMappingURL=toc.types.d.ts.map