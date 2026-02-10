/**
 * Fair Scheduling Manager
 * 
 * Implementiert Fair Scheduling mit AGING für Priority Queues.
 * Verhindert Starvation durch zeitbasierte Prioritätserhöhung.
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */

import { Entity } from '../entities/Entity';
import { Queue } from '../queues/Queue';
import { PriorityChangeReason } from '../types/entity.types';

/**
 * Fair Scheduling Policy
 */
export interface FairSchedulingPolicy {
  enabled: boolean;
  
  // Aging Configuration
  agingEnabled: boolean;
  agingInterval: number;      // Sekunden - Wie oft Aging durchführen
  agingIncrement: number;     // Prioritäts-Erhöhung pro Aging-Schritt
  maxPriority: number;        // Maximum Priorität
  
  // Starvation Detection
  starvationThreshold: number;  // Sekunden - Wartezeit = Starvation
  starvationBoost: number;      // Extra Priorität bei Starvation
  
  // Source Fairness
  sourceFairnessEnabled: boolean;
  targetFairnessRatio: number;  // Ziel-Fairness (0.8 = ±20% vom erwarteten Share)
  
  // Anti-Domination
  dominationThreshold: number;  // Verhältnis (0.7 = eine Source > 70%)
  dominationPenalty: number;    // Prioritäts-Reduktion für dominante Source
}

/**
 * Aging Statistics
 */
export interface AgingStatistics {
  totalAgingOperations: number;
  entitiesAged: number;
  averagePriorityIncrease: number;
  preventedStarvations: number;
  lastAgingTime: number;  // Sekunden
}

/**
 * Fair Scheduling Manager
 */
export class FairSchedulingManager {
  private policy: FairSchedulingPolicy;
  private lastAgingTime: number = 0;
  private statistics: AgingStatistics = {
    totalAgingOperations: 0,
    entitiesAged: 0,
    averagePriorityIncrease: 0,
    preventedStarvations: 0,
    lastAgingTime: 0
  };
  
  // Tracking für Source Fairness
  private sourceThroughput: Map<string, number> = new Map();
  private lastThroughputUpdate: number = 0;
  
  constructor(policy: FairSchedulingPolicy) {
    this.policy = policy;
  }
  
  /**
   * Prüft ob Aging durchgeführt werden soll
   */
  shouldAge(currentTime: number): boolean {
    if (!this.policy.enabled || !this.policy.agingEnabled) {
      return false;
    }
    
    const timeSinceLastAging = currentTime - this.lastAgingTime;
    return timeSinceLastAging >= this.policy.agingInterval;
  }
  
  /**
   * Führt Aging für Queue durch
   */
  performAging(queue: Queue, currentTime: number): number {
    if (!this.shouldAge(currentTime)) {
      return 0;
    }
    
    const entities = queue.getEntities();
    let agedCount = 0;
    let totalPriorityIncrease = 0;
    
    for (const entity of entities) {
      const waitTime = this.calculateWaitTime(entity, currentTime);
      
      if (waitTime <= 0) continue;
      
      // Berechne Prioritätserhöhung
      const priorityIncrease = this.calculatePriorityIncrease(
        entity,
        waitTime,
        currentTime
      );
      
      if (priorityIncrease > 0) {
        const oldPriority = entity.priority;
        const newPriority = Math.min(
          this.policy.maxPriority,
          oldPriority + priorityIncrease
        );
        
        if (newPriority > oldPriority) {
          entity.updatePriority(
            newPriority,
            PriorityChangeReason.AGING,
            currentTime,
            `Aged after ${waitTime.toFixed(0)}s wait`
          );
          
          agedCount++;
          totalPriorityIncrease += (newPriority - oldPriority);
          
          // Check if prevented starvation
          if (waitTime >= this.policy.starvationThreshold) {
            this.statistics.preventedStarvations++;
          }
        }
      }
    }
    
    // Update Statistics
    if (agedCount > 0) {
      this.statistics.totalAgingOperations++;
      this.statistics.entitiesAged += agedCount;
      this.statistics.averagePriorityIncrease = 
        (this.statistics.averagePriorityIncrease * (this.statistics.totalAgingOperations - 1) + 
         totalPriorityIncrease / agedCount) / this.statistics.totalAgingOperations;
    }
    
    this.lastAgingTime = currentTime;
    this.statistics.lastAgingTime = currentTime;
    
    return agedCount;
  }
  
  /**
   * Berechnet Prioritätserhöhung für Entity
   */
  private calculatePriorityIncrease(
    entity: Entity,
    waitTime: number,
    currentTime: number
  ): number {
    let increase = 0;
    
    // 1. Standard Aging basierend auf Wartezeit
    const agingCycles = Math.floor(waitTime / this.policy.agingInterval);
    increase += agingCycles * this.policy.agingIncrement;
    
    // 2. Starvation Boost
    if (waitTime >= this.policy.starvationThreshold) {
      increase += this.policy.starvationBoost;
    }
    
    // 3. Source Fairness Adjustment
    if (this.policy.sourceFairnessEnabled && entity.sourceStage) {
      const fairnessAdjustment = this.calculateSourceFairnessAdjustment(
        entity.sourceStage,
        currentTime
      );
      increase += fairnessAdjustment;
    }
    
    return increase;
  }
  
  /**
   * Berechnet Wartezeit einer Entity
   */
  private calculateWaitTime(entity: Entity, currentTime: number): number {
    // Suche letztes QUEUE_ENTERED Event
    for (let i = entity.history.length - 1; i >= 0; i--) {
      const event = entity.history[i];
      if (event?.eventType === 'QUEUE_ENTERED') {
        return currentTime - event.timestamp;
      }
    }
    
    // Fallback: Zeit seit Ankunft
    return currentTime - entity.arrivalTime;
  }
  
  /**
   * Berechnet Source Fairness Adjustment
   */
  private calculateSourceFairnessAdjustment(
    sourceStage: string,
    currentTime: number
  ): number {
    // Update throughput wenn nötig
    if (currentTime - this.lastThroughputUpdate > 10) {
      this.updateSourceThroughput(currentTime);
    }
    
    const sourceThroughput = this.sourceThroughput.get(sourceStage) || 0;
    const totalThroughput = Array.from(this.sourceThroughput.values())
      .reduce((sum, t) => sum + t, 0);
    
    if (totalThroughput === 0) return 0;
    
    const numSources = this.sourceThroughput.size;
    const expectedShare = 1 / numSources;
    const actualShare = sourceThroughput / totalThroughput;
    const fairnessRatio = actualShare / expectedShare;
    
    // Wenn Source unterrepräsentiert ist, erhöhe Priorität
    if (fairnessRatio < this.policy.targetFairnessRatio) {
      const deficit = this.policy.targetFairnessRatio - fairnessRatio;
      return deficit * 10;  // Scale factor
    }
    
    return 0;
  }
  
  /**
   * Aktualisiert Source Throughput
   */
  private updateSourceThroughput(currentTime: number): void {
    // Would be called from external source with actual throughput data
    this.lastThroughputUpdate = currentTime;
  }
  
  /**
   * Registriert Dequeue für Source Tracking
   */
  recordDequeue(entity: Entity, currentTime: number): void {
    if (!entity.sourceStage) return;
    
    const current = this.sourceThroughput.get(entity.sourceStage) || 0;
    this.sourceThroughput.set(entity.sourceStage, current + 1);
  }
  
  /**
   * Führt Anti-Domination durch
   */
  performAntiDomination(queue: Queue, currentTime: number): number {
    if (!this.policy.enabled || !this.policy.sourceFairnessEnabled) {
      return 0;
    }
    
    // Gruppiere Entities nach Source
    const entitiesBySource = this.groupEntitiesBySource(queue.getEntities());
    
    if (entitiesBySource.size < 2) {
      return 0;  // Keine Domination möglich
    }
    
    const totalEntities = queue.getLength();
    let adjustedCount = 0;
    
    for (const [source, entities] of entitiesBySource) {
      const share = entities.length / totalEntities;
      
      // Wenn Source dominiert
      if (share > this.policy.dominationThreshold) {
        // Reduziere Priorität leicht
        for (const entity of entities) {
          const oldPriority = entity.priority;
          const newPriority = Math.max(
            0,
            oldPriority - this.policy.dominationPenalty
          );
          
          if (newPriority < oldPriority) {
            entity.updatePriority(
              newPriority,
              PriorityChangeReason.REPRIORITIZATION,
              currentTime,
              `Anti-domination: ${source} has ${(share * 100).toFixed(0)}% share`
            );
            adjustedCount++;
          }
        }
      }
    }
    
    return adjustedCount;
  }
  
  /**
   * Gruppiert Entities nach Source
   */
  private groupEntitiesBySource(entities: Entity[]): Map<string, Entity[]> {
    const groups = new Map<string, Entity[]>();
    
    for (const entity of entities) {
      const source = entity.sourceStage || 'unknown';
      
      if (!groups.has(source)) {
        groups.set(source, []);
      }
      groups.get(source)!.push(entity);
    }
    
    return groups;
  }
  
  /**
   * Gibt Statistiken zurück
   */
  getStatistics(): AgingStatistics {
    return { ...this.statistics };
  }
  
  /**
   * Reset Statistiken
   */
  resetStatistics(): void {
    this.statistics = {
      totalAgingOperations: 0,
      entitiesAged: 0,
      averagePriorityIncrease: 0,
      preventedStarvations: 0,
      lastAgingTime: 0
    };
    this.sourceThroughput.clear();
  }
  
  /**
   * Gibt Fairness-Report zurück
   */
  getFairnessReport(currentTime: number): FairnessReport {
    const sourceThroughputs = Array.from(this.sourceThroughput.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count);
    
    const totalThroughput = sourceThroughputs.reduce((sum, s) => sum + s.count, 0);
    const expectedShare = sourceThroughputs.length > 0 ? 1 / sourceThroughputs.length : 0;
    
    const fairnessScores = sourceThroughputs.map(s => {
      const actualShare = totalThroughput > 0 ? s.count / totalThroughput : 0;
      const fairnessRatio = expectedShare > 0 ? actualShare / expectedShare : 1;
      
      return {
        source: s.source,
        throughput: s.count,
        share: actualShare,
        expectedShare,
        fairnessRatio,
        status: this.getFairnessStatus(fairnessRatio)
      };
    });
    
    // Jain's Fairness Index
    const sumThroughput = sourceThroughputs.reduce((sum, s) => sum + s.count, 0);
    const sumSquared = sourceThroughputs.reduce((sum, s) => sum + s.count ** 2, 0);
    const fairnessIndex = sumSquared > 0
      ? (sumThroughput ** 2) / (sourceThroughputs.length * sumSquared)
      : 1;
    
    return {
      timestamp: currentTime,
      sources: fairnessScores,
      overallFairness: fairnessIndex,
      agingStatistics: this.statistics,
      issues: this.identifyFairnessIssues(fairnessScores)
    };
  }
  
  /**
   * Bestimmt Fairness Status
   */
  private getFairnessStatus(ratio: number): 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' {
    if (ratio >= 0.9 && ratio <= 1.1) return 'EXCELLENT';
    if (ratio >= 0.7 && ratio <= 1.3) return 'GOOD';
    if (ratio >= 0.5 && ratio <= 1.5) return 'FAIR';
    return 'POOR';
  }
  
  /**
   * Identifiziert Fairness-Probleme
   */
  private identifyFairnessIssues(scores: SourceFairnessScore[]): string[] {
    const issues: string[] = [];
    
    for (const score of scores) {
      if (score.fairnessRatio < 0.5) {
        issues.push(`${score.source}: Starved (${(score.fairnessRatio * 100).toFixed(0)}% of expected)`);
      }
      if (score.fairnessRatio > 1.5) {
        issues.push(`${score.source}: Dominating (${(score.fairnessRatio * 100).toFixed(0)}% of expected)`);
      }
    }
    
    return issues;
  }
}

/**
 * Fairness Report
 */
export interface FairnessReport {
  timestamp: number;
  sources: SourceFairnessScore[];
  overallFairness: number;  // Jain's Index (0-1)
  agingStatistics: AgingStatistics;
  issues: string[];
}

/**
 * Source Fairness Score
 */
export interface SourceFairnessScore {
  source: string;
  throughput: number;
  share: number;
  expectedShare: number;
  fairnessRatio: number;
  status: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}

/**
 * Default Fair Scheduling Policy
 */
export const DEFAULT_FAIR_SCHEDULING_POLICY: FairSchedulingPolicy = {
  enabled: true,
  agingEnabled: true,
  agingInterval: 10,        // Alle 10 Sekunden
  agingIncrement: 5,        // +5 Priorität
  maxPriority: 100,
  starvationThreshold: 60,  // 60 Sekunden = Starvation
  starvationBoost: 20,      // +20 Extra Priorität
  sourceFairnessEnabled: true,
  targetFairnessRatio: 0.8,  // ±20% vom erwarteten Share
  dominationThreshold: 0.7,  // 70% = Domination
  dominationPenalty: 3       // -3 Priorität
};
