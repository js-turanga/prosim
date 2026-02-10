/**
 * Constraint Manager
 *
 * Implementiert Theory of Constraints (TOC) - Drum-Buffer-Rope (DBR).
 * Identifiziert und managt System-Constraints (Bottlenecks).
 */
import { SystemConstraint, ConstraintBuffer } from '../types/all-types';
import { Stage } from '../stages/Stage';
import { Entity } from '../entities/Entity';
import { Queue } from '../queues/Queue';
export declare class ConstraintManager {
    private stages;
    private bufferTimePercentage;
    private ropeTimeMultiplier;
    private identifiedConstraints;
    private buffers;
    private drumSchedule;
    constructor(stages: Map<string, Stage>, bufferTimePercentage?: number, // 50% der Lead Time als Buffer
    ropeTimeMultiplier?: number);
    /**
     * Identifiziert das System-Constraint (Bottleneck)
     */
    identifyConstraint(utilizationThreshold?: number): SystemConstraint | null;
    /**
     * Berechnet optimale Buffer-Größe vor dem Constraint
     */
    private calculateBufferSize;
    /**
     * Berechnet Protection Time (Pufferzeit)
     */
    private calculateProtectionTime;
    /**
     * Erstellt einen Constraint-Buffer
     */
    createConstraintBuffer(constraintStageId: string, precedingStageId: string): ConstraintBuffer;
    /**
     * Aktualisiert Buffer-Status
     */
    updateBuffer(bufferId: string, queue: Queue, timestamp: number): void;
    /**
     * Behandelt Buffer-Hole (Gefahr von Constraint-Starvation)
     */
    private handleBufferHole;
    /**
     * Behandelt Buffer-Spike (Zu viel WIP)
     */
    private handleBufferSpike;
    /**
     * Berechnet Constraint-Throughput
     */
    calculateConstraintThroughput(constraintStageId: string, timeWindow: number): number;
    /**
     * Berechnet System-Throughput (limitiert durch Constraint)
     */
    calculateSystemThroughput(): number;
    /**
     * Prüft Buffer-Health
     */
    assessBufferHealth(bufferId: string): BufferHealthStatus;
    /**
     * Erstellt Drum-Schedule (basiert auf Constraint-Kapazität)
     */
    scheduleDrum(entities: Entity[], constraintStageId: string): Map<number, Entity[]>;
    /**
     * Berechnet Rope-Release-Time
     */
    calculateRopeReleaseTime(entityScheduledTime: number, constraintStageId: string): number;
    /**
     * Gibt alle identifizierten Constraints zurück
     */
    getConstraints(): SystemConstraint[];
    /**
     * Gibt alle Buffers zurück
     */
    getBuffers(): ConstraintBuffer[];
    /**
     * Gibt Buffer-Statistiken zurück
     */
    getBufferStatistics(bufferId: string): BufferStatistics;
    /**
     * Gibt Constraint-Performance zurück
     */
    getConstraintPerformance(constraintStageId: string): ConstraintPerformance;
    /**
     * Reset
     */
    reset(): void;
}
/**
 * Buffer Health Status
 */
export interface BufferHealthStatus {
    status: 'CRITICAL' | 'WARNING' | 'HEALTHY' | 'OVERFILLED';
    fillPercentage: number;
    recommendation: string;
}
/**
 * Buffer-Statistiken
 */
export interface BufferStatistics {
    bufferId: string;
    currentLevel: number;
    targetLevel: number;
    fillPercentage: number;
    status: string;
    penetrationFrequency: number;
    managementActionCount: number;
}
/**
 * Constraint-Performance
 */
export interface ConstraintPerformance {
    stageId: string;
    utilization: number;
    throughput: number;
    avgProcessingTime: number;
    currentLoad: number;
    capacity: number;
    idleTime: number;
    productivity: number;
}
//# sourceMappingURL=ConstraintManager.d.ts.map