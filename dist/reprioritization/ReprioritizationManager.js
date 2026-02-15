"use strict";
/**
 * Reprioritization Manager v2.0
 *
 * Verwaltet dynamische Repriorisierung von Entities in Queues.
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 *
 * Unterstützte Algorithmen:
 * - WEIGHTED_SCORE: Gewichtete Faktoren
 * - CRITICAL_RATIO: (Due - Now) / Processing Time
 * - EDD: Earliest Due Date
 * - SLACK: Due - Now - Processing Time
 * - WSPT: Weighted Shortest Processing Time
 * - ATC: Apparent Tardiness Cost
 * - CUSTOM: Benutzerdefiniert
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PriorityChangeReason = exports.ReprioritizationTriggerType = exports.ReprioritizationAlgorithm = exports.ReprioritizationManager = void 0;
const reprioritization_types_1 = require("../types/reprioritization.types");
Object.defineProperty(exports, "ReprioritizationAlgorithm", { enumerable: true, get: function () { return reprioritization_types_1.ReprioritizationAlgorithm; } });
Object.defineProperty(exports, "ReprioritizationTriggerType", { enumerable: true, get: function () { return reprioritization_types_1.ReprioritizationTriggerType; } });
Object.defineProperty(exports, "PriorityChangeReason", { enumerable: true, get: function () { return reprioritization_types_1.PriorityChangeReason; } });
const PriorityQueue_1 = require("../queues/PriorityQueue");
class ReprioritizationManager {
    policy;
    lastReprioritizationTime = new Map();
    totalReprioritizations = 0;
    entitiesAffected = 0;
    totalPriorityChange = 0;
    constructor(policy) {
        this.policy = policy;
    }
    /**
     * Prüft ob Repriorisierung aktiviert ist
     */
    isEnabled() {
        return this.policy !== undefined && this.policy.enabled;
    }
    /**
     * Evaluiert ob Trigger eine Repriorisierung auslösen soll
     */
    shouldReprioritize(trigger, queue, currentTime) {
        if (!this.isEnabled()) {
            return false;
        }
        // Throttling prüfen
        if (this.policy.throttling && !this.checkThrottling(queue.id, currentTime)) {
            return false;
        }
        // Trigger evaluieren
        return this.evaluateTrigger(trigger, queue, currentTime);
    }
    /**
     * Prüft Throttling
     */
    checkThrottling(queueId, currentTime) {
        const throttling = this.policy.throttling;
        const lastTime = this.lastReprioritizationTime.get(queueId);
        // WICHTIG: Explizit auf undefined prüfen (nicht falsy, weil lastTime kann 0 sein!)
        if (lastTime === undefined) {
            return true;
        }
        const timeSinceLastReprio = currentTime - lastTime; // Sekunden
        // Prüfe minInterval (muss existieren und größer als 0 sein)
        if (throttling.minInterval !== undefined && throttling.minInterval > 0) {
            if (timeSinceLastReprio < throttling.minInterval) {
                return false;
            }
        }
        return true;
    }
    /**
     * Evaluiert Trigger
     */
    evaluateTrigger(trigger, queue, currentTime) {
        switch (trigger.type) {
            case reprioritization_types_1.ReprioritizationTriggerType.ARRIVAL:
                return true;
            case reprioritization_types_1.ReprioritizationTriggerType.QUEUE_LENGTH:
                if (trigger.threshold !== undefined) {
                    return queue.getLength() >= trigger.threshold;
                }
                return false;
            case reprioritization_types_1.ReprioritizationTriggerType.WAIT_TIME:
                if (trigger.threshold !== undefined) {
                    return this.hasExcessiveWaitTime(queue, currentTime, trigger.threshold);
                }
                return false;
            case reprioritization_types_1.ReprioritizationTriggerType.SLA_PROXIMITY:
                if (trigger.threshold !== undefined) {
                    return this.hasSLAProximity(queue, currentTime, trigger.threshold);
                }
                return false;
            case reprioritization_types_1.ReprioritizationTriggerType.CUSTOM:
                if (trigger.condition) {
                    return trigger.condition(queue, currentTime);
                }
                return false;
            default:
                return false;
        }
    }
    /**
     * Prüft auf exzessive Wartezeit
     */
    hasExcessiveWaitTime(queue, currentTime, threshold) {
        const entities = queue.getEntities();
        for (const entity of entities) {
            const queueEntry = entity.history.find(e => e.queueId === queue.id);
            if (queueEntry) {
                const waitTime = currentTime - queueEntry.timestamp;
                if (waitTime >= threshold) {
                    return true;
                }
            }
        }
        return false;
    }
    /**
     * Prüft auf SLA-Proximity
     */
    hasSLAProximity(queue, currentTime, threshold) {
        const entities = queue.getEntities();
        for (const entity of entities) {
            if (entity.dueDate) {
                const timeUntilDue = entity.dueDate - currentTime;
                if (timeUntilDue <= threshold && timeUntilDue > 0) {
                    return true;
                }
            }
        }
        return false;
    }
    /**
     * Führt Repriorisierung aus
     */
    reprioritize(queue, currentTime) {
        if (!this.isEnabled() || !this.policy) {
            return 0;
        }
        // WICHTIG: Setze lastReprioritizationTime IMMER für Throttling (auch bei leerer Queue!)
        this.lastReprioritizationTime.set(queue.id, currentTime);
        const entities = queue.getEntities();
        if (entities.length === 0) {
            return 0;
        }
        let changedCount = 0;
        // Berechne neue Prioritäten basierend auf Algorithmus
        for (const entity of entities) {
            const oldPriority = entity.priority;
            const newPriority = this.calculatePriority(entity, currentTime);
            if (newPriority !== oldPriority) {
                entity.updatePriority(newPriority, reprioritization_types_1.PriorityChangeReason.REPRIORITIZATION, currentTime, `Reprioritized by ${this.policy.algorithm}`);
                changedCount++;
                this.totalPriorityChange += Math.abs(newPriority - oldPriority);
            }
        }
        // Re-sort Queue wenn PriorityQueue
        if (queue instanceof PriorityQueue_1.PriorityQueue) {
            queue.resort();
        }
        // Statistiken aktualisieren
        if (changedCount > 0) {
            this.totalReprioritizations++;
            this.entitiesAffected += changedCount;
        }
        return changedCount;
    }
    /**
     * Berechnet neue Priorität basierend auf Algorithmus
     */
    calculatePriority(entity, currentTime) {
        if (!this.policy) {
            return entity.priority;
        }
        switch (this.policy.algorithm) {
            case reprioritization_types_1.ReprioritizationAlgorithm.WEIGHTED_SCORE:
                return this.calculateWeightedScore(entity, currentTime);
            case reprioritization_types_1.ReprioritizationAlgorithm.CRITICAL_RATIO:
                return this.calculateCriticalRatio(entity, currentTime);
            case reprioritization_types_1.ReprioritizationAlgorithm.EDD:
                return this.calculateEDD(entity, currentTime);
            case reprioritization_types_1.ReprioritizationAlgorithm.SLACK:
                return this.calculateSlack(entity, currentTime);
            case reprioritization_types_1.ReprioritizationAlgorithm.WSPT:
                return this.calculateWSPT(entity);
            case reprioritization_types_1.ReprioritizationAlgorithm.ATC:
                return this.calculateATC(entity, currentTime);
            case reprioritization_types_1.ReprioritizationAlgorithm.CUSTOM:
                // Benutzerdefiniert - würde custom function aufrufen
                return entity.priority;
            default:
                return entity.priority;
        }
    }
    /**
     * WEIGHTED_SCORE: Gewichtete Faktoren
     */
    calculateWeightedScore(entity, currentTime) {
        const weights = {
            waitTimeWeight: 1.0,
            dueDateWeight: 2.0,
            priorityWeight: 1.5,
            valueWeight: 1.0,
            processingTimeWeight: 0.5
        };
        let score = 0;
        // Wait Time Factor
        const waitTime = currentTime - entity.arrivalTime;
        score += weights.waitTimeWeight * (waitTime / 60); // Normalisiert auf Minuten
        // Due Date Factor
        if (entity.dueDate) {
            const timeUntilDue = entity.dueDate - currentTime;
            const urgency = Math.max(0, 100 - timeUntilDue / 60);
            score += weights.dueDateWeight * urgency;
        }
        // Original Priority Factor
        score += weights.priorityWeight * entity.priority;
        // Business Value Factor
        const value = entity.getAttribute('businessValue') || 0;
        score += weights.valueWeight * (value / 100);
        // Processing Time Factor (inverse - shorter jobs higher priority)
        const procTime = entity.getAttribute('processingTime') || 60;
        score += weights.processingTimeWeight * (100 / procTime);
        return Math.max(0, Math.min(100, score));
    }
    /**
     * CRITICAL_RATIO: (Due - Now) / Processing Time
     */
    calculateCriticalRatio(entity, currentTime) {
        if (!entity.dueDate) {
            return entity.priority;
        }
        const timeUntilDue = entity.dueDate - currentTime;
        const processingTime = entity.getAttribute('processingTime') || 60;
        if (processingTime <= 0) {
            return entity.priority;
        }
        const cr = timeUntilDue / processingTime;
        // Konvertiere CR zu Priorität (0-100)
        // CR < 1 = sehr dringend (hohe Priorität)
        // CR = 1 = genau rechtzeitig (mittlere Priorität)
        // CR > 1 = nicht dringend (niedrige Priorität)
        if (cr < 1) {
            return 100; // Sehr dringend
        }
        else if (cr < 2) {
            return 75;
        }
        else if (cr < 5) {
            return 50;
        }
        else {
            return 25;
        }
    }
    /**
     * EDD: Earliest Due Date
     *
     * Kontinuierliche Berechnung: Je früher die Due Date, desto höher die Priorität
     * Verwendet logarithmische Skalierung für bessere Differenzierung
     */
    calculateEDD(entity, currentTime) {
        if (!entity.dueDate) {
            return 0; // Keine Due Date = niedrigste Priorität
        }
        const timeUntilDue = entity.dueDate - currentTime;
        if (timeUntilDue <= 0) {
            return 100; // Überfällig = höchste Priorität
        }
        // Verwende logarithmische Skalierung für bessere Spreizung
        // Formel: 100 - log10(timeUntilDue + 1) * k
        // Mit k als Skalierungsfaktor für Bereich 1-100
        // Für timeUntilDue von 1s bis ~27h (100000s):
        // log10(1) = 0 → priority = 100
        // log10(10) = 1 → priority = 80
        // log10(100) = 2 → priority = 60
        // log10(1000) = 3 → priority = 40
        // log10(10000) = 4 → priority = 20
        // log10(100000) = 5 → priority = 0
        const logValue = Math.log10(timeUntilDue + 1);
        const priority = 100 - (logValue * 20); // k = 20
        // Clamp to 1-100
        return Math.max(1, Math.min(100, Math.round(priority)));
    }
    /**
     * SLACK: Due - Now - Processing Time
     */
    calculateSlack(entity, currentTime) {
        if (!entity.dueDate) {
            return 0;
        }
        const processingTime = entity.getAttribute('processingTime') || 60;
        const slack = entity.dueDate - currentTime - processingTime;
        // Negativer Slack = sehr dringend
        if (slack < 0) {
            return 100;
        }
        else if (slack < 1800) { // < 30 Minuten
            return 80;
        }
        else if (slack < 3600) { // < 1 Stunde
            return 60;
        }
        else if (slack < 14400) { // < 4 Stunden
            return 40;
        }
        else {
            return 20;
        }
    }
    /**
     * WSPT: Weighted Shortest Processing Time
     */
    calculateWSPT(entity) {
        const processingTime = entity.getAttribute('processingTime') || 60;
        const value = entity.getAttribute('businessValue') || 1;
        if (processingTime <= 0) {
            return 100;
        }
        // Ratio: Value / Processing Time
        const ratio = value / processingTime;
        // Normalisiere zu 0-100
        return Math.min(100, ratio * 10);
    }
    /**
     * ATC: Apparent Tardiness Cost
     */
    calculateATC(entity, currentTime) {
        if (!entity.dueDate) {
            return entity.priority;
        }
        const processingTime = entity.getAttribute('processingTime') || 60;
        const value = entity.getAttribute('businessValue') || 1;
        const timeUntilDue = entity.dueDate - currentTime;
        const K = this.policy?.customParameters?.get('K') || 2; // Look-ahead parameter
        // ATC Index = (Value / Processing Time) * exp(-max(Due - Now, 0) / (K * Processing Time))
        const valueRatio = value / processingTime;
        const tardiness = Math.max(0, timeUntilDue);
        const exponentialTerm = Math.exp(-tardiness / (K * processingTime));
        const atcIndex = valueRatio * exponentialTerm;
        // Normalisiere zu 0-100
        return Math.min(100, atcIndex * 20);
    }
    /**
     * Gibt Statistiken zurück
     */
    getStatistics() {
        return {
            enabled: this.isEnabled(),
            algorithm: this.policy?.algorithm || reprioritization_types_1.ReprioritizationAlgorithm.WEIGHTED_SCORE,
            totalReprioritizations: this.totalReprioritizations,
            entitiesAffected: this.entitiesAffected,
            averagePriorityChange: this.entitiesAffected > 0
                ? this.totalPriorityChange / this.entitiesAffected
                : 0,
            lastReprioritizationTime: Math.max(...Array.from(this.lastReprioritizationTime.values()), 0)
        };
    }
    /**
     * Reset Statistiken
     */
    resetStatistics() {
        this.totalReprioritizations = 0;
        this.entitiesAffected = 0;
        this.totalPriorityChange = 0;
        this.lastReprioritizationTime.clear();
    }
}
exports.ReprioritizationManager = ReprioritizationManager;
//# sourceMappingURL=ReprioritizationManager.js.map