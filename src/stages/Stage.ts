/**
 * Stage - Basis-Klasse für alle Verarbeitungseinheiten
 * 
 * Stages sind die zentralen Komponenten im Process Flow.
 * Sie können Atomic (führen Arbeit aus) oder Composite (delegieren) sein.
 */

import {
  Stage as IStage,
  StageType,
  StageMetrics,
  ProcessingEntity,
  QueueDiscipline
} from '../types/stage.types';
import { Queue } from '../queues/Queue';
import { Entity } from '../entities/Entity';
import { Flow } from '../types/flow.types';
import { ResourceRequirement } from '../types/resource.types';
import { PreemptionPolicy, InterruptTrigger } from '../types/all-types';
import { ReprioritizationPolicy, ReprioritizationTrigger } from '../types/all-types';
import { TimeDistribution } from '../types/distribution.types';

export abstract class Stage implements IStage {
  public processingEntities: ProcessingEntity[] = [];
  public preemptedEntities: ProcessingEntity[] = [];
  public blocked: boolean = false;
  public metrics: StageMetrics;
  
  // Interne Tracking-Variablen für Metriken
  private totalProcessingTime = 0;
  private totalQueueTime = 0;
  private busyTime = 0;
  private lastStateChangeTime = 0;
  
  constructor(
    public id: string,
    public name: string,
    public type: StageType,
    public isComposite: boolean,
    public childStages: string[],
    public inputQueue: Queue,
    public outputQueue: Queue,
    public requiredResources: ResourceRequirement[],
    public capacity: number,
    public queueDiscipline: QueueDiscipline,
    public internalFlows: Flow[],
    public interruptTriggers: InterruptTrigger[],
    public reprioritizationTriggers: ReprioritizationTrigger[],
    public parentStage?: string,
    public suspendedQueue?: Queue,
    public processingTime?: TimeDistribution,
    public setupTime?: TimeDistribution,
    public wipLimit?: number,
    public batchSize?: number,
    public failureRate?: number,
    public reworkProbability?: number,
    public valueAdded?: boolean,
    public preemptionPolicy?: PreemptionPolicy,
    public reprioritizationPolicy?: ReprioritizationPolicy,
    public description?: string
  ) {
    this.metrics = this.initializeMetrics();
    this.lastStateChangeTime = 0;
  }
  
  /**
   * Prüft ob Stage bereit ist eine Entity zu verarbeiten
   */
  abstract canStartProcessing(): boolean;
  
  /**
   * Startet die Verarbeitung einer Entity
   */
  abstract startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity;
  
  /**
   * Schließt die Verarbeitung einer Entity ab
   */
  abstract completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void;
  
  /**
   * Gibt das aktuelle WIP-Level zurück
   */
  getCurrentWIP(): number {
    return this.inputQueue.getLength() + this.processingEntities.length;
  }
  
  /**
   * Prüft ob Stage an Kapazitätsgrenze ist
   */
  isAtCapacity(): boolean {
    return this.processingEntities.length >= this.capacity;
  }
  
  /**
   * Prüft ob WIP-Limit erreicht ist
   */
  isWipLimitReached(): boolean {
    if (!this.wipLimit) {
      return false;
    }
    return this.getCurrentWIP() >= this.wipLimit;
  }
  
  /**
   * Blockiert die Stage
   */
  block(timestamp: number): void {
    if (!this.blocked) {
      this.blocked = true;
      this.updateStateChange(timestamp);
    }
  }
  
  /**
   * Hebt Blockierung auf
   */
  unblock(timestamp: number): void {
    if (this.blocked) {
      this.blocked = false;
      this.updateStateChange(timestamp);
    }
  }
  
  /**
   * Findet eine Processing Entity anhand der Entity-ID
   */
  findProcessingEntity(entityId: string): ProcessingEntity | null {
    return this.processingEntities.find(pe => pe.entity.id === entityId) || null;
  }
  
  /**
   * Entfernt eine Processing Entity
   */
  removeProcessingEntity(entityId: string): ProcessingEntity | null {
    const index = this.processingEntities.findIndex(pe => pe.entity.id === entityId);
    if (index === -1) {
      return null;
    }
    
    const pe = this.processingEntities[index]!;
    this.processingEntities.splice(index, 1);
    return pe;
  }
  
  /**
   * Aktualisiert Metriken bei Zustandsänderung
   */
  protected updateStateChange(timestamp: number): void {
    // Track busy time für die Periode seit letzter State change
    // Wichtig: >= 0 damit wir auch von t=0 tracken können
    if (timestamp > this.lastStateChangeTime) {
      const duration = timestamp - this.lastStateChangeTime;
      
      if (this.processingEntities.length > 0) {
        this.busyTime += duration;
      }
    }
    
    this.lastStateChangeTime = timestamp;
  }
  
  /**
   * Berechnet Auslastung
   * Utilization = busyTime / totalElapsedTime
   * Assumes simulation starts at t=0
   */
  calculateUtilization(currentTime: number): number {
    if (currentTime === 0) {
      return 0;
    }
    
    return this.busyTime / currentTime;
  }
  
  /**
   * Aktualisiert Metriken nach Verarbeitung
   */
  protected updateMetrics(processingEntity: ProcessingEntity, timestamp: number): void {
    const processingTime = timestamp - processingEntity.startTime;
    this.totalProcessingTime += processingTime;
    this.metrics.entitiesProcessed++;
    
    if (this.metrics.entitiesProcessed > 0) {
      this.metrics.averageProcessingTime = this.totalProcessingTime / this.metrics.entitiesProcessed;
    }
    
    this.metrics.wipLevel = this.getCurrentWIP();
    this.updateStateChange(timestamp);
  }
  
  /**
   * Initialisiert Metriken
   */
  private initializeMetrics(): StageMetrics {
    return {
      throughput: 0,
      averageQueueTime: 0,
      averageProcessingTime: 0,
      utilization: 0,
      wipLevel: 0,
      blockingFrequency: 0,
      bottleneckIndicator: false,
      reprioritizationCount: 0,
      averageReprioritizationTime: 0,
      reprioritizationBlockingTime: 0,
      priorityChangeFrequency: 0,
      preemptionCount: 0,
      totalContextSwitchTime: 0,
      productivityLoss: 0,
      entitiesProcessed: 0,
      reworkCount: 0,
      averageSetupTime: 0
    };
  }
  
  /**
   * Finalisiert Metriken am Ende der Simulation
   */
  finalizeMetrics(currentTime: number, simulationDuration: number): void {
    // Update state change um letzte Periode zu erfassen
    this.updateStateChange(currentTime);
    
    // Utilization
    this.metrics.utilization = this.calculateUtilization(currentTime);
    
    // Throughput (Entities pro Stunde)
    if (simulationDuration > 0) {
      this.metrics.throughput = (this.metrics.entitiesProcessed / simulationDuration) * 3600000;
    }
    
    // Bottleneck-Indikator (Utilization > 90%)
    this.metrics.bottleneckIndicator = this.metrics.utilization > 0.9;
    
    // Productivity Loss durch Preemption
    if (this.totalProcessingTime > 0) {
      this.metrics.productivityLoss = (this.metrics.totalContextSwitchTime / this.totalProcessingTime) * 100;
    }
  }
  
  /**
   * Gibt eine String-Repräsentation zurück
   */
  toString(): string {
    return `${this.type}Stage[id=${this.id}, name=${this.name}, wip=${this.getCurrentWIP()}/${this.wipLimit || '∞'}]`;
  }
}
