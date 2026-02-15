"use strict";
/**
 * Intake Stage - Spezialisierte Stage für Triage/Klassifizierung
 *
 * Eine Intake Stage ist der Einstiegspunkt in einen Process Flow.
 * Sie führt Triage durch, klassifiziert Entities und routet sie basierend auf Attributen.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntakeStage = void 0;
const Stage_1 = require("./Stage");
const stage_types_1 = require("../types/stage.types");
const entity_types_1 = require("../types/entity.types");
class IntakeStage extends Stage_1.Stage {
    triageTimeDistribution;
    triageRules;
    constructor(config, triageTimeDistribution) {
        // Extract output queue - use single outputQueue if provided, otherwise create empty map
        const outputQueue = config.outputQueue;
        super(config.id, config.name, stage_types_1.StageType.INTAKE, false, // isComposite
        [], // childStages
        config.inputQueue, outputQueue, config.requiredResources || [], config.capacity || Infinity, // Intake typischerweise unbegrenzt
        config.queueDiscipline || stage_types_1.QueueDiscipline.FIFO, // Default FIFO
        [], // internalFlows
        config.interruptTriggers || [], config.reprioritizationTriggers || [], config.parentStage, config.suspendedQueue, undefined, // processingTime (wird durch triage ersetzt)
        undefined, // setupTime
        config.wipLimit, config.batchSize, undefined, // failureRate
        undefined, // reworkProbability
        false, // valueAdded (Triage ist meist non-value-added)
        config.preemptionPolicy, config.reprioritizationPolicy, config.description);
        this.triageTimeDistribution = triageTimeDistribution;
        this.triageRules = config.triageRules || config.categorizationRules || [];
    }
    canStartProcessing() {
        // Intake kann immer starten (solange nicht an Kapazität)
        if (this.isAtCapacity()) {
            return false;
        }
        if (this.inputQueue.isEmpty()) {
            return false;
        }
        if (this.blocked) {
            return false;
        }
        return true;
    }
    startProcessing(entity, timestamp, allocatedResources) {
        // Triage-Zeit samplen (typischerweise sehr kurz)
        const triageTime = this.triageTimeDistribution?.sample() || 1; // Default: 1ms
        // Processing Entity erstellen
        const processingEntity = {
            entity,
            startTime: timestamp,
            expectedEndTime: timestamp + triageTime,
            elapsedTime: 0,
            remainingTime: triageTime,
            allocatedResourceIds: allocatedResources
        };
        // Zu Processing-Liste hinzufügen
        this.processingEntities.push(processingEntity);
        // Führe Triage durch
        this.performTriage(entity, timestamp);
        // Entity aktualisieren
        entity.currentStage = this.id;
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.PROCESSING_STARTED,
            stageId: this.id,
            details: {
                triageTime,
                triageResult: entity.getAttribute('triageResult')
            }
        });
        // State-Change tracken
        this.updateStateChange(timestamp);
        return processingEntity;
    }
    completeProcessing(processingEntity, timestamp) {
        // Aus Processing-Liste entfernen
        const index = this.processingEntities.indexOf(processingEntity);
        if (index === -1) {
            throw new Error(`Processing entity ${processingEntity.entity.id} not found in intake stage ${this.id}`);
        }
        this.processingEntities.splice(index, 1);
        const entity = processingEntity.entity;
        // Triage-Event
        entity.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.PROCESSING_COMPLETED,
            stageId: this.id,
            details: {
                triageResult: entity.getAttribute('triageResult'),
                assignedPriority: entity.priority,
                classification: entity.getAttribute('classification')
            }
        });
        // In Output Queue legen
        this.outputQueue.enqueue(entity, timestamp);
        // Metriken aktualisieren
        this.updateMetrics(processingEntity, timestamp);
    }
    /**
     * Führt Triage durch - klassifiziert Entity und setzt Attribute
     */
    performTriage(entity, timestamp) {
        // Durchlaufe Triage-Regeln
        for (const rule of this.triageRules) {
            if (rule.condition && this.evaluateTriageCondition(rule.condition, entity)) {
                // Regel matched - anwenden
                this.applyTriageRule(rule, entity, timestamp);
                // Wenn exclusive, weitere Regeln überspringen
                if (rule.exclusive) {
                    break;
                }
            }
        }
        // Setze Triage-Ergebnis
        if (!entity.hasAttribute('triageResult')) {
            entity.setAttribute('triageResult', 'unclassified');
        }
    }
    /**
     * Evaluiert Triage-Bedingung
     */
    evaluateTriageCondition(condition, entity) {
        if (!condition || condition === 'true') {
            return true; // Default-Regel
        }
        try {
            // Vereinfachte Expression-Evaluation
            // Unterstützt: entity.attributes.X == Y, entity.type == 'T', etc.
            const expr = condition
                .replace(/entity\.type/g, `"${entity.type}"`)
                .replace(/entity\.priority/g, String(entity.priority))
                .replace(/entity\.attributes\.(\w+)/g, (_, attr) => {
                const value = entity.getAttribute(attr);
                return typeof value === 'string' ? `"${value}"` : String(value || 'null');
            });
            return eval(expr);
        }
        catch (error) {
            console.warn(`Failed to evaluate triage condition: ${condition}`, error);
            return false;
        }
    }
    /**
     * Wendet Triage-Regel an
     */
    applyTriageRule(rule, entity, timestamp) {
        // Setze Klassifizierung
        if (rule.classification) {
            entity.setAttribute('classification', rule.classification);
            entity.setAttribute('triageResult', rule.classification);
        }
        // Setze Priorität
        if (rule.priority !== undefined) {
            entity.updatePriority(rule.priority, 'INITIAL', timestamp, `Triage: ${rule.classification || 'classified'}`);
        }
        // Setze Attribute
        if (rule.attributes) {
            for (const [key, value] of Object.entries(rule.attributes)) {
                entity.setAttribute(key, value);
            }
        }
        // Setze Due Date (falls Regel SLA definiert)
        if (rule.slaTime !== undefined) {
            entity.dueDate = timestamp + rule.slaTime;
            entity.setAttribute('sla', rule.slaTime);
        }
        // Setze geschätzte Processing-Zeit
        if (rule.estimatedProcessingTime !== undefined) {
            entity.setAttribute('estimatedProcessingTime', rule.estimatedProcessingTime);
        }
        // Route zu spezifischer Lane (falls definiert)
        if (rule.routeTo) {
            entity.setAttribute('routeTo', rule.routeTo);
        }
    }
    /**
     * Fügt Triage-Regel hinzu
     */
    addTriageRule(rule) {
        this.triageRules.push(rule);
    }
    /**
     * Entfernt Triage-Regel
     */
    removeTriageRule(ruleId) {
        const index = this.triageRules.findIndex(r => r.id === ruleId);
        if (index !== -1) {
            this.triageRules.splice(index, 1);
        }
    }
    /**
     * Gibt Triage-Statistiken zurück
     */
    getTriageStatistics() {
        const stats = {
            totalTriaged: this.metrics.entitiesProcessed,
            classifications: new Map(),
            averageTriageTime: this.metrics.averageProcessingTime,
            rulesApplied: new Map()
        };
        // Würde in echter Implementation aus Entity-Historie gesammelt
        return stats;
    }
    /**
     * Gibt Statistiken zurück
     */
    getStatistics() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            currentWIP: this.getCurrentWIP(),
            triageRules: this.triageRules.length,
            entitiesTriaged: this.metrics.entitiesProcessed,
            avgTriageTime: this.metrics.averageProcessingTime,
            blocked: this.blocked
        };
    }
}
exports.IntakeStage = IntakeStage;
//# sourceMappingURL=IntakeStage.js.map