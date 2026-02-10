"use strict";
/**
 * JSON Loader
 *
 * Lädt Process Flow Models aus JSON-Dateien.
 * JSON ist maschinenlesbar und ideal für programmatischen Zugriff.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.JSONLoader = void 0;
class JSONLoader {
    /**
     * Lädt ein Model aus JSON-String
     */
    loadFromString(jsonContent) {
        try {
            const data = JSON.parse(jsonContent);
            return this.parseJSONToModel(data);
        }
        catch (error) {
            throw new Error(`Failed to parse JSON: ${error}`);
        }
    }
    /**
     * Lädt ein Model aus JSON-Datei (Node.js)
     */
    async loadFromFile(filePath) {
        // In Node.js würde hier fs.readFile verwendet werden
        throw new Error('File loading requires Node.js fs module');
    }
    /**
     * Lädt ein Model aus URL (Browser)
     */
    async loadFromURL(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return this.parseJSONToModel(data);
        }
        catch (error) {
            throw new Error(`Failed to load from URL: ${error}`);
        }
    }
    /**
     * Beispiel JSON-Format
     */
    getExampleJSON() {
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
    validateJSON(data) {
        const required = ['id', 'name', 'processes', 'stages', 'flows', 'resources'];
        for (const field of required) {
            if (!data[field]) {
                throw new Error(`Missing required field: ${field}`);
            }
        }
        // Validiere Array-Felder
        if (!Array.isArray(data.processes) || data.processes.length === 0) {
            throw new Error('processes must be a non-empty array');
        }
        if (!Array.isArray(data.stages) || data.stages.length === 0) {
            throw new Error('stages must be a non-empty array');
        }
        if (!Array.isArray(data.flows)) {
            throw new Error('flows must be an array');
        }
        if (!Array.isArray(data.resources)) {
            throw new Error('resources must be an array');
        }
        return true;
    }
    /**
     * Konvertiert JSON-Daten zu ProcessFlowModel
     */
    parseJSONToModel(data) {
        this.validateJSON(data);
        const model = {
            id: data.id,
            name: data.name,
            version: data.version || '1.0.0',
            description: data.description || '',
            processes: this.parseProcesses(data.processes),
            stages: this.parseStages(data.stages),
            flows: this.parseFlows(data.flows),
            resources: this.parseResources(data.resources),
            preemptionHierarchy: data.preemptionHierarchy,
            systemConstraints: data.systemConstraints || []
        };
        return model;
    }
    /**
     * Parst Processes
     */
    parseProcesses(data) {
        return data.map(p => ({
            id: p.id,
            name: p.name,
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
    /**
     * Validiert ein vollständiges Model
     */
    validateModel(model) {
        const errors = [];
        const warnings = [];
        // Prüfe Stage-Referenzen in Flows
        const stageIds = new Set(model.stages.map(s => s.id));
        for (const flow of model.flows) {
            if (!stageIds.has(flow.fromStage)) {
                errors.push(`Flow ${flow.id}: fromStage ${flow.fromStage} not found`);
            }
            if (!stageIds.has(flow.toStage)) {
                errors.push(`Flow ${flow.id}: toStage ${flow.toStage} not found`);
            }
        }
        // Prüfe Entry Stages in Processes
        for (const process of model.processes) {
            if (process.entryStage && !stageIds.has(process.entryStage)) {
                errors.push(`Process ${process.id}: entryStage ${process.entryStage} not found`);
            }
        }
        // Prüfe Resource-Referenzen
        const resourceTypes = new Set(model.resources.map(r => r.type));
        for (const stage of model.stages) {
            for (const req of stage.requiredResources) {
                if (req.resourceId) {
                    const resourceExists = model.resources.some(r => r.id === req.resourceId);
                    if (!resourceExists) {
                        errors.push(`Stage ${stage.id}: required resource ${req.resourceId} not found`);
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
    modelToJSON(model, pretty = true) {
        // Entferne Runtime-Felder
        const exportModel = {
            id: model.id,
            name: model.name,
            version: model.version,
            description: model.description,
            processes: model.processes,
            stages: model.stages.map(s => ({
                ...s,
                processingEntities: undefined,
                preemptedEntities: undefined,
                blocked: undefined,
                metrics: undefined
            })),
            flows: model.flows,
            resources: model.resources.map(r => ({
                ...r,
                available: undefined,
                allocations: undefined,
                metrics: undefined
            })),
            preemptionHierarchy: model.preemptionHierarchy,
            systemConstraints: model.systemConstraints
        };
        return pretty
            ? JSON.stringify(exportModel, null, 2)
            : JSON.stringify(exportModel);
    }
}
exports.JSONLoader = JSONLoader;
//# sourceMappingURL=JSONLoader.js.map