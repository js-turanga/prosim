/**
 * Flow Manager
 * 
 * Verwaltet Flows zwischen Stages und evaluiert Routing-Bedingungen.
 */

import { Flow, FlowCondition } from '../types/flow.types';
import { Entity } from '../entities/Entity';
import { Stage } from '../stages/Stage';

export class FlowManager {
  private flows: Map<string, Flow> = new Map();
  private flowsBySource: Map<string, Flow[]> = new Map();
  
  /**
   * Fügt einen Flow hinzu
   */
  addFlow(flow: Flow): void {
    this.flows.set(flow.id, flow);
    
    // Nach Source-Stage indexieren
    if (!this.flowsBySource.has(flow.fromStage)) {
      this.flowsBySource.set(flow.fromStage, []);
    }
    this.flowsBySource.get(flow.fromStage)!.push(flow);
  }
  
  /**
   * Fügt mehrere Flows hinzu
   */
  addFlows(flows: Flow[]): void {
    for (const flow of flows) {
      this.addFlow(flow);
    }
  }
  
  /**
   * Findet den nächsten Flow für eine Entity von einer Stage
   */
  findNextFlow(entity: Entity, fromStageId: string): Flow | null {
    const candidateFlows = this.flowsBySource.get(fromStageId);
    
    if (!candidateFlows || candidateFlows.length === 0) {
      return null;
    }
    
    // Flows nach Bedingungen filtern
    for (const flow of candidateFlows) {
      if (this.evaluateCondition(flow.condition, entity)) {
        return flow;
      }
    }
    
    // Kein Flow matched
    return null;
  }
  
  /**
   * Gibt alle möglichen nächsten Stages zurück
   */
  getPossibleNextStages(fromStageId: string): string[] {
    const flows = this.flowsBySource.get(fromStageId) || [];
    return flows.map(f => f.toStage);
  }
  
  /**
   * Evaluiert eine Flow-Bedingung
   */
  evaluateCondition(condition: FlowCondition | undefined, entity: Entity): boolean {
    if (!condition || !condition.expression) {
      return true; // Keine Bedingung = immer wahr
    }
    
    try {
      return this.evaluateExpression(condition.expression, entity);
    } catch (error) {
      console.warn(`Failed to evaluate condition: ${condition.expression}`, error);
      return false;
    }
  }
  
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
  private evaluateExpression(expression: string, entity: Entity): boolean {
    // Normalisiere Expression
    const normalized = expression.trim();
    
    // Logische Operatoren
    if (normalized.includes(' AND ')) {
      const parts = normalized.split(' AND ');
      return parts.every(part => this.evaluateExpression(part.trim(), entity));
    }
    
    if (normalized.includes(' OR ')) {
      const parts = normalized.split(' OR ');
      return parts.some(part => this.evaluateExpression(part.trim(), entity));
    }
    
    // Einfache Vergleiche
    // WICHTIG: Längere Operatoren (<=, >=, !=, ==) ZUERST damit sie vor < und > gematched werden
    const comparisonMatch = normalized.match(/(.+?)\s*(==|!=|<=|>=|<|>)\s*(.+)/);
    
    if (!comparisonMatch) {
      console.warn(`Cannot parse expression: ${normalized}`);
      return false;
    }
    
    const [, leftSide, operator, rightSide] = comparisonMatch;
    
    // Werte extrahieren
    const leftValue = this.extractValue(leftSide!.trim(), entity);
    const rightValue = this.parseValue(rightSide!.trim());
    
    // Vergleich durchführen
    return this.compare(leftValue, operator!, rightValue);
  }
  
  /**
   * Extrahiert einen Wert aus der Entity
   */
  private extractValue(path: string, entity: Entity): any {
    // entity.priority
    if (path === 'entity.priority') {
      return entity.priority;
    }
    
    // entity.arrivalTime
    if (path === 'entity.arrivalTime') {
      return entity.arrivalTime;
    }
    
    // entity.dueDate
    if (path === 'entity.dueDate') {
      return entity.dueDate;
    }
    
    // entity.attributes.X
    const attrMatch = path.match(/^entity\.attributes\.(.+)$/);
    if (attrMatch) {
      const attrName = attrMatch[1]!;
      return entity.getAttribute(attrName);
    }
    
    // entity.type
    if (path === 'entity.type') {
      return entity.type;
    }
    
    // Wenn nichts matched, throw error statt undefined
    throw new Error(`Unknown path: ${path}`);
  }
  
  /**
   * Parst einen Wert aus einem String
   */
  private parseValue(value: string): any {
    // String in Anführungszeichen
    if (value.startsWith('"') && value.endsWith('"')) {
      return value.slice(1, -1);
    }
    if (value.startsWith("'") && value.endsWith("'")) {
      return value.slice(1, -1);
    }
    
    // Boolean
    if (value === 'true') return true;
    if (value === 'false') return false;
    
    // Number
    if (!isNaN(Number(value))) {
      return Number(value);
    }
    
    // Als String zurückgeben
    return value;
  }
  
  /**
   * Vergleicht zwei Werte
   */
  private compare(left: any, operator: string, right: any): boolean {
    switch (operator) {
      case '==':
        return left == right;
      case '!=':
        return left != right;
      case '<':
        return Number(left) < Number(right);
      case '>':
        return Number(left) > Number(right);
      case '<=':
        return Number(left) <= Number(right);
      case '>=':
        return Number(left) >= Number(right);
      default:
        return false;
    }
  }
  
  /**
   * Validiert einen Flow
   */
  static validateFlow(flow: Flow, stages: Map<string, Stage>): boolean {
    // From-Stage existiert?
    if (!stages.has(flow.fromStage)) {
      throw new Error(`Flow ${flow.id}: fromStage ${flow.fromStage} does not exist`);
    }
    
    // To-Stage existiert?
    if (!stages.has(flow.toStage)) {
      throw new Error(`Flow ${flow.id}: toStage ${flow.toStage} does not exist`);
    }
    
    // Keine Zyklen auf gleicher Stage
    if (flow.fromStage === flow.toStage) {
      console.warn(`Flow ${flow.id}: from and to are the same stage (rework loop)`);
    }
    
    return true;
  }
  
  /**
   * Findet Zyklen im Flow-Graph
   */
  findCycles(): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const dfs = (stageId: string, path: string[]): void => {
      visited.add(stageId);
      recursionStack.add(stageId);
      path.push(stageId);
      
      const flows = this.flowsBySource.get(stageId) || [];
      
      for (const flow of flows) {
        if (!visited.has(flow.toStage)) {
          dfs(flow.toStage, [...path]);
        } else if (recursionStack.has(flow.toStage)) {
          // Zyklus gefunden
          const cycleStart = path.indexOf(flow.toStage);
          const cycle = path.slice(cycleStart);
          cycle.push(flow.toStage);
          cycles.push(cycle);
        }
      }
      
      recursionStack.delete(stageId);
    };
    
    // Alle Stages durchlaufen
    for (const stageId of this.flowsBySource.keys()) {
      if (!visited.has(stageId)) {
        dfs(stageId, []);
      }
    }
    
    return cycles;
  }
  
  /**
   * Prüft ob Zyklen existieren (boolean)
   */
  detectCycles(): boolean {
    return this.findCycles().length > 0;
  }
  
  /**
   * Validiert ob ein Flow-Pfad existiert
   */
  validateFlowPath(stagePath: string[]): boolean {
    if (stagePath.length < 2) {
      return false;
    }
    
    for (let i = 0; i < stagePath.length - 1; i++) {
      const fromStage = stagePath[i]!; // Non-null assertion - wir wissen index ist valide
      const toStage = stagePath[i + 1]!; // Non-null assertion - wir wissen index ist valide
      
      const flows = this.flowsBySource.get(fromStage) || [];
      const hasFlow = flows.some(f => f.toStage === toStage);
      
      if (!hasFlow) {
        return false;
      }
    }
    
    return true;
  }
  
  /**
   * Gibt alle Flows zurück
   */
  getAllFlows(): Flow[] {
    return Array.from(this.flows.values());
  }
  
  /**
   * Gibt Flows von einer Stage zurück
   */
  getFlowsFrom(stageId: string): Flow[] {
    return this.flowsBySource.get(stageId) || [];
  }
  
  /**
   * Gibt einen Flow anhand ID zurück
   */
  getFlow(flowId: string): Flow | null {
    return this.flows.get(flowId) || null;
  }
  
  /**
   * Prüft ob eine Stage Outgoing-Flows hat
   */
  hasOutgoingFlows(stageId: string): boolean {
    const flows = this.flowsBySource.get(stageId);
    return flows !== undefined && flows.length > 0;
  }
  
  /**
   * Gibt Statistiken zurück
   */
  getStatistics(): FlowStatistics {
    const totalFlows = this.flows.size;
    const conditionalFlows = Array.from(this.flows.values()).filter(f => f.condition).length;
    const cycles = this.findCycles();
    
    // Berechne unique stages (from + to)
    const allStages = new Set<string>();
    for (const flow of this.flows.values()) {
      allStages.add(flow.fromStage);
      allStages.add(flow.toStage);
    }
    
    return {
      totalFlows,
      conditionalFlows,
      unconditionalFlows: totalFlows - conditionalFlows,
      cycles: cycles.length,
      stagesWithFlows: this.flowsBySource.size,
      uniqueStages: allStages.size
    };
  }
  
  /**
   * Leert alle Flows
   */
  clear(): void {
    this.flows.clear();
    this.flowsBySource.clear();
  }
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
  uniqueStages: number;  // Total unique stages (from + to)
}
