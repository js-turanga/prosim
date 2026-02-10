"use strict";
/**
 * Preemption Manager v2.0
 *
 * Verwaltet Preemption-Logik und entscheidet über Unterbrechungen.
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 *
 * Unterstützte Modi:
 * - PRIORITY_BASED: Höhere Priorität kann unterbrechen
 * - RESOURCE_BASED: Bei Ressourcen-Konflikten
 * - TIME_BASED: Zeit-basierte Unterbrechungen
 * - CUSTOM: Benutzerdefiniert
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreemptionAction = exports.InterruptTriggerType = exports.PreemptionMode = exports.PreemptionManager = void 0;
const preemption_types_1 = require("../types/preemption.types");
Object.defineProperty(exports, "PreemptionMode", { enumerable: true, get: function () { return preemption_types_1.PreemptionMode; } });
Object.defineProperty(exports, "InterruptTriggerType", { enumerable: true, get: function () { return preemption_types_1.InterruptTriggerType; } });
Object.defineProperty(exports, "PreemptionAction", { enumerable: true, get: function () { return preemption_types_1.PreemptionAction; } });
class PreemptionManager {
    policy;
    // Statistics
    totalPreemptions = 0;
    entitiesPreempted = new Set();
    totalContextSwitchTime = 0; // Sekunden
    totalResumptionPenalty = 0;
    constructor(policy) {
        this.policy = policy;
    }
    /**
     * Prüft ob Preemption erlaubt ist
     */
    isEnabled() {
        return this.policy !== undefined && this.policy.enabled;
    }
    /**
     * Evaluiert ob eine Preemption durchgeführt werden soll
     */
    shouldPreempt(trigger, incomingEntity, processingEntity, stage, currentTime) {
        if (!this.isEnabled() || !this.policy) {
            return false;
        }
        // Prüfe ob bereits zu viele Interrupts
        if (this.hasExceededMaxInterrupts(processingEntity.entity)) {
            return false;
        }
        // Prüfe Cooldown
        if (this.isInCooldown(processingEntity.entity, currentTime)) {
            return false;
        }
        // Prüfe Preemptability
        if (!this.isPreemptable(processingEntity, currentTime)) {
            return false;
        }
        // Prüfe Mode (mit Trigger für flexible Logik)
        if (!this.checkMode(incomingEntity, processingEntity.entity, trigger)) {
            return false;
        }
        // Evaluiere Trigger
        return this.evaluateTrigger(trigger, incomingEntity, processingEntity, stage, currentTime);
    }
    /**
     * Prüft ob Entity preemptable ist
     */
    isPreemptable(processingEntity, currentTime) {
        if (!this.policy?.preemptabilityCheck) {
            return true;
        }
        const check = this.policy.preemptabilityCheck;
        // Minimum Processing Time
        if (check.minProcessingTime) {
            const processingTime = currentTime - processingEntity.startTime;
            if (processingTime < check.minProcessingTime) {
                return false; // Noch zu kurz verarbeitet
            }
        }
        // Protected Entity Types
        if (check.protectedEntityTypes) {
            if (check.protectedEntityTypes.includes(processingEntity.entity.type)) {
                return false;
            }
        }
        return true;
    }
    /**
     * Prüft ob Max Interrupts überschritten
     */
    hasExceededMaxInterrupts(entity) {
        if (!this.policy?.maxInterruptsPerEntity) {
            return false;
        }
        return entity.interruptCount >= this.policy.maxInterruptsPerEntity;
    }
    /**
     * Prüft ob in Cooldown-Periode
     */
    isInCooldown(entity, currentTime) {
        if (!this.policy?.cooldownPeriod) {
            return false;
        }
        const lastInterrupt = entity.getLastInterruptTime();
        if (!lastInterrupt) {
            return false;
        }
        const timeSinceInterrupt = currentTime - lastInterrupt;
        return timeSinceInterrupt < this.policy.cooldownPeriod;
    }
    /**
     * Prüft Preemption-Mode
     */
    checkMode(incomingEntity, processingEntity, trigger) {
        if (!this.policy) {
            return false;
        }
        // Bei bestimmten Triggern ist der Mode weniger restriktiv
        const flexibleTriggers = [
            preemption_types_1.InterruptTriggerType.SLA_PROXIMITY,
            preemption_types_1.InterruptTriggerType.DEADLINE,
            preemption_types_1.InterruptTriggerType.BUSINESS_VALUE,
            preemption_types_1.InterruptTriggerType.CUSTOM
        ];
        if (trigger && flexibleTriggers.includes(trigger.type)) {
            // Diese Triggers haben ihre eigene Logik, Mode ist sekundär
            switch (this.policy.mode) {
                case preemption_types_1.PreemptionMode.PRIORITY_BASED:
                    // Erlaube auch bei gleicher Priorität, wenn Trigger es rechtfertigt
                    return true;
                case preemption_types_1.PreemptionMode.RESOURCE_BASED:
                case preemption_types_1.PreemptionMode.TIME_BASED:
                case preemption_types_1.PreemptionMode.CUSTOM:
                    return true;
                default:
                    return false;
            }
        }
        // Standard Mode-Check für PRIORITY_THRESHOLD
        switch (this.policy.mode) {
            case preemption_types_1.PreemptionMode.PRIORITY_BASED:
                return incomingEntity.priority > processingEntity.priority;
            case preemption_types_1.PreemptionMode.RESOURCE_BASED:
                return true; // Wird durch Trigger entschieden
            case preemption_types_1.PreemptionMode.TIME_BASED:
                return true; // Wird durch Trigger entschieden
            case preemption_types_1.PreemptionMode.CUSTOM:
                return true; // Wird durch Trigger entschieden
            default:
                return false;
        }
    }
    /**
     * Evaluiert Trigger
     */
    evaluateTrigger(trigger, incomingEntity, processingEntity, stage, currentTime) {
        switch (trigger.type) {
            case preemption_types_1.InterruptTriggerType.PRIORITY_THRESHOLD:
                return this.evaluatePriorityThreshold(trigger, incomingEntity, processingEntity);
            case preemption_types_1.InterruptTriggerType.SLA_PROXIMITY:
                return this.evaluateSLAProximity(trigger, incomingEntity, currentTime);
            case preemption_types_1.InterruptTriggerType.BUSINESS_VALUE:
                return this.evaluateBusinessValue(trigger, incomingEntity, processingEntity);
            case preemption_types_1.InterruptTriggerType.DEADLINE:
                return this.evaluateDeadline(incomingEntity, processingEntity.entity, currentTime);
            case preemption_types_1.InterruptTriggerType.CUSTOM:
                if (trigger.condition) {
                    return trigger.condition(incomingEntity, processingEntity.entity, currentTime);
                }
                return false;
            default:
                return false;
        }
    }
    /**
     * PRIORITY_THRESHOLD: Prioritätsdifferenz
     */
    evaluatePriorityThreshold(trigger, incomingEntity, processingEntity) {
        if (trigger.threshold === undefined) {
            return false;
        }
        const priorityDiff = incomingEntity.priority - processingEntity.entity.priority;
        return priorityDiff >= trigger.threshold;
    }
    /**
     * SLA_PROXIMITY: Zeit bis Due Date
     */
    evaluateSLAProximity(trigger, incomingEntity, currentTime) {
        if (!incomingEntity.dueDate || trigger.threshold === undefined) {
            return false;
        }
        const timeUntilDue = incomingEntity.dueDate - currentTime; // Sekunden
        return timeUntilDue <= trigger.threshold && timeUntilDue > 0;
    }
    /**
     * BUSINESS_VALUE: Value-Differenz
     */
    evaluateBusinessValue(trigger, incomingEntity, processingEntity) {
        if (trigger.threshold === undefined) {
            return false;
        }
        const incomingValue = incomingEntity.getAttribute('businessValue') || 0;
        const processingValue = processingEntity.entity.getAttribute('businessValue') || 0;
        const valueDiff = incomingValue - processingValue;
        return valueDiff >= trigger.threshold;
    }
    /**
     * DEADLINE: Due Date Comparison
     */
    evaluateDeadline(incomingEntity, processingEntity, currentTime) {
        if (!incomingEntity.dueDate || !processingEntity.dueDate) {
            return false;
        }
        const incomingUrgency = incomingEntity.dueDate - currentTime;
        const processingUrgency = processingEntity.dueDate - currentTime;
        return incomingUrgency < processingUrgency;
    }
    /**
     * Führt Preemption aus
     */
    preempt(processingEntity, incomingEntity, currentTime) {
        if (!this.policy) {
            throw new Error('Preemption policy not configured');
        }
        // Mark as preempted
        processingEntity.entity.isPreempted = true;
        processingEntity.entity.interruptCount++;
        // Calculate context switch time (Sekunden)
        const contextSwitchTime = this.calculateContextSwitchTime(processingEntity);
        // Calculate resumption penalty
        const resumptionPenalty = this.calculateResumptionPenalty(processingEntity);
        // Update statistics
        this.totalPreemptions++;
        this.entitiesPreempted.add(processingEntity.entity.id);
        this.totalContextSwitchTime += contextSwitchTime;
        this.totalResumptionPenalty += resumptionPenalty;
        // Calculate remaining work
        const elapsedTime = currentTime - processingEntity.startTime;
        const remainingTime = processingEntity.expectedEndTime - currentTime;
        // Apply resumption penalty
        const adjustedRemainingTime = remainingTime * (1 + resumptionPenalty);
        return {
            preempted: processingEntity,
            contextSwitchTime,
            resumptionPenalty,
            elapsedTime,
            remainingTime: adjustedRemainingTime,
            action: preemption_types_1.PreemptionAction.SUSPEND
        };
    }
    /**
     * Berechnet Context-Switch-Time (Sekunden)
     */
    calculateContextSwitchTime(processingEntity) {
        if (!this.policy) {
            return 0;
        }
        return this.policy.contextSwitchTime; // Sekunden
    }
    /**
     * Berechnet Resumption-Penalty (0.0 - 1.0)
     */
    calculateResumptionPenalty(processingEntity) {
        if (!this.policy) {
            return 0;
        }
        return this.policy.resumptionPenalty; // z.B. 0.1 = 10% Penalty
    }
    /**
     * Gibt Statistiken zurück
     */
    getStatistics() {
        const avgContextSwitch = this.totalPreemptions > 0
            ? this.totalContextSwitchTime / this.totalPreemptions
            : 0;
        const avgPenalty = this.totalPreemptions > 0
            ? this.totalResumptionPenalty / this.totalPreemptions
            : 0;
        return {
            enabled: this.isEnabled(),
            mode: this.policy?.mode || preemption_types_1.PreemptionMode.NONE,
            totalPreemptions: this.totalPreemptions,
            entitiesPreempted: this.entitiesPreempted.size,
            averageContextSwitchTime: avgContextSwitch,
            averageResumptionPenalty: avgPenalty,
            totalContextSwitchTime: this.totalContextSwitchTime,
            preemptionRate: this.entitiesPreempted.size > 0
                ? this.totalPreemptions / this.entitiesPreempted.size
                : 0
        };
    }
    /**
     * Reset Statistics
     */
    resetStatistics() {
        this.totalPreemptions = 0;
        this.entitiesPreempted.clear();
        this.totalContextSwitchTime = 0;
        this.totalResumptionPenalty = 0;
    }
}
exports.PreemptionManager = PreemptionManager;
//# sourceMappingURL=PreemptionManager.js.map