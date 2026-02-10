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

export class ConstraintManager {
  private identifiedConstraints: Map<string, SystemConstraint> = new Map();
  private buffers: Map<string, ConstraintBuffer> = new Map();
  private drumSchedule: Map<number, Entity[]> = new Map();
  
  constructor(
    private stages: Map<string, Stage>,
    private bufferTimePercentage: number = 0.5, // 50% der Lead Time als Buffer
    private ropeTimeMultiplier: number = 1.0
  ) {}
  
  /**
   * Identifiziert das System-Constraint (Bottleneck)
   */
  identifyConstraint(utilizationThreshold: number = 0.9): SystemConstraint | null {
    let maxUtilization = 0;
    let constraintStage: Stage | null = null;
    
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
    const constraint: SystemConstraint = {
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
  private calculateBufferSize(constraintStage: Stage): number {
    // Buffer sollte genug sein um Constraint bei Variabilität zu schützen
    // Heuristik: Capacity * 2 + Variability Buffer
    
    const baseBuffer = constraintStage.capacity * 2;
    const variabilityBuffer = Math.ceil(constraintStage.capacity * 0.5);
    
    return baseBuffer + variabilityBuffer;
  }
  
  /**
   * Berechnet Protection Time (Pufferzeit)
   */
  private calculateProtectionTime(constraintStage: Stage): number {
    // Protection Time = Durchschnittliche Processing-Zeit * Buffer-Faktor
    const avgProcessingTime = constraintStage.metrics.averageProcessingTime || 0;
    
    return avgProcessingTime * this.bufferTimePercentage;
  }
  
  /**
   * Erstellt einen Constraint-Buffer
   */
  createConstraintBuffer(
    constraintStageId: string,
    precedingStageId: string
  ): ConstraintBuffer {
    const constraint = this.identifiedConstraints.get(constraintStageId);
    
    if (!constraint) {
      throw new Error(`No constraint identified for stage ${constraintStageId}`);
    }
    
    const buffer: ConstraintBuffer = {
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
  updateBuffer(bufferId: string, queue: Queue, timestamp: number): void {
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
  private handleBufferHole(buffer: ConstraintBuffer, timestamp: number): void {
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
  private handleBufferSpike(buffer: ConstraintBuffer, timestamp: number): void {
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
  calculateConstraintThroughput(
    constraintStageId: string,
    timeWindow: number
  ): number {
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
  calculateSystemThroughput(): number {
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
  assessBufferHealth(bufferId: string): BufferHealthStatus {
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
  scheduleDrum(entities: Entity[], constraintStageId: string): Map<number, Entity[]> {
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
  calculateRopeReleaseTime(
    entityScheduledTime: number,
    constraintStageId: string
  ): number {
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
  getConstraints(): SystemConstraint[] {
    return Array.from(this.identifiedConstraints.values());
  }
  
  /**
   * Gibt alle Buffers zurück
   */
  getBuffers(): ConstraintBuffer[] {
    return Array.from(this.buffers.values());
  }
  
  /**
   * Gibt Buffer-Statistiken zurück
   */
  getBufferStatistics(bufferId: string): BufferStatistics {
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
  getConstraintPerformance(constraintStageId: string): ConstraintPerformance {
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
  reset(): void {
    this.identifiedConstraints.clear();
    this.buffers.clear();
    this.drumSchedule.clear();
  }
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
