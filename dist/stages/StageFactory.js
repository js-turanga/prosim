"use strict";
/**
 * Stage Factory
 *
 * Erstellt Stage-Instanzen basierend auf Konfiguration.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.StageFactory = void 0;
const stage_types_1 = require("../types/stage.types");
const AtomicStage_1 = require("./AtomicStage");
const CompositeStage_1 = require("./CompositeStage");
const QueueFactory_1 = require("../queues/QueueFactory");
const DistributionFactory_1 = require("../distributions/DistributionFactory");
class StageFactory {
    rng;
    constructor(rng) {
        this.rng = rng;
    }
    /**
     * Erstellt eine Stage basierend auf Konfiguration
     */
    create(config, childStages) {
        // Queues erstellen falls nicht vorhanden
        if (!config.inputQueue.entities) {
            config.inputQueue = QueueFactory_1.QueueFactory.create(config.inputQueue);
        }
        if (!config.outputQueue.entities) {
            config.outputQueue = QueueFactory_1.QueueFactory.create(config.outputQueue);
        }
        if (config.suspendedQueue && !config.suspendedQueue.entities) {
            config.suspendedQueue = QueueFactory_1.QueueFactory.create(config.suspendedQueue);
        }
        // Je nach Typ erstellen
        if (config.isComposite) {
            return this.createComposite(config, childStages || []);
        }
        else {
            return this.createAtomic(config);
        }
    }
    /**
     * Erstellt eine Atomic Stage
     */
    createAtomic(config) {
        if (!config.processingTime) {
            throw new Error(`Atomic stage ${config.id} must have processingTime`);
        }
        // Processing-Time Distribution erstellen
        const processingTimeDist = DistributionFactory_1.DistributionFactory.create(config.processingTime, this.rng);
        // Setup-Time Distribution (optional)
        let setupTimeDist;
        if (config.setupTime) {
            setupTimeDist = DistributionFactory_1.DistributionFactory.create(config.setupTime, this.rng);
        }
        return new AtomicStage_1.AtomicStage(config, processingTimeDist, setupTimeDist);
    }
    /**
     * Erstellt eine Composite Stage
     */
    createComposite(config, childStages) {
        if (childStages.length === 0 && config.childStages.length > 0) {
            throw new Error(`Composite stage ${config.id} requires child stage instances`);
        }
        return new CompositeStage_1.CompositeStage(config, childStages);
    }
    /**
     * Erstellt eine Stage-Hierarchie
     *
     * Erstellt rekursiv alle Stages inklusive Children
     */
    createHierarchy(configs) {
        const stageMap = new Map();
        const configMap = new Map();
        // Configs indexieren
        for (const config of configs) {
            configMap.set(config.id, config);
        }
        // Stages erstellen (bottom-up)
        const createStageRecursive = (config) => {
            // Bereits erstellt?
            if (stageMap.has(config.id)) {
                return stageMap.get(config.id);
            }
            // Children erstellen (falls Composite)
            let childStageInstances = [];
            if (config.isComposite && config.childStages.length > 0) {
                for (const childId of config.childStages) {
                    const childConfig = configMap.get(childId);
                    if (!childConfig) {
                        throw new Error(`Child stage ${childId} not found for parent ${config.id}`);
                    }
                    const childStage = createStageRecursive(childConfig);
                    childStageInstances.push(childStage);
                }
            }
            // Stage erstellen
            const stage = this.create(config, childStageInstances);
            stageMap.set(config.id, stage);
            return stage;
        };
        // Alle Root-Stages erstellen (ohne Parent)
        for (const config of configs) {
            if (!config.parentStage) {
                createStageRecursive(config);
            }
        }
        return stageMap;
    }
    /**
     * Validiert eine Stage-Konfiguration
     */
    static validate(config) {
        // ID und Name erforderlich
        if (!config.id || !config.name) {
            throw new Error('Stage must have id and name');
        }
        // Type erforderlich
        if (!config.type) {
            throw new Error(`Stage ${config.id} must have type`);
        }
        // Atomic muss Processing-Time haben
        if (!config.isComposite && !config.processingTime) {
            throw new Error(`Atomic stage ${config.id} must have processingTime`);
        }
        // Composite muss Children haben
        if (config.isComposite && config.childStages.length === 0) {
            throw new Error(`Composite stage ${config.id} must have child stages`);
        }
        // Capacity > 0
        if (config.capacity <= 0) {
            throw new Error(`Stage ${config.id} capacity must be > 0`);
        }
        // WIP Limit prüfen
        if (config.wipLimit !== undefined && config.wipLimit <= 0) {
            throw new Error(`Stage ${config.id} wipLimit must be > 0`);
        }
        // Queues vorhanden
        if (!config.inputQueue || !config.outputQueue) {
            throw new Error(`Stage ${config.id} must have inputQueue and outputQueue`);
        }
        return true;
    }
    /**
     * Erstellt eine einfache Atomic Stage
     */
    createSimpleAtomic(id, name, processingTimeMean, capacity = 1) {
        const config = {
            id,
            name,
            type: stage_types_1.StageType.ATOMIC,
            isComposite: false,
            childStages: [],
            inputQueue: QueueFactory_1.QueueFactory.createFIFO(`${id}-input`, `${name} Input`),
            outputQueue: QueueFactory_1.QueueFactory.createFIFO(`${id}-output`, `${name} Output`),
            processingTime: {
                distributionType: 'EXPONENTIAL',
                parameters: { lambda: 1 / processingTimeMean }
            },
            requiredResources: [],
            capacity,
            queueDiscipline: 'FIFO',
            interruptTriggers: [],
            reprioritizationTriggers: [],
            internalFlows: [],
            processingEntities: [],
            preemptedEntities: [],
            blocked: false,
            metrics: {}
        };
        return this.createAtomic(config);
    }
}
exports.StageFactory = StageFactory;
//# sourceMappingURL=StageFactory.js.map