/**
 * Flow Types - Verbindungen zwischen Stages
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
//# sourceMappingURL=flow.types.d.ts.map