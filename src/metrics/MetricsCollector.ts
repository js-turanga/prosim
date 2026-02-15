/**
 * Metrics Collector
 * 
 * Sammelt und aggregiert Metriken während der Simulation.
 */

import { SystemMetrics, BasicMetricsSample } from '../types/all-types';
import { Stage } from '../stages/Stage';
import { ResourceManager } from '../resources/ResourceManager';
import { Entity } from '../entities/Entity';

export class MetricsCollector {
  private samples: BasicMetricsSample[] = [];
  private entities: Entity[] = [];
  private startTime: number = 0;
  private endTime: number = 0;
  
  /**
   * Startet Metriken-Sammlung
   */
  start(timestamp: number): void {
    this.startTime = timestamp;
  }
  
  /**
   * Sammelt einen Metriken-Sample
   */
  collect(
    timestamp: number,
    stages: Map<string, Stage>,
    resourceManager: ResourceManager
  ): void {
    const sample: BasicMetricsSample = {
      timestamp,
      totalWIP: this.calculateTotalWIP(stages),
      stageUtilizations: this.collectStageUtilizations(stages),
      resourceUtilizations: this.collectResourceUtilizations(resourceManager),
      queueLengths: this.collectQueueLengths(stages)
    };
    
    this.samples.push(sample);
    
    // Queue-Längen samplen (für Time-Weighted Average)
    for (const stage of stages.values()) {
      stage.inputQueue.sampleLength();
      stage.outputQueue.sampleLength();
    }
  }
  
  /**
   * Registriert eine abgeschlossene Entity
   */
  addCompletedEntity(entity: Entity): void {
    this.entities.push(entity);
  }
  
  /**
   * Finalisiert Metriken am Ende der Simulation
   */
  finalize(
    timestamp: number,
    stages: Map<string, Stage>,
    resourceManager: ResourceManager,
    warmupEndTime: number
  ): SystemMetrics {
    this.endTime = timestamp;
    const simulationDuration = timestamp - warmupEndTime;
    
    // Finalisiere Stage-Metriken
    for (const stage of stages.values()) {
      stage.finalizeMetrics(timestamp, simulationDuration);
    }
    
    // Finalisiere Ressourcen-Metriken
    resourceManager.finalizeMetrics(timestamp, simulationDuration);
    
    // Berechne System-Metriken
    return this.calculateSystemMetrics(stages, resourceManager, simulationDuration);
  }
  
  /**
   * Berechnet Gesamt-WIP
   */
  private calculateTotalWIP(stages: Map<string, Stage>): number {
    let totalWIP = 0;
    
    for (const stage of stages.values()) {
      totalWIP += stage.getCurrentWIP();
    }
    
    return totalWIP;
  }
  
  /**
   * Berechnet System-Auslastung
   * Verwendet Resource-Auslastung wenn vorhanden, sonst Stage-Auslastung
   */
  private calculateSystemUtilization(
    stages: Map<string, Stage>,
    resourceManager: ResourceManager
  ): number {
    const resourceUtilization = resourceManager.getOverallUtilization();
    
    // Wenn Resources existieren, verwende deren Auslastung
    if (resourceUtilization > 0) {
      return resourceUtilization;
    }
    
    // Sonst: Durchschnittliche Stage-Auslastung
    if (stages.size === 0) {
      return 0;
    }
    
    let totalUtilization = 0;
    for (const stage of stages.values()) {
      totalUtilization += stage.metrics.utilization;
    }
    
    return totalUtilization / stages.size;
  }
  
  /**
   * Sammelt Stage-Auslastungen
   */
  private collectStageUtilizations(stages: Map<string, Stage>): Map<string, number> {
    const utilizations = new Map<string, number>();
    
    for (const stage of stages.values()) {
      utilizations.set(stage.id, stage.metrics.utilization);
    }
    
    return utilizations;
  }
  
  /**
   * Sammelt Ressourcen-Auslastungen
   */
  private collectResourceUtilizations(resourceManager: ResourceManager): Map<string, number> {
    const utilizations = new Map<string, number>();
    
    for (const resource of resourceManager.getAllResources()) {
      utilizations.set(resource.id, resource.metrics.utilization);
    }
    
    return utilizations;
  }
  
  /**
   * Sammelt Queue-Längen
   */
  private collectQueueLengths(stages: Map<string, Stage>): Map<string, number> {
    const lengths = new Map<string, number>();
    
    for (const stage of stages.values()) {
      lengths.set(`${stage.id}-input`, stage.inputQueue.getLength());
      lengths.set(`${stage.id}-output`, stage.outputQueue.getLength());
    }
    
    return lengths;
  }
  
  /**
   * Berechnet System-Metriken
   */
  private calculateSystemMetrics(
    stages: Map<string, Stage>,
    resourceManager: ResourceManager,
    simulationDuration: number
  ): SystemMetrics {
    // Durchsatz
    const totalEntitiesCompleted = this.entities.length;
    const throughput = simulationDuration > 0
      ? (totalEntitiesCompleted / simulationDuration) * 3600000 // Entities/Stunde
      : 0;
    
    // Lead Time & Cycle Time & Wait Time
    let totalLeadTime = 0;
    let totalCycleTime = 0;
    let totalWaitTime = 0;
    
    for (const entity of this.entities) {
      const stats = entity.getStatistics(simulationDuration);
      // Lead Time = Total time in system
      totalLeadTime += stats.totalTime;
      // Cycle Time = Processing time + Transport time
      totalCycleTime += stats.processingTime + stats.transportTime;
      // Wait Time = Time in queues
      totalWaitTime += stats.waitTime;
    }
    
    const averageLeadTime = totalEntitiesCompleted > 0
      ? totalLeadTime / totalEntitiesCompleted
      : 0;
    
    const averageCycleTime = totalEntitiesCompleted > 0
      ? totalCycleTime / totalEntitiesCompleted
      : 0;
    
    const averageWaitTime = totalEntitiesCompleted > 0
      ? totalWaitTime / totalEntitiesCompleted
      : 0;
    
    // WIP (Time-Weighted Average)
    let totalWIPSum = 0;
    for (const sample of this.samples) {
      totalWIPSum += sample.totalWIP;
    }
    const totalWIP = this.samples.length > 0
      ? totalWIPSum / this.samples.length
      : 0;
    
    // Ressourcen-Auslastung
    const resourceUtilization = new Map<string, number>();
    for (const resource of resourceManager.getAllResources()) {
      resourceUtilization.set(resource.id, resource.metrics.utilization);
    }
    
    // Constraint Utilization (max Utilization)
    const bottlenecks = resourceManager.findBottlenecks();
    const constraintUtilization = bottlenecks.length > 0
      ? Math.max(...bottlenecks.map(r => r.metrics.utilization))
      : resourceManager.getOverallUtilization();
    
    // Kosten
    const totalCost = resourceManager.getAllResources()
      .reduce((sum, r) => sum + r.metrics.totalCost, 0);
    
    // Repriorisierung
    let totalReprioritizations = 0;
    let totalReprioritizationTime = 0;
    
    for (const stage of stages.values()) {
      totalReprioritizations += stage.metrics.reprioritizationCount;
      totalReprioritizationTime += stage.metrics.averageReprioritizationTime * stage.metrics.reprioritizationCount;
    }
    
    const reprioritizationOverhead = simulationDuration > 0
      ? (totalReprioritizationTime / simulationDuration) * 100
      : 0;
    
    // Preemption
    let totalInterrupts = 0;
    let totalContextSwitches = 0;
    let totalContextSwitchTime = 0;
    let totalInterruptsPerEntity = 0;
    
    for (const entity of this.entities) {
      totalInterrupts += entity.interruptCount;
      totalContextSwitchTime += entity.totalContextSwitchTime;
    }
    
    for (const stage of stages.values()) {
      totalContextSwitches += stage.metrics.preemptionCount;
      totalContextSwitchTime += stage.metrics.totalContextSwitchTime;
    }
    
    const averageInterruptsPerEntity = totalEntitiesCompleted > 0
      ? totalInterrupts / totalEntitiesCompleted
      : 0;
    
    const contextSwitchOverhead = simulationDuration > 0
      ? (totalContextSwitchTime / simulationDuration) * 100
      : 0;
    
    const preemptionRate = totalEntitiesCompleted > 0
      ? (totalInterrupts / totalEntitiesCompleted) * 100
      : 0;
    
    // Resumption Delay
    const resumptionDelayAverage = totalInterrupts > 0
      ? totalContextSwitchTime / totalInterrupts
      : 0;
    
    const metrics: SystemMetrics = {
      // Throughput
      throughput,
      totalEntitiesCompleted,
      
      // Time Metrics
      averageLeadTime,
      averageCycleTime,
      averageWaitTime,
      
      // WIP
      totalWIP,
      averageWIP: totalWIP, // Same as totalWIP (time-weighted average)
      maxWIP: this.samples.length > 0 ? Math.max(...this.samples.map(s => s.totalWIP)) : 0,
      
      // Utilization
      systemUtilization: this.calculateSystemUtilization(stages, resourceManager),
      resourceUtilization,
      constraintUtilization,
      
      // Cost
      totalCost,
      
      // Reprioritization
      totalReprioritizations,
      totalReprioritizationTime,
      reprioritizationOverhead,
      reprioritizationCost: 0, // TODO: Implementieren
      
      // Preemption/Interrupts
      totalInterrupts,
      totalContextSwitches,
      totalContextSwitchTime,
      contextSwitchOverhead,
      averageInterruptsPerEntity,
      preemptionRate,
      resumptionDelayAverage,
      averageResumptionDelay: resumptionDelayAverage,
      
      // Duration
      simulationDuration,
      warmupDuration: 0 // TODO: Pass warmup duration from caller
    };
    
    return metrics;
  }
  
  /**
   * Gibt alle Samples zurück
   */
  getSamples(): BasicMetricsSample[] {
    return this.samples;
  }
  
  /**
   * Gibt alle abgeschlossenen Entities zurück
   */
  getCompletedEntities(): Entity[] {
    return this.entities;
  }
  
  /**
   * Gibt Statistiken über die Sammlung zurück
   */
  getCollectionStatistics(): {
    sampleCount: number;
    completedEntityCount: number;
    duration: number;
  } {
    return {
      sampleCount: this.samples.length,
      completedEntityCount: this.entities.length,
      duration: this.endTime - this.startTime
    };
  }
  
  /**
   * Exportiert Metriken als CSV
   */
  exportAsCSV(): string {
    const lines: string[] = [];
    
    // Header
    lines.push('timestamp,totalWIP');
    
    // Data
    for (const sample of this.samples) {
      lines.push(`${sample.timestamp},${sample.totalWIP}`);
    }
    
    return lines.join('\n');
  }
  
  /**
   * Reset
   */
  reset(): void {
    this.samples = [];
    this.entities = [];
    this.startTime = 0;
    this.endTime = 0;
  }
}

/**
 * Metriken-Sample
 */
interface MetricsSample {
  timestamp: number;
  totalWIP: number;
  stageUtilizations: Map<string, number>;
  resourceUtilizations: Map<string, number>;
  queueLengths: Map<string, number>;
}
