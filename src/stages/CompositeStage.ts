/**
 * Composite Stage - Delegiert an Child-Stages
 * 
 * Eine Composite Stage enthält mehrere Child-Stages und
 * delegiert die Verarbeitung an diese.
 */

import { Stage } from './Stage';
import {
  StageType,
  ProcessingEntity
} from '../types/stage.types';
import { Entity } from '../entities/Entity';

export class CompositeStage extends Stage {
  private childStageInstances: Map<string, Stage> = new Map();
  
  constructor(
    config: any,
    childStages: Stage[]
  ) {
    super(
      config.id,
      config.name,
      config.type || StageType.COMPOSITE,
      true, // isComposite
      childStages.map(s => s.id),
      config.inputQueue,
      config.outputQueue,
      [], // requiredResources (Composite hat keine eigenen)
      config.capacity || Infinity,
      config.queueDiscipline,
      config.internalFlows || [],
      config.interruptTriggers || [],
      config.reprioritizationTriggers || [],
      config.parentStage,
      undefined, // suspendedQueue
      undefined, // processingTime
      undefined, // setupTime
      config.wipLimit,
      config.batchSize,
      undefined, // failureRate
      undefined, // reworkProbability
      config.valueAdded,
      config.preemptionPolicy,
      config.reprioritizationPolicy,
      config.description
    );
    
    // Child-Stages registrieren
    for (const child of childStages) {
      this.childStageInstances.set(child.id, child);
    }
    
    // Auto-Bind: Parent Input → First Child Input
    if (childStages.length > 0) {
      this.inputQueue = childStages[0]!.inputQueue;
    }
    
    // Auto-Bind: Last Child Output → Parent Output
    if (childStages.length > 0) {
      this.outputQueue = childStages[childStages.length - 1]!.outputQueue;
    }
  }
  
  canStartProcessing(): boolean {
    // Composite kann starten wenn erstes Child starten kann
    const firstChild = this.getFirstChild();
    if (!firstChild) {
      return false;
    }
    
    // WIP-Limit des Composite prüfen
    if (this.isWipLimitReached()) {
      return false;
    }
    
    return firstChild.canStartProcessing();
  }
  
  startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity {
    // Composite Stages verarbeiten nicht selbst
    // Sie delegieren an Children
    throw new Error(`CompositeStage ${this.id} cannot process entities directly. Use child stages.`);
  }
  
  completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void {
    // Composite Stages verarbeiten nicht selbst
    throw new Error(`CompositeStage ${this.id} cannot complete processing directly. Use child stages.`);
  }
  
  /**
   * Gibt das erste Child zurück
   */
  getFirstChild(): Stage | null {
    if (this.childStages.length === 0) {
      return null;
    }
    
    return this.childStageInstances.get(this.childStages[0]!) || null;
  }
  
  /**
   * Gibt das letzte Child zurück
   */
  getLastChild(): Stage | null {
    if (this.childStages.length === 0) {
      return null;
    }
    
    return this.childStageInstances.get(this.childStages[this.childStages.length - 1]!) || null;
  }
  
  /**
   * Gibt ein Child anhand der ID zurück
   */
  getChild(childId: string): Stage | null {
    return this.childStageInstances.get(childId) || null;
  }
  
  /**
   * Gibt alle Children zurück
   */
  getChildren(): Stage[] {
    return Array.from(this.childStageInstances.values());
  }
  
  /**
   * Berechnet Gesamt-WIP über alle Children
   */
  override getCurrentWIP(): number {
    let totalWIP = 0;
    
    for (const child of this.childStageInstances.values()) {
      totalWIP += child.getCurrentWIP();
    }
    
    return totalWIP;
  }
  
  /**
   * Prüft ob irgendein Child an Kapazitätsgrenze ist
   */
  override isAtCapacity(): boolean {
    for (const child of this.childStageInstances.values()) {
      if (child.isAtCapacity()) {
        return true;
      }
    }
    return false;
  }
  
  /**
   * Aggregiert Metriken von allen Children
   */
  aggregateChildMetrics(): void {
    let totalProcessed = 0;
    let totalProcessingTime = 0;
    let totalPreemptions = 0;
    let totalContextSwitchTime = 0;
    let totalRework = 0;
    let maxUtilization = 0;
    
    for (const child of this.childStageInstances.values()) {
      totalProcessed += child.metrics.entitiesProcessed;
      totalProcessingTime += child.metrics.averageProcessingTime * child.metrics.entitiesProcessed;
      totalPreemptions += child.metrics.preemptionCount;
      totalContextSwitchTime += child.metrics.totalContextSwitchTime;
      totalRework += child.metrics.reworkCount;
      maxUtilization = Math.max(maxUtilization, child.metrics.utilization);
    }
    
    // Aggregierte Metriken
    this.metrics.entitiesProcessed = totalProcessed;
    
    if (totalProcessed > 0) {
      this.metrics.averageProcessingTime = totalProcessingTime / totalProcessed;
    }
    
    this.metrics.preemptionCount = totalPreemptions;
    this.metrics.totalContextSwitchTime = totalContextSwitchTime;
    this.metrics.reworkCount = totalRework;
    this.metrics.utilization = maxUtilization; // Max-Utilization als Bottleneck-Indikator
    this.metrics.wipLevel = this.getCurrentWIP();
    
    // Bottleneck-Detektion
    this.metrics.bottleneckIndicator = this.detectBottleneck();
  }
  
  /**
   * Detektiert Bottleneck unter den Children
   */
  private detectBottleneck(): boolean {
    let maxUtilization = 0;
    let maxUtilizationChild: Stage | null = null;
    
    for (const child of this.childStageInstances.values()) {
      if (child.metrics.utilization > maxUtilization) {
        maxUtilization = child.metrics.utilization;
        maxUtilizationChild = child;
      }
    }
    
    // Bottleneck wenn Utilization > 90%
    return maxUtilization > 0.9;
  }
  
  /**
   * Findet den Bottleneck-Child
   */
  findBottleneck(): Stage | null {
    let maxUtilization = 0;
    let bottleneck: Stage | null = null;
    
    for (const child of this.childStageInstances.values()) {
      if (child.metrics.utilization > maxUtilization) {
        maxUtilization = child.metrics.utilization;
        bottleneck = child;
      }
    }
    
    return bottleneck;
  }
  
  /**
   * Finalisiert Metriken
   */
  override finalizeMetrics(currentTime: number, simulationDuration: number): void {
    // Children finalisieren
    for (const child of this.childStageInstances.values()) {
      child.finalizeMetrics(currentTime, simulationDuration);
    }
    
    // Aggregieren
    this.aggregateChildMetrics();
    
    // Throughput
    if (simulationDuration > 0) {
      this.metrics.throughput = (this.metrics.entitiesProcessed / simulationDuration) * 3600000;
    }
  }
  
  /**
   * Gibt hierarchische Statistiken zurück
   */
  getHierarchicalStatistics(): any {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      currentWIP: this.getCurrentWIP(),
      wipLimit: this.wipLimit,
      utilization: this.metrics.utilization,
      throughput: this.metrics.throughput,
      entitiesProcessed: this.metrics.entitiesProcessed,
      bottleneck: this.findBottleneck()?.id,
      children: this.getChildren().map(child => {
        if (child instanceof CompositeStage) {
          return child.getHierarchicalStatistics();
        } else {
          return (child as any).getStatistics();
        }
      })
    };
  }
  
  /**
   * Gibt String-Repräsentation zurück
   */
  override toString(): string {
    return `CompositeStage[id=${this.id}, name=${this.name}, children=${this.childStages.length}, wip=${this.getCurrentWIP()}]`;
  }
}
