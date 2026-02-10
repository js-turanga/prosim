/**
 * Atomic Stage - Führt tatsächliche Verarbeitung durch
 * 
 * Eine Atomic Stage ist eine Blatt-Stage in der Hierarchie,
 * die Entities tatsächlich verarbeitet.
 */

import { Stage } from './Stage';
import {
  StageType,
  ProcessingEntity
} from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { EntityEventType } from '../types/entity.types';
import { DistributionSampler } from '../distributions/DistributionSampler';
import { Queue } from '../queues/Queue';

export class AtomicStage extends Stage {
  constructor(
    config: any, // Stage configuration
    private processingTimeDistribution: DistributionSampler,
    private setupTimeDistribution?: DistributionSampler
  ) {
    super(
      config.id,
      config.name,
      config.type || StageType.ATOMIC,
      false, // isComposite
      [], // childStages
      config.inputQueue,
      config.outputQueue,
      config.requiredResources || [],
      config.capacity || 1,
      config.queueDiscipline,
      [], // internalFlows
      config.interruptTriggers || [],
      config.reprioritizationTriggers || [],
      config.parentStage,
      config.suspendedQueue,
      config.processingTime,
      config.setupTime,
      config.wipLimit,
      config.batchSize,
      config.failureRate,
      config.reworkProbability,
      config.valueAdded,
      config.preemptionPolicy,
      config.reprioritizationPolicy,
      config.description
    );
  }
  
  canStartProcessing(): boolean {
    // Prüfungen:
    // 1. Nicht an Kapazitätsgrenze
    // 2. Input Queue nicht leer
    // 3. Output Queue nicht voll
    // 4. Nicht blockiert
    // 5. WIP-Limit nicht erreicht
    
    if (this.isAtCapacity()) {
      return false;
    }
    
    if (this.inputQueue.isEmpty()) {
      return false;
    }
    
    if (this.outputQueue.isFull()) {
      return false;
    }
    
    if (this.blocked) {
      return false;
    }
    
    if (this.isWipLimitReached()) {
      return false;
    }
    
    return true;
  }
  
  startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity {
    // Setup-Zeit samplen
    const setupTime = this.setupTimeDistribution?.sample() || 0;
    
    // Processing-Zeit samplen
    const baseProcessingTime = this.processingTimeDistribution.sample();
    
    // Failure berücksichtigen
    let actualProcessingTime = baseProcessingTime;
    if (this.failureRate && Math.random() < this.failureRate) {
      // Failure: Processing-Zeit erhöht sich
      actualProcessingTime *= (1 + Math.random()); // 0-100% länger
      
      entity.addHistoryEvent({
        timestamp,
        eventType: EntityEventType.QUALITY_FAILED,
        stageId: this.id,
        details: { failure: true }
      });
    }
    
    const totalTime = setupTime + actualProcessingTime;
    
    // Processing Entity erstellen
    const processingEntity: ProcessingEntity = {
      entity,
      startTime: timestamp,
      expectedEndTime: timestamp + totalTime,
      elapsedTime: 0,
      remainingTime: totalTime,
      allocatedResourceIds: allocatedResources
    };
    
    // Zu Processing-Liste hinzufügen
    this.processingEntities.push(processingEntity);
    
    // Entity aktualisieren
    entity.currentStage = this.id;
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.PROCESSING_STARTED,
      stageId: this.id,
      details: {
        setupTime,
        processingTime: actualProcessingTime,
        totalTime
      }
    });
    
    // Ressourcen-Allokation Event
    if (allocatedResources.length > 0) {
      entity.addHistoryEvent({
        timestamp,
        eventType: EntityEventType.RESOURCE_ALLOCATED,
        stageId: this.id,
        details: { resources: allocatedResources }
      });
    }
    
    // State-Change tracken
    this.updateStateChange(timestamp);
    
    return processingEntity;
  }
  
  completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void {
    // Aus Processing-Liste entfernen
    const index = this.processingEntities.indexOf(processingEntity);
    if (index === -1) {
      throw new Error(`Processing entity ${processingEntity.entity.id} not found in stage ${this.id}`);
    }
    this.processingEntities.splice(index, 1);
    
    const entity = processingEntity.entity;
    
    // Rework prüfen
    const needsRework = this.checkRework();
    
    if (needsRework) {
      // Zurück in Input Queue
      entity.addHistoryEvent({
        timestamp,
        eventType: EntityEventType.REWORK_REQUIRED,
        stageId: this.id
      });
      
      this.inputQueue.enqueue(entity, timestamp);
      this.metrics.reworkCount++;
    } else {
      // Normal abschließen
      entity.addHistoryEvent({
        timestamp,
        eventType: EntityEventType.PROCESSING_COMPLETED,
        stageId: this.id,
        details: {
          actualTime: timestamp - processingEntity.startTime
        }
      });
      
      // Quality Check Event
      if (this.failureRate !== undefined) {
        entity.addHistoryEvent({
          timestamp,
          eventType: EntityEventType.QUALITY_PASSED,
          stageId: this.id
        });
      }
      
      // In Output Queue legen
      this.outputQueue.enqueue(entity, timestamp);
    }
    
    // Ressourcen-Freigabe Event
    if (processingEntity.allocatedResourceIds.length > 0) {
      entity.addHistoryEvent({
        timestamp,
        eventType: EntityEventType.RESOURCE_RELEASED,
        stageId: this.id,
        details: { resources: processingEntity.allocatedResourceIds }
      });
    }
    
    // Metriken aktualisieren
    this.updateMetrics(processingEntity, timestamp);
  }
  
  /**
   * Unterbricht eine laufende Verarbeitung (Preemption)
   */
  preemptProcessing(processingEntity: ProcessingEntity, timestamp: number): void {
    // Aus Processing-Liste entfernen
    const index = this.processingEntities.indexOf(processingEntity);
    if (index === -1) {
      throw new Error(`Processing entity ${processingEntity.entity.id} not found in stage ${this.id}`);
    }
    this.processingEntities.splice(index, 1);
    
    // Verstrichene Zeit berechnen
    const elapsedTime = timestamp - processingEntity.startTime;
    const remainingTime = processingEntity.remainingTime - elapsedTime;
    
    // State speichern
    processingEntity.elapsedTime = elapsedTime;
    processingEntity.remainingTime = Math.max(0, remainingTime);
    
    // Zu Suspended Queue
    if (this.suspendedQueue) {
      this.suspendedQueue.enqueue(processingEntity.entity, timestamp);
    }
    
    // Zu Preempted-Liste
    this.preemptedEntities.push(processingEntity);
    
    // Entity State aktualisieren
    processingEntity.entity.preempt(
      {
        stageId: this.id,
        elapsedTime,
        remainingTime: processingEntity.remainingTime,
        allocatedResources: processingEntity.allocatedResourceIds,
        timestamp,
        preemptionTime: timestamp
      },
      timestamp
    );
    
    // Metriken
    this.metrics.preemptionCount++;
    
    // State-Change
    this.updateStateChange(timestamp);
  }
  
  /**
   * Nimmt unterbrochene Verarbeitung wieder auf
   */
  resumeProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity {
    // Finde Preempted Entity
    const preemptedIndex = this.preemptedEntities.findIndex(pe => pe.entity.id === entity.id);
    if (preemptedIndex === -1) {
      throw new Error(`No preempted state found for entity ${entity.id}`);
    }
    
    const preemptedEntity = this.preemptedEntities[preemptedIndex]!;
    this.preemptedEntities.splice(preemptedIndex, 1);
    
    // Resumption Penalty anwenden
    let remainingTime = preemptedEntity.remainingTime;
    if (this.preemptionPolicy?.resumptionPenalty) {
      remainingTime *= (1 + this.preemptionPolicy.resumptionPenalty);
    }
    
    // Neue Processing Entity
    const processingEntity: ProcessingEntity = {
      entity,
      startTime: timestamp,
      expectedEndTime: timestamp + remainingTime,
      elapsedTime: preemptedEntity.elapsedTime,
      remainingTime,
      allocatedResourceIds: allocatedResources
    };
    
    this.processingEntities.push(processingEntity);
    
    // Entity aktualisieren (0 context switch time for resume from preemption)
    entity.resume(timestamp, 0);
    
    // State-Change
    this.updateStateChange(timestamp);
    
    return processingEntity;
  }
  
  /**
   * Prüft ob Rework notwendig ist
   */
  private checkRework(): boolean {
    if (!this.reworkProbability) {
      return false;
    }
    
    return Math.random() < this.reworkProbability;
  }
  
  /**
   * Gibt Statistiken zurück
   */
  getStatistics(): any {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      currentWIP: this.getCurrentWIP(),
      wipLimit: this.wipLimit,
      processingCount: this.processingEntities.length,
      capacity: this.capacity,
      utilization: this.metrics.utilization,
      throughput: this.metrics.throughput,
      avgProcessingTime: this.metrics.averageProcessingTime,
      entitiesProcessed: this.metrics.entitiesProcessed,
      reworkCount: this.metrics.reworkCount,
      preemptionCount: this.metrics.preemptionCount,
      blocked: this.blocked
    };
  }
}
