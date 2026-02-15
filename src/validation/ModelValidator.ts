/**
 * Model Validator
 * 
 * Validiert Process Flow Models auf Konsistenz und Vollständigkeit.
 */

import { ProcessFlowModel, Process } from '../types/all-types';
import { Stage } from '../types/stage.types';
import { Flow } from '../types/flow.types';
import { Resource } from '../types/resource.types';

export class ModelValidator {
  private errors: ValidationError[] = [];
  private warnings: ValidationWarning[] = [];
  
  /**
   * Validiert ein vollständiges Model
   */
  validate(model: ProcessFlowModel): ValidationResult {
    this.errors = [];
    this.warnings = [];
    
    // Basis-Validierungen
    this.validateBasicStructure(model);
    
    // Processes validieren
    for (const process of model.processes) {
      this.validateProcess(process, model);
    }
    
    // Stages validieren
    if (model.stages) {
      for (const stage of model.stages) {
        this.validateStage(stage, model);
      }
    }
    
    // Flows validieren
    if (model.flows) {
      for (const flow of model.flows) {
        this.validateFlow(flow, model);
      }
    }
    
    // Resources validieren
    for (const resource of model.resources) {
      this.validateResource(resource);
    }
    
    // Globale Konsistenz-Checks
    this.validateGlobalConsistency(model);
    
    return {
      valid: this.errors.length === 0,
      errors: this.errors,
      warnings: this.warnings
    };
  }
  
  /**
   * Validiert Basis-Struktur
   */
  private validateBasicStructure(model: ProcessFlowModel): void {
    if (!model.id || model.id.trim() === '') {
      this.addError('MODEL_ID_MISSING', 'Model must have an ID');
    }
    
    if (!model.name || model.name.trim() === '') {
      this.addError('MODEL_NAME_MISSING', 'Model must have a name');
    }
    
    if (!model.processes || model.processes.length === 0) {
      this.addError('NO_PROCESSES', 'Model must have at least one process');
    }
    
    if (!model.stages || model.stages.length === 0) {
      this.addError('NO_STAGES', 'Model must have at least one stage');
    }
  }
  
  /**
   * Validiert einen Process
   */
  private validateProcess(process: Process, model: ProcessFlowModel): void {
    const context = `Process ${process.id}`;
    
    if (!process.id || process.id.trim() === '') {
      this.addError('PROCESS_ID_MISSING', 'Process must have an ID', context);
    }
    
    if (!process.name) {
      this.addError('PROCESS_NAME_MISSING', 'Process must have a name', context);
    }
    
    // Entry Stage existiert?
    if (process.entryStage) {
      const entryStage = model.stages?.find(s => s.id === process.entryStage);
      if (!entryStage) {
        this.addError(
          'ENTRY_STAGE_NOT_FOUND',
          `Entry stage ${process.entryStage} not found`,
          context
        );
      }
    } else {
      this.addWarning(
        'NO_ENTRY_STAGE',
        'Process has no entry stage defined',
        context
      );
    }
    
    // Arrival-Konfiguration
    if (!process.arrivalConfig) {
      this.addWarning('NO_ARRIVAL_CONFIG', 'Process has no arrival configuration', context);
    } else {
      this.validateArrivalConfig(process.arrivalConfig, context);
    }
  }
  
  /**
   * Validiert Arrival-Konfiguration
   */
  private validateArrivalConfig(config: any, context: string): void {
    if (!config.distribution) {
      this.addError('NO_ARRIVAL_DISTRIBUTION', 'Arrival config must have a distribution', context);
    }
    
    if (config.maxArrivals !== undefined && config.maxArrivals <= 0) {
      this.addError('INVALID_MAX_ARRIVALS', 'Max arrivals must be positive', context);
    }
  }
  
  /**
   * Validiert eine Stage
   */
  private validateStage(stage: Stage, model: ProcessFlowModel): void {
    const context = `Stage ${stage.id}`;
    
    if (!stage.id || stage.id.trim() === '') {
      this.addError('STAGE_ID_MISSING', 'Stage must have an ID', context);
    }
    
    if (!stage.name) {
      this.addError('STAGE_NAME_MISSING', 'Stage must have a name', context);
    }
    
    if (!stage.type) {
      this.addError('STAGE_TYPE_MISSING', 'Stage must have a type', context);
    }
    
    // Capacity
    if (stage.capacity <= 0) {
      this.addError('INVALID_CAPACITY', 'Stage capacity must be positive', context);
    }
    
    // Queues
    if (!stage.inputQueue) {
      this.addError('NO_INPUT_QUEUE', 'Stage must have an input queue', context);
    }
    
    if (!stage.outputQueue) {
      this.addError('NO_OUTPUT_QUEUE', 'Stage must have an output queue', context);
    }
    
    // Atomic vs Composite
    if (stage.isComposite) {
      this.validateCompositeStage(stage, model, context);
    } else {
      this.validateAtomicStage(stage, model, context);
    }
    
    // WIP Limit
    if (stage.wipLimit !== undefined && stage.wipLimit <= 0) {
      this.addError('INVALID_WIP_LIMIT', 'WIP limit must be positive', context);
    }
    
    // Resources
    for (const req of stage.requiredResources) {
      this.validateResourceRequirement(req, model, context);
    }
  }
  
  /**
   * Validiert Composite Stage
   */
  private validateCompositeStage(stage: Stage, model: ProcessFlowModel, context: string): void {
    if (!stage.childStages || stage.childStages.length === 0) {
      this.addError('COMPOSITE_NO_CHILDREN', 'Composite stage must have child stages', context);
    }
    
    // Children existieren?
    for (const childId of stage.childStages) {
      const child = model.stages?.find(s => s.id === childId);
      if (!child) {
        this.addError(
          'CHILD_STAGE_NOT_FOUND',
          `Child stage ${childId} not found`,
          context
        );
      } else if (child.parentStage !== stage.id) {
        this.addWarning(
          'CHILD_PARENT_MISMATCH',
          `Child ${childId} does not reference parent ${stage.id}`,
          context
        );
      }
    }
  }
  
  /**
   * Validiert Atomic Stage
   */
  private validateAtomicStage(stage: Stage, model: ProcessFlowModel, context: string): void {
    if (!stage.processingTime) {
      this.addError('NO_PROCESSING_TIME', 'Atomic stage must have processing time', context);
    }
    
    if (stage.childStages && stage.childStages.length > 0) {
      this.addWarning(
        'ATOMIC_HAS_CHILDREN',
        'Atomic stage should not have child stages',
        context
      );
    }
  }
  
  /**
   * Validiert Resource-Requirement
   */
  private validateResourceRequirement(
    requirement: any,
    model: ProcessFlowModel,
    context: string
  ): void {
    if (!requirement.resourceType && !requirement.resourceId) {
      this.addError(
        'RESOURCE_REQ_NO_TYPE_OR_ID',
        'Resource requirement must have resourceType or resourceId',
        context
      );
    }
    
    if (requirement.quantity <= 0) {
      this.addError('INVALID_RESOURCE_QUANTITY', 'Resource quantity must be positive', context);
    }
    
    // Ressource existiert?
    if (requirement.resourceId) {
      const resource = model.resources.find(r => r.id === requirement.resourceId);
      if (!resource) {
        this.addError(
          'RESOURCE_NOT_FOUND',
          `Resource ${requirement.resourceId} not found`,
          context
        );
      }
    }
  }
  
  /**
   * Validiert einen Flow
   */
  private validateFlow(flow: Flow, model: ProcessFlowModel): void {
    const context = `Flow ${flow.id}`;
    
    if (!flow.id) {
      this.addError('FLOW_ID_MISSING', 'Flow must have an ID', context);
    }
    
    if (!flow.fromStage || !flow.toStage) {
      this.addError('FLOW_MISSING_STAGES', 'Flow must have fromStage and toStage', context);
    }
    
    // From-Stage existiert?
    const fromStage = model.stages?.find(s => s.id === flow.fromStage);
    if (!fromStage) {
      this.addError('FLOW_FROM_STAGE_NOT_FOUND', `From stage ${flow.fromStage} not found`, context);
    }
    
    // To-Stage existiert?
    const toStage = model.stages?.find(s => s.id === flow.toStage);
    if (!toStage) {
      this.addError('FLOW_TO_STAGE_NOT_FOUND', `To stage ${flow.toStage} not found`, context);
    }
    
    // Self-Loop?
    if (flow.fromStage === flow.toStage) {
      this.addWarning('FLOW_SELF_LOOP', 'Flow creates a self-loop (rework)', context);
    }
  }
  
  /**
   * Validiert eine Resource
   */
  private validateResource(resource: Resource): void {
    const context = `Resource ${resource.id}`;
    
    if (!resource.id) {
      this.addError('RESOURCE_ID_MISSING', 'Resource must have an ID', context);
    }
    
    if (!resource.type) {
      this.addError('RESOURCE_TYPE_MISSING', 'Resource must have a type', context);
    }
    
    if (resource.capacity <= 0) {
      this.addError('INVALID_RESOURCE_CAPACITY', 'Resource capacity must be positive', context);
    }
  }
  
  /**
   * Validiert globale Konsistenz
   */
  private validateGlobalConsistency(model: ProcessFlowModel): void {
    // Zyklus-Detektion in Flows
    const cycles = this.detectCycles(model);
    if (cycles.length > 0) {
      this.addWarning(
        'FLOW_CYCLES_DETECTED',
        `${cycles.length} cycle(s) detected in flows (may be intentional rework loops)`,
        'Global'
      );
    }
    
    // Unreachable Stages
    const unreachable = this.findUnreachableStages(model);
    if (unreachable.length > 0) {
      this.addWarning(
        'UNREACHABLE_STAGES',
        `${unreachable.length} stage(s) are unreachable: ${unreachable.join(', ')}`,
        'Global'
      );
    }
    
    // Dead-End Stages (keine Outgoing Flows)
    const deadEnds = this.findDeadEndStages(model);
    if (deadEnds.length > 0) {
      this.addWarning(
        'DEAD_END_STAGES',
        `${deadEnds.length} stage(s) have no outgoing flows: ${deadEnds.join(', ')}`,
        'Global'
      );
    }
    
    // Ressourcen-Konflikte
    this.detectResourceConflicts(model);
  }
  
  /**
   * Detektiert Zyklen
   */
  private detectCycles(model: ProcessFlowModel): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    if (!model.flows || !model.stages) return cycles;
    
    const flowsByFrom = new Map<string, Flow[]>();
    for (const flow of model.flows) {
      if (!flowsByFrom.has(flow.fromStage)) {
        flowsByFrom.set(flow.fromStage, []);
      }
      flowsByFrom.get(flow.fromStage)!.push(flow);
    }
    
    const dfs = (stageId: string, path: string[]): void => {
      visited.add(stageId);
      recursionStack.add(stageId);
      path.push(stageId);
      
      const flows = flowsByFrom.get(stageId) || [];
      
      for (const flow of flows) {
        if (!visited.has(flow.toStage)) {
          dfs(flow.toStage, [...path]);
        } else if (recursionStack.has(flow.toStage)) {
          const cycleStart = path.indexOf(flow.toStage);
          const cycle = path.slice(cycleStart);
          cycle.push(flow.toStage);
          cycles.push(cycle);
        }
      }
      
      recursionStack.delete(stageId);
    };
    
    for (const stage of model.stages) {
      if (!visited.has(stage.id)) {
        dfs(stage.id, []);
      }
    }
    
    return cycles;
  }
  
  /**
   * Findet unerreichbare Stages
   */
  private findUnreachableStages(model: ProcessFlowModel): string[] {
    const reachable = new Set<string>();
    
    if (!model.stages || !model.flows) return [];
    
    // Entry Stages sind per Definition erreichbar
    for (const process of model.processes) {
      if (process.entryStage) {
        reachable.add(process.entryStage);
      }
    }
    
    // BFS von Entry Stages
    const queue = Array.from(reachable);
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      
      for (const flow of model.flows) {
        if (flow.fromStage === current && !reachable.has(flow.toStage)) {
          reachable.add(flow.toStage);
          queue.push(flow.toStage);
        }
      }
    }
    
    // Unreachable = Alle Stages - Reachable
    const unreachable: string[] = [];
    for (const stage of model.stages) {
      if (!reachable.has(stage.id)) {
        unreachable.push(stage.id);
      }
    }
    
    return unreachable;
  }
  
  /**
   * Findet Dead-End Stages
   */
  private findDeadEndStages(model: ProcessFlowModel): string[] {
    const stagesWithOutgoingFlows = new Set<string>();
    
    if (!model.stages || !model.flows) return [];
    
    for (const flow of model.flows) {
      stagesWithOutgoingFlows.add(flow.fromStage);
    }
    
    const deadEnds: string[] = [];
    for (const stage of model.stages) {
      if (!stagesWithOutgoingFlows.has(stage.id)) {
        deadEnds.push(stage.id);
      }
    }
    
    return deadEnds;
  }
  
  /**
   * Detektiert Ressourcen-Konflikte
   */
  private detectResourceConflicts(model: ProcessFlowModel): void {
    // TODO: Implementieren - prüfe auf Deadlock-Risiken
  }
  
  /**
   * Fügt einen Fehler hinzu
   */
  private addError(code: string, message: string, context?: string): void {
    this.errors.push({ code, message, context });
  }
  
  /**
   * Fügt eine Warnung hinzu
   */
  private addWarning(code: string, message: string, context?: string): void {
    this.warnings.push({ code, message, context });
  }
}

/**
 * Validation Result
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

/**
 * Validation Error
 */
export interface ValidationError {
  code: string;
  message: string;
  context?: string;
}

/**
 * Validation Warning
 */
export interface ValidationWarning {
  code: string;
  message: string;
  context?: string;
}
