/**
 * Flow Manager
 *
 * Verwaltet Flows zwischen Stages und evaluiert Routing-Bedingungen.
 */
import { Flow, FlowCondition } from '../types/flow.types';
import { Entity } from '../entities/Entity';
import { Stage } from '../stages/Stage';
export declare class FlowManager {
    private flows;
    private flowsBySource;
    /**
     * Fügt einen Flow hinzu
     */
    addFlow(flow: Flow): void;
    /**
     * Fügt mehrere Flows hinzu
     */
    addFlows(flows: Flow[]): void;
    /**
     * Findet den nächsten Flow für eine Entity von einer Stage
     */
    findNextFlow(entity: Entity, fromStageId: string): Flow | null;
    /**
     * Gibt alle möglichen nächsten Stages zurück
     */
    getPossibleNextStages(fromStageId: string): string[];
    /**
     * Evaluiert eine Flow-Bedingung
     */
    evaluateCondition(condition: FlowCondition | undefined, entity: Entity): boolean;
    /**
     * Evaluiert eine Expression
     *
     * Vereinfachte Expression-Evaluation.
     * Unterstützt:
     * - entity.attributes.X == Y
     * - entity.priority >= N
     * - entity.attributes.X != Y
     * - Logische Operatoren: AND, OR
     */
    private evaluateExpression;
    /**
     * Extrahiert einen Wert aus der Entity
     */
    private extractValue;
    /**
     * Parst einen Wert aus einem String
     */
    private parseValue;
    /**
     * Vergleicht zwei Werte
     */
    private compare;
    /**
     * Validiert einen Flow
     */
    static validateFlow(flow: Flow, stages: Map<string, Stage>): boolean;
    /**
     * Findet Zyklen im Flow-Graph
     */
    findCycles(): string[][];
    /**
     * Prüft ob Zyklen existieren (boolean)
     */
    detectCycles(): boolean;
    /**
     * Validiert ob ein Flow-Pfad existiert
     */
    validateFlowPath(stagePath: string[]): boolean;
    /**
     * Gibt alle Flows zurück
     */
    getAllFlows(): Flow[];
    /**
     * Gibt Flows von einer Stage zurück
     */
    getFlowsFrom(stageId: string): Flow[];
    /**
     * Gibt einen Flow anhand ID zurück
     */
    getFlow(flowId: string): Flow | null;
    /**
     * Prüft ob eine Stage Outgoing-Flows hat
     */
    hasOutgoingFlows(stageId: string): boolean;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): FlowStatistics;
    /**
     * Leert alle Flows
     */
    clear(): void;
}
/**
 * Flow-Statistiken
 */
export interface FlowStatistics {
    totalFlows: number;
    conditionalFlows: number;
    unconditionalFlows: number;
    cycles: number;
    stagesWithFlows: number;
    uniqueStages: number;
}
//# sourceMappingURL=FlowManager.d.ts.map