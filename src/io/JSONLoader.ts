/**
 * JSON Loader
 * 
 * Lädt Process Flow Models aus JSON-Dateien.
 * JSON ist maschinenlesbar und ideal für programmatischen Zugriff.
 */

import { ProcessFlowModel, Process } from '../types/all-types';
import { Stage } from '../types/stage.types';
import { Flow } from '../types/flow.types';
import { Resource } from '../types/resource.types';

export class JSONLoader {
  /**
   * Lädt ein Model aus JSON-String
   */
  loadFromString(jsonContent: string): ProcessFlowModel {
    try {
      const data = JSON.parse(jsonContent);
      return this.parseJSONToModel(data);
    } catch (error) {
      throw new Error(`Failed to parse JSON: ${error}`);
    }
  }
  
  /**
   * Lädt ein Model aus JSON-Datei (Node.js)
   */
  async loadFromFile(filePath: string): Promise<ProcessFlowModel> {
    // In Node.js würde hier fs.readFile verwendet werden
    throw new Error('File loading requires Node.js fs module');
  }
  
  /**
   * Lädt ein Model aus URL (Browser)
   */
  async loadFromURL(url: string): Promise<ProcessFlowModel> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return this.parseJSONToModel(data);
    } catch (error) {
      throw new Error(`Failed to load from URL: ${error}`);
    }
  }
  
  /**
   * Beispiel JSON-Format
   */
  getExampleJSON(): string {
    const example = {
      id: "software-development-flow",
      name: "Software Development Process",
      version: "1.0.0",
      description: "Agile software development workflow",
      
      processes: [
        {
          id: "feature-process",
          name: "Feature Development",
          entryStage: "backlog",
          arrivalConfig: {
            distribution: {
              type: "EXPONENTIAL",
              parameters: { lambda: 0.1 }
            },
            maxArrivals: 100
          }
        }
      ],
      
      stages: [
        {
          id: "development",
          name: "Development",
          type: "ATOMIC",
          isComposite: false,
          capacity: 3,
          inputQueue: {
            id: "dev-input",
            name: "Dev Queue",
            capacity: Infinity,
            discipline: "PRIORITY"
          },
          outputQueue: {
            id: "dev-output",
            name: "Dev Output",
            capacity: 10,
            discipline: "FIFO"
          },
          processingTime: {
            type: "LOGNORMAL",
            parameters: { mean: 4, stddev: 1.5 }
          },
          requiredResources: [
            {
              resourceType: "Developer",
              quantity: 1,
              requiredSkills: ["TypeScript"]
            }
          ],
          queueDiscipline: "PRIORITY",
          wipLimit: 10,
          reworkProbability: 0.1
        }
      ],
      
      flows: [
        {
          id: "dev-to-test",
          fromStage: "development",
          toStage: "testing"
        },
        {
          id: "test-to-dev-rework",
          fromStage: "testing",
          toStage: "development",
          condition: {
            expression: "entity.attributes.testsPassed == false"
          }
        }
      ],
      
      resources: [
        {
          id: "dev-1",
          type: "Developer",
          name: "Alice",
          capacity: 1,
          skillSet: ["TypeScript", "React"],
          costPerTimeUnit: 50,
          availability: {
            shifts: [
              {
                start: "09:00",
                end: "17:00",
                daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
              }
            ],
            breaks: [
              { start: "12:00", duration: 60 }
            ]
          }
        }
      ],
      
      simulation: {
        warmupPeriod: 100,
        runDuration: 1000,
        timeUnit: "hours",
        seed: 42,
        metricsCollectionInterval: 10
      }
    };
    
    return JSON.stringify(example, null, 2);
  }
  
  /**
   * Validiert JSON-Struktur
   */
  validateJSON(data: any): boolean {
    // Only name is required
    if (!data.name) {
      throw new Error('Missing required field: name');
    }
    
    // Validate array types if present (allow empty arrays)
    if (data.processes !== undefined && !Array.isArray(data.processes)) {
      throw new Error('processes must be an array');
    }
    
    if (data.stages !== undefined && !Array.isArray(data.stages)) {
      throw new Error('stages must be an array');
    }
    
    if (data.flows !== undefined && !Array.isArray(data.flows)) {
      throw new Error('flows must be an array');
    }
    
    if (data.resources !== undefined && !Array.isArray(data.resources)) {
      throw new Error('resources must be an array');
    }
    
    // Validate simulation time values are positive
    if (data.simulation) {
      if (data.simulation.runDuration !== undefined && data.simulation.runDuration < 0) {
        throw new Error('simulation.runDuration must be positive');
      }
      if (data.simulation.warmupPeriod !== undefined && data.simulation.warmupPeriod < 0) {
        throw new Error('simulation.warmupPeriod must be positive');
      }
      if (data.simulation.replications !== undefined && data.simulation.replications < 1) {
        throw new Error('simulation.replications must be at least 1');
      }
    }
    
    return true;
  }
  
  /**
   * Konvertiert JSON-Daten zu ProcessFlowModel
   */
  parseJSONToModel(data: any): ProcessFlowModel {
    this.validateJSON(data);
    
    const model: ProcessFlowModel = {
      name: data.name,
      description: data.description || '',
      processes: data.processes ? this.parseProcesses(data.processes) : [],
      resources: data.resources ? this.parseResources(data.resources) : [],
      arrivals: data.arrivals || [],
      simulation: {
        warmupPeriod: data.simulation?.warmupPeriod ?? 0,
        runDuration: data.simulation?.runDuration ?? 3600,
        replications: data.simulation?.replications ?? 1,
        randomSeed: data.simulation?.randomSeed ?? data.simulation?.seed ?? 42
      }
    };
    
    // Set optional/legacy properties if present (using type assertion)
    const modelAny = model as any;
    if (data.id) modelAny.id = data.id;
    if (data.version) modelAny.version = data.version;
    if (data.stages) modelAny.stages = this.parseStages(data.stages);
    if (data.flows) modelAny.flows = this.parseFlows(data.flows);
    if (data.preemptionHierarchy) modelAny.preemptionHierarchy = data.preemptionHierarchy;
    if (data.systemConstraints) modelAny.systemConstraints = data.systemConstraints || [];
    
    return model;
  }
  
  /**
   * Parst Processes
   */
  private parseProcesses(data: any[]): Process[] {
    return data.map(p => ({
      id: p.id,
      name: p.name,
      type: p.type || 'default',
      stages: p.stages || [],
      flows: p.flows || [],
      entryStage: p.entryStage,
      arrivalConfig: p.arrivalConfig,
      entityType: p.entityType || 'Entity',
      maxConcurrent: p.maxConcurrent
    }));
  }
  
  /**
   * Parst Stages
   */
  private parseStages(data: any[]): Stage[] {
    return data.map(s => ({
      id: s.id,
      name: s.name,
      type: s.type,
      isComposite: s.isComposite || false,
      childStages: s.childStages || [],
      inputQueue: s.inputQueue,
      outputQueue: s.outputQueue,
      processingTime: s.processingTime,
      setupTime: s.setupTime,
      requiredResources: s.requiredResources || [],
      capacity: s.capacity,
      queueDiscipline: s.queueDiscipline,
      internalFlows: s.internalFlows || [],
      interruptTriggers: s.interruptTriggers || [],
      reprioritizationTriggers: s.reprioritizationTriggers || [],
      parentStage: s.parentStage,
      suspendedQueue: s.suspendedQueue,
      wipLimit: s.wipLimit,
      batchSize: s.batchSize,
      failureRate: s.failureRate,
      reworkProbability: s.reworkProbability,
      valueAdded: s.valueAdded,
      preemptionPolicy: s.preemptionPolicy,
      reprioritizationPolicy: s.reprioritizationPolicy,
      description: s.description,
      processingEntities: [] as any[],
      preemptedEntities: [] as any[],
      blocked: false,
      metrics: {} as any
    }));
  }
  
  /**
   * Parst Flows
   */
  private parseFlows(data: any[]): Flow[] {
    return data.map(f => ({
      id: f.id,
      fromStage: f.fromStage,
      toStage: f.toStage,
      condition: f.condition
    }));
  }
  
  /**
   * Parst Resources
   */
  private parseResources(data: any[]): Resource[] {
    return data.map(r => ({
      id: r.id,
      type: r.type,
      name: r.name,
      capacity: r.capacity,
      skillSet: r.skillSet,
      costPerTimeUnit: r.costPerTimeUnit,
      availability: r.availability,
      available: r.capacity,
      allocations: [] as any[],
      metrics: {} as any
    }));
  }
  
  /**
   * Validiert ein vollständiges Model
   */
  validateModel(model: ProcessFlowModel): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    const modelAny = model as any;
    
    // Prüfe Stage-Referenzen in Flows (nur wenn Legacy properties vorhanden)
    if (modelAny.stages && modelAny.flows) {
      const stageIds = new Set(modelAny.stages.map((s: any) => s.id));
      
      for (const flow of modelAny.flows) {
        if (!stageIds.has(flow.fromStage)) {
          errors.push(`Flow ${flow.id}: fromStage ${flow.fromStage} not found`);
        }
        if (!stageIds.has(flow.toStage)) {
          errors.push(`Flow ${flow.id}: toStage ${flow.toStage} not found`);
        }
      }
    }
    
    // Prüfe Entry Stages in Processes (nur wenn stages vorhanden)
    if (modelAny.stages) {
      const stageIds = new Set(modelAny.stages.map((s: any) => s.id));
      for (const process of model.processes) {
        if ((process as any).entryStage && !stageIds.has((process as any).entryStage)) {
          errors.push(`Process ${process.id}: entryStage ${(process as any).entryStage} not found`);
        }
      }
    }
    
    // Prüfe Resource-Referenzen
    const resourceTypes = new Set(model.resources.map(r => r.type));
    
    if (modelAny.stages) {
      for (const stage of modelAny.stages) {
        for (const req of stage.requiredResources) {
          if (req.resourceId) {
            const resourceExists = model.resources.some(r => r.id === req.resourceId);
            if (!resourceExists) {
              errors.push(`Stage ${stage.id}: required resource ${req.resourceId} not found`);
            }
          }
        }
      }
    }
    
    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  /**
   * Konvertiert Model zu JSON-String (Export)
   */
  modelToJSON(model: ProcessFlowModel, pretty: boolean = true): string {
    // Entferne Runtime-Felder
    const modelAny = model as any;
    const exportModel: any = {
      name: model.name,
      description: model.description,
      processes: model.processes,
      resources: model.resources.map(r => ({
        ...r,
        available: undefined as any,
        allocations: undefined as any,
        metrics: undefined as any
      })),
      arrivals: model.arrivals,
      simulation: model.simulation
    };
    
    // Add optional/legacy properties if present
    if (modelAny.id) exportModel.id = modelAny.id;
    if (modelAny.version) exportModel.version = modelAny.version;
    if (modelAny.preemptionHierarchy) exportModel.preemptionHierarchy = modelAny.preemptionHierarchy;
    if (modelAny.systemConstraints) exportModel.systemConstraints = modelAny.systemConstraints;
    if (modelAny.stages) {
      exportModel.stages = modelAny.stages.map((s: any) => ({
        ...s,
        processingEntities: undefined,
        preemptedEntities: undefined,
        blocked: undefined,
        metrics: undefined
      }));
    }
    if (modelAny.flows) exportModel.flows = modelAny.flows;
    
    return pretty 
      ? JSON.stringify(exportModel, null, 2)
      : JSON.stringify(exportModel);
  }
}
