"use strict";
/**
 * Entity v2.0 - Zentrale Arbeitseinheit im System
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Entity = void 0;
const entity_types_1 = require("../types/entity.types");
class Entity {
    id;
    type;
    priority;
    arrivalTime;
    currentStage;
    dueDate;
    history = [];
    attributes = new Map();
    priorityHistory = [];
    interruptCount = 0;
    totalInterruptTime = 0; // Sekunden
    totalContextSwitchTime = 0; // Sekunden
    lastInterruptTime; // Sekunden
    lastPriorityChangeTime; // Sekunden
    isPreempted = false;
    savedState;
    // Source Tracking
    sourceStage; // Stage die Entity erstellt hat
    sourceTimestamp; // Zeitpunkt der Erstellung (Sekunden)
    constructor(id, type, priority, arrivalTime, // Sekunden
    currentStage, dueDate, // Sekunden
    sourceStage) {
        this.id = id;
        this.type = type;
        this.priority = priority;
        this.arrivalTime = arrivalTime;
        this.currentStage = currentStage;
        this.dueDate = dueDate;
        // Initiale Priorität
        this.priorityHistory.push({
            timestamp: arrivalTime,
            oldPriority: priority,
            newPriority: priority,
            reason: entity_types_1.PriorityChangeReason.INITIAL
        });
        // Source Tracking
        if (sourceStage) {
            this.sourceStage = sourceStage;
            this.sourceTimestamp = arrivalTime;
        }
    }
    /**
     * Fügt Event zur Historie hinzu
     */
    addHistoryEvent(event) {
        this.history.push(event);
    }
    /**
     * Aktualisiert Priorität
     */
    updatePriority(newPriority, reason, timestamp, details) {
        if (newPriority === this.priority) {
            return;
        }
        this.priorityHistory.push({
            timestamp,
            oldPriority: this.priority,
            newPriority,
            reason,
            details
        });
        this.priority = newPriority;
        this.lastPriorityChangeTime = timestamp;
        this.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.PRIORITY_CHANGED,
            details: {
                oldPriority: this.priorityHistory[this.priorityHistory.length - 2]?.oldPriority,
                newPriority,
                reason
            }
        });
    }
    /**
     * Markiert Entity als preempted
     */
    preempt(state, timestamp) {
        this.isPreempted = true;
        this.savedState = state;
        this.interruptCount++;
        this.lastInterruptTime = timestamp;
        this.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.PREEMPTED,
            stageId: state.stageId,
            details: {
                elapsedTime: state.elapsedTime,
                remainingTime: state.remainingTime
            }
        });
    }
    /**
     * Setzt Entity fort nach Preemption
     */
    resume(timestamp, contextSwitchTime) {
        this.isPreempted = false;
        this.totalContextSwitchTime += contextSwitchTime;
        if (this.lastInterruptTime) {
            const interruptDuration = timestamp - this.lastInterruptTime;
            this.totalInterruptTime += interruptDuration;
        }
        this.addHistoryEvent({
            timestamp,
            eventType: entity_types_1.EntityEventType.RESUMED,
            stageId: this.savedState?.stageId,
            details: {
                contextSwitchTime,
                totalInterrupts: this.interruptCount
            }
        });
        this.savedState = undefined;
    }
    /**
     * Setzt Attribut
     */
    setAttribute(key, value) {
        this.attributes.set(key, value);
    }
    /**
     * Gibt Attribut zurück
     */
    getAttribute(key) {
        return this.attributes.get(key);
    }
    /**
     * Prüft ob Attribut existiert
     */
    hasAttribute(key) {
        return this.attributes.has(key);
    }
    /**
     * Entfernt Attribut
     */
    deleteAttribute(key) {
        return this.attributes.delete(key);
    }
    /**
     * Gibt letzten Interrupt-Zeitpunkt zurück
     */
    getLastInterruptTime() {
        return this.lastInterruptTime;
    }
    /**
     * Berechnet Lead Time (Sekunden)
     */
    calculateLeadTime(currentTime) {
        return currentTime - this.arrivalTime;
    }
    /**
     * Berechnet Cycle Time (ohne Wartezeit, nur Processing) (Sekunden)
     */
    calculateCycleTime() {
        let processingTime = 0;
        for (let i = 0; i < this.history.length - 1; i++) {
            const event = this.history[i];
            const nextEvent = this.history[i + 1];
            if (event.eventType === entity_types_1.EntityEventType.PROCESSING_STARTED && nextEvent) {
                if (nextEvent.eventType === entity_types_1.EntityEventType.PROCESSING_COMPLETED) {
                    processingTime += nextEvent.timestamp - event.timestamp;
                }
            }
        }
        return processingTime;
    }
    /**
     * Berechnet Wait Time (Sekunden)
     */
    calculateWaitTime() {
        let waitTime = 0;
        for (let i = 0; i < this.history.length - 1; i++) {
            const event = this.history[i];
            const nextEvent = this.history[i + 1];
            if (event.eventType === entity_types_1.EntityEventType.QUEUE_ENTERED && nextEvent) {
                if (nextEvent.eventType === entity_types_1.EntityEventType.QUEUE_EXITED) {
                    waitTime += nextEvent.timestamp - event.timestamp;
                }
            }
        }
        return waitTime;
    }
    /**
     * Gibt Zeit bis Due Date zurück (Sekunden, kann negativ sein)
     */
    getTimeUntilDue(currentTime) {
        if (!this.dueDate) {
            return null;
        }
        return this.dueDate - currentTime;
    }
    /**
     * Prüft ob überfällig
     */
    isOverdue(currentTime) {
        if (!this.dueDate) {
            return false;
        }
        return currentTime > this.dueDate;
    }
    /**
     * Berechnet Statistiken
     */
    getStatistics(currentTime) {
        const totalTime = this.calculateLeadTime(currentTime);
        const waitTime = this.calculateWaitTime();
        const processingTime = this.calculateCycleTime();
        const stagesVisited = new Set(this.history
            .filter(e => e.eventType === entity_types_1.EntityEventType.STAGE_ENTERED)
            .map(e => e.stageId)
            .filter(Boolean)).size;
        const queuesVisited = new Set(this.history
            .filter(e => e.eventType === entity_types_1.EntityEventType.QUEUE_ENTERED)
            .map(e => e.queueId)
            .filter(Boolean)).size;
        return {
            totalTime,
            waitTime,
            processingTime,
            transportTime: 0, // Would need transport events
            contextSwitchTime: this.totalContextSwitchTime,
            interruptCount: this.interruptCount,
            priorityChanges: this.priorityHistory.length - 1,
            stagesVisited,
            queuesVisited,
            waitToProcessRatio: processingTime > 0 ? waitTime / processingTime : 0
        };
    }
    /**
     * Clone Entity (shallow copy)
     */
    clone() {
        const cloned = new Entity(`${this.id}-clone`, this.type, this.priority, this.arrivalTime, this.currentStage, this.dueDate);
        // Copy attributes
        for (const [key, value] of this.attributes) {
            cloned.setAttribute(key, value);
        }
        return cloned;
    }
    /**
     * String Representation
     */
    toString() {
        return `Entity(id=${this.id}, type=${this.type}, priority=${this.priority}, stage=${this.currentStage})`;
    }
}
exports.Entity = Entity;
//# sourceMappingURL=Entity.js.map