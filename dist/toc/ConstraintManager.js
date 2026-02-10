"use strict";
/**
 * Constraint Manager
 *
 * Implementiert Theory of Constraints (TOC) - Drum-Buffer-Rope (DBR).
 * Identifiziert und managt System-Constraints (Bottlenecks).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConstraintManager = void 0;
class ConstraintManager {
    stages;
    bufferTimePercentage;
    ropeTimeMultiplier;
    identifiedConstraints = new Map();
    buffers = new Map();
    drumSchedule = new Map();
    constructor(stages, bufferTimePercentage = 0.5, // 50% der Lead Time als Buffer
    ropeTimeMultiplier = 1.0) {
        this.stages = stages;
        this.bufferTimePercentage = bufferTimePercentage;
        this.ropeTimeMultiplier = ropeTimeMultiplier;
    }
    /**
     * Identifiziert das System-Constraint (Bottleneck)
     */
    identifyConstraint(utilizationThreshold = 0.9) {
        let maxUtilization = 0;
        let constraintStage = null;
        // Finde Stage mit höchster Auslastung
        for (const stage of this.stages.values()) {
            if (stage.metrics.utilization > maxUtilization) {
                maxUtilization = stage.metrics.utilization;
                constraintStage = stage;
            }
        }
        // Ist es wirklich ein Constraint?
        if (!constraintStage || maxUtilization < utilizationThreshold) {
            return null;
        }
        // Erstelle Constraint-Objekt
        const constraint = {
            stageId: constraintStage.id,
            utilizationRate: maxUtilization,
            capacity: constraintStage.capacity,
            currentLoad: constraintStage.processingEntities.length,
            bufferSize: this.calculateBufferSize(constraintStage),
            protectionTime: this.calculateProtectionTime(constraintStage)
        };
        this.identifiedConstraints.set(constraintStage.id, constraint);
        return constraint;
    }
    /**
     * Berechnet optimale Buffer-Größe vor dem Constraint
     */
    calculateBufferSize(constraintStage) {
        // Buffer sollte genug sein um Constraint bei Variabilität zu schützen
        // Heuristik: Capacity * 2 + Variability Buffer
        const baseBuffer = constraintStage.capacity * 2;
        const variabilityBuffer = Math.ceil(constraintStage.capacity * 0.5);
        return baseBuffer + variabilityBuffer;
    }
    /**
     * Berechnet Protection Time (Pufferzeit)
     */
    calculateProtectionTime(constraintStage) {
        // Protection Time = Durchschnittliche Processing-Zeit * Buffer-Faktor
        const avgProcessingTime = constraintStage.metrics.averageProcessingTime || 0;
        return avgProcessingTime * this.bufferTimePercentage;
    }
    /**
     * Erstellt einen Constraint-Buffer
     */
    createConstraintBuffer(constraintStageId, precedingStageId) {
        const constraint = this.identifiedConstraints.get(constraintStageId);
        if (!constraint) {
            throw new Error(`No constraint identified for stage ${constraintStageId}`);
        }
        const buffer = {
            id: `buffer-${constraintStageId}`,
            constraintStageId,
            targetLevel: constraint.bufferSize,
            currentLevel: 0,
            redZone: Math.floor(constraint.bufferSize * 0.33),
            yellowZone: Math.floor(constraint.bufferSize * 0.67),
            greenZone: constraint.bufferSize,
            penetrationFrequency: 0,
            averageRecoveryTime: 0,
            managementActions: []
        };
        this.buffers.set(buffer.id, buffer);
        return buffer;
    }
    /**
     * Aktualisiert Buffer-Status
     */
    updateBuffer(bufferId, queue, timestamp) {
        const buffer = this.buffers.get(bufferId);
        if (!buffer) {
            throw new Error(`Buffer ${bufferId} not found`);
        }
        const previousLevel = buffer.currentLevel;
        buffer.currentLevel = queue.getLength();
        // Zone-Penetration tracken
        if (previousLevel >= buffer.redZone && buffer.currentLevel < buffer.redZone) {
            buffer.penetrationFrequency++;
            // Management Action erforderlich
            buffer.managementActions.push({
                timestamp,
                zone: 'RED',
                action: 'EXPEDITE_UPSTREAM',
                reason: 'Buffer penetrated red zone'
            });
        }
        // Hole-Detektion (Buffer zu niedrig)
        if (buffer.currentLevel < buffer.redZone) {
            this.handleBufferHole(buffer, timestamp);
        }
        // Spike-Detektion (Buffer zu voll)
        if (buffer.currentLevel > buffer.greenZone) {
            this.handleBufferSpike(buffer, timestamp);
        }
    }
    /**
     * Behandelt Buffer-Hole (Gefahr von Constraint-Starvation)
     */
    handleBufferHole(buffer, timestamp) {
        // Kritisch: Constraint könnte idle werden
        buffer.managementActions.push({
            timestamp,
            zone: 'RED',
            action: 'EXPEDITE_UPSTREAM',
            reason: 'Critical buffer hole - constraint at risk'
        });
        // TODO: Upstream-Stages beschleunigen
        // - Priorität erhöhen
        // - Zusätzliche Ressourcen
        // - Overtime
    }
    /**
     * Behandelt Buffer-Spike (Zu viel WIP)
     */
    handleBufferSpike(buffer, timestamp) {
        // Buffer läuft über - WIP zu hoch
        buffer.managementActions.push({
            timestamp,
            zone: 'GREEN_EXCEEDED',
            action: 'THROTTLE_RELEASES',
            reason: 'Buffer spike - reduce WIP'
        });
        // TODO: Release-Rate reduzieren (Rope)
    }
    /**
     * Berechnet Constraint-Throughput
     */
    calculateConstraintThroughput(constraintStageId, timeWindow) {
        const constraint = this.identifiedConstraints.get(constraintStageId);
        const stage = this.stages.get(constraintStageId);
        if (!constraint || !stage) {
            return 0;
        }
        // Throughput = Entities Processed / Time Window
        return (stage.metrics.entitiesProcessed / timeWindow) * 3600000; // Per hour
    }
    /**
     * Berechnet System-Throughput (limitiert durch Constraint)
     */
    calculateSystemThroughput() {
        // System-Throughput kann nicht höher sein als Constraint-Throughput
        let minThroughput = Infinity;
        for (const constraint of this.identifiedConstraints.values()) {
            const stage = this.stages.get(constraint.stageId);
            if (stage) {
                const throughput = stage.metrics.throughput;
                minThroughput = Math.min(minThroughput, throughput);
            }
        }
        return minThroughput === Infinity ? 0 : minThroughput;
    }
    /**
     * Prüft Buffer-Health
     */
    assessBufferHealth(bufferId) {
        const buffer = this.buffers.get(bufferId);
        if (!buffer) {
            throw new Error(`Buffer ${bufferId} not found`);
        }
        const fillPercentage = (buffer.currentLevel / buffer.targetLevel) * 100;
        if (buffer.currentLevel <= buffer.redZone) {
            return {
                status: 'CRITICAL',
                fillPercentage,
                recommendation: 'Immediate action required - expedite upstream'
            };
        }
        if (buffer.currentLevel <= buffer.yellowZone) {
            return {
                status: 'WARNING',
                fillPercentage,
                recommendation: 'Monitor closely - prepare to expedite'
            };
        }
        if (buffer.currentLevel <= buffer.greenZone) {
            return {
                status: 'HEALTHY',
                fillPercentage,
                recommendation: 'Normal operation'
            };
        }
        return {
            status: 'OVERFILLED',
            fillPercentage,
            recommendation: 'Reduce releases - too much WIP'
        };
    }
    /**
     * Erstellt Drum-Schedule (basiert auf Constraint-Kapazität)
     */
    scheduleDrum(entities, constraintStageId) {
        const constraint = this.identifiedConstraints.get(constraintStageId);
        const stage = this.stages.get(constraintStageId);
        if (!constraint || !stage) {
            throw new Error('Constraint not identified');
        }
        this.drumSchedule.clear();
        // Sortiere nach Priorität
        const sortedEntities = [...entities].sort((a, b) => b.priority - a.priority);
        // Schedule in Constraint-Kapazitäts-Intervallen
        let currentTime = 0;
        const processingTime = stage.metrics.averageProcessingTime;
        for (let i = 0; i < sortedEntities.length; i += constraint.capacity) {
            const batch = sortedEntities.slice(i, i + constraint.capacity);
            this.drumSchedule.set(currentTime, batch);
            currentTime += processingTime;
        }
        return this.drumSchedule;
    }
    /**
     * Berechnet Rope-Release-Time
     */
    calculateRopeReleaseTime(entityScheduledTime, constraintStageId) {
        const constraint = this.identifiedConstraints.get(constraintStageId);
        if (!constraint) {
            return entityScheduledTime;
        }
        // Rope-Time = Scheduled Time - Protection Time
        const releaseTime = entityScheduledTime - constraint.protectionTime;
        return Math.max(0, releaseTime);
    }
    /**
     * Gibt alle identifizierten Constraints zurück
     */
    getConstraints() {
        return Array.from(this.identifiedConstraints.values());
    }
    /**
     * Gibt alle Buffers zurück
     */
    getBuffers() {
        return Array.from(this.buffers.values());
    }
    /**
     * Gibt Buffer-Statistiken zurück
     */
    getBufferStatistics(bufferId) {
        const buffer = this.buffers.get(bufferId);
        if (!buffer) {
            throw new Error(`Buffer ${bufferId} not found`);
        }
        const health = this.assessBufferHealth(bufferId);
        return {
            bufferId: buffer.id,
            currentLevel: buffer.currentLevel,
            targetLevel: buffer.targetLevel,
            fillPercentage: health.fillPercentage,
            status: health.status,
            penetrationFrequency: buffer.penetrationFrequency,
            managementActionCount: buffer.managementActions.length
        };
    }
    /**
     * Gibt Constraint-Performance zurück
     */
    getConstraintPerformance(constraintStageId) {
        const constraint = this.identifiedConstraints.get(constraintStageId);
        const stage = this.stages.get(constraintStageId);
        if (!constraint || !stage) {
            throw new Error('Constraint not found');
        }
        return {
            stageId: constraint.stageId,
            utilization: constraint.utilizationRate,
            throughput: stage.metrics.throughput,
            avgProcessingTime: stage.metrics.averageProcessingTime,
            currentLoad: constraint.currentLoad,
            capacity: constraint.capacity,
            idleTime: (1 - constraint.utilizationRate) * 100, // Percentage
            productivity: (constraint.currentLoad / constraint.capacity) * 100
        };
    }
    /**
     * Reset
     */
    reset() {
        this.identifiedConstraints.clear();
        this.buffers.clear();
        this.drumSchedule.clear();
    }
}
exports.ConstraintManager = ConstraintManager;
//# sourceMappingURL=ConstraintManager.js.map