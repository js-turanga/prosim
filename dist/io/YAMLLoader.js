"use strict";
/**
 * YAML Loader
 *
 * Lädt Process Flow Models aus YAML-Dateien.
 *
 * YAML ist menschenlesbar und gut für Konfiguration geeignet.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.YAMLLoader = void 0;
const yaml = __importStar(require("js-yaml"));
class YAMLLoader {
    /**
     * Lädt ein Model aus YAML-String
     */
    async loadFromString(yamlContent) {
        try {
            const data = yaml.load(yamlContent);
            return this.parseYAMLToModel(data);
        }
        catch (error) {
            throw new Error(`Failed to parse YAML: ${error}`);
        }
    }
    /**
     * Lädt ein Model aus YAML-Datei
     */
    async loadFromFile(filePath) {
        // In Node.js würde hier fs.readFile verwendet werden
        throw new Error('File loading requires Node.js fs module');
    }
    /**
     * Beispiel YAML-Format
     */
    getExampleYAML() {
        return `
# Process Flow Model Definition
id: software-development-flow
name: Software Development Process
version: 1.0.0
description: Agile software development workflow

# Processes (Entry Points)
processes:
  - id: feature-process
    name: Feature Development
    entryStage: backlog
    arrivalConfig:
      distribution:
        type: EXPONENTIAL
        parameters:
          lambda: 0.1  # 1 feature per 10 time units
      maxArrivals: 100

# Stages
stages:
  # Backlog Stage
  - id: backlog
    name: Product Backlog
    type: INTAKE
    isComposite: false
    capacity: 1
    inputQueue:
      id: backlog-input
      name: Backlog Input
      capacity: Infinity
      discipline: PRIORITY
    outputQueue:
      id: backlog-output
      name: Backlog Output
      capacity: Infinity
      discipline: FIFO
    processingTime:
      type: DETERMINISTIC
      parameters:
        value: 1  # Instant triage
    queueDiscipline: PRIORITY
    wipLimit: 20
    
  # Development Stage
  - id: development
    name: Development
    type: ATOMIC
    isComposite: false
    capacity: 3
    inputQueue:
      id: dev-input
      name: Dev Queue
      capacity: Infinity
      discipline: PRIORITY
    outputQueue:
      id: dev-output
      name: Dev Output
      capacity: 10
      discipline: FIFO
    processingTime:
      type: LOGNORMAL
      parameters:
        mean: 4
        stddev: 1.5
    requiredResources:
      - resourceType: Developer
        quantity: 1
        requiredSkills:
          - TypeScript
    queueDiscipline: PRIORITY
    wipLimit: 10
    reworkProbability: 0.1
    
  # Testing Stage
  - id: testing
    name: Testing
    type: ATOMIC
    isComposite: false
    capacity: 2
    inputQueue:
      id: test-input
      name: Test Queue
      capacity: Infinity
      discipline: FIFO
    outputQueue:
      id: test-output
      name: Test Output
      capacity: 5
      discipline: FIFO
    processingTime:
      type: TRIANGULAR
      parameters:
        min: 1
        mode: 2
        max: 4
    requiredResources:
      - resourceType: Tester
        quantity: 1
    queueDiscipline: FIFO
    wipLimit: 8
    
  # Deployment Stage
  - id: deployment
    name: Deployment
    type: ATOMIC
    isComposite: false
    capacity: 1
    inputQueue:
      id: deploy-input
      name: Deploy Queue
      capacity: 5
      discipline: FIFO
    outputQueue:
      id: deploy-output
      name: Deploy Output
      capacity: 3
      discipline: FIFO
    processingTime:
      type: UNIFORM
      parameters:
        min: 0.5
        max: 1.5
    requiredResources:
      - resourceType: DevOps
        quantity: 1
    queueDiscipline: FIFO

# Flows (Connections)
flows:
  - id: backlog-to-dev
    fromStage: backlog
    toStage: development
    
  - id: dev-to-test
    fromStage: development
    toStage: testing
    
  - id: test-to-deploy
    fromStage: testing
    toStage: deployment
    condition:
      expression: "entity.attributes.testsPassed == true"
      
  - id: test-to-dev-rework
    fromStage: testing
    toStage: development
    condition:
      expression: "entity.attributes.testsPassed == false"

# Resources
resources:
  - id: dev-1
    type: Developer
    name: Alice
    capacity: 1
    skillSet:
      - TypeScript
      - React
    costPerTimeUnit: 50
    availability:
      shifts:
        - start: "09:00"
          end: "17:00"
          daysOfWeek: [Monday, Tuesday, Wednesday, Thursday, Friday]
      breaks:
        - start: "12:00"
          duration: 60
          
  - id: dev-2
    type: Developer
    name: Bob
    capacity: 1
    skillSet:
      - TypeScript
      - Python
    costPerTimeUnit: 50
    
  - id: tester-1
    type: Tester
    name: Charlie
    capacity: 1
    costPerTimeUnit: 40
    
  - id: devops-1
    type: DevOps
    name: Diana
    capacity: 1
    costPerTimeUnit: 60

# Simulation Configuration
simulation:
  warmupPeriod: 100
  runDuration: 1000
  timeUnit: hours
  seed: 42
  metricsCollectionInterval: 10
`.trim();
    }
    /**
     * Validiert YAML-Struktur
     */
    validateYAML(data) {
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
     * Konvertiert YAML-Daten zu ProcessFlowModel
     */
    parseYAMLToModel(data) {
        this.validateYAML(data);
        const model = {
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
        const modelAny = model;
        if (data.id)
            modelAny.id = data.id;
        if (data.version)
            modelAny.version = data.version;
        if (data.stages)
            modelAny.stages = this.parseStages(data.stages);
        if (data.flows)
            modelAny.flows = this.parseFlows(data.flows);
        if (data.preemptionHierarchy)
            modelAny.preemptionHierarchy = data.preemptionHierarchy;
        if (data.systemConstraints)
            modelAny.systemConstraints = data.systemConstraints || [];
        return model;
    }
    /**
     * Parst Processes
     */
    parseProcesses(data) {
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
    parseStages(data) {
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
            processingEntities: [],
            preemptedEntities: [],
            blocked: false,
            metrics: {}
        }));
    }
    /**
     * Parst Flows
     */
    parseFlows(data) {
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
    parseResources(data) {
        return data.map(r => ({
            id: r.id,
            type: r.type,
            name: r.name,
            capacity: r.capacity,
            skillSet: r.skillSet,
            costPerTimeUnit: r.costPerTimeUnit,
            availability: r.availability,
            available: r.capacity,
            allocations: [],
            metrics: {}
        }));
    }
}
exports.YAMLLoader = YAMLLoader;
//# sourceMappingURL=YAMLLoader.js.map