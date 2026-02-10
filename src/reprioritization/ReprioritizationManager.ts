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

import {
  ReprioritizationPolicy,
  ReprioritizationAlgorithm,
  ReprioritizationTrigger,
  ReprioritizationTriggerType,
  ReprioritizationStatistics,
  PriorityFunction,
  PriorityChangeReason
} from '../types/reprioritization.types';
import { Entity } from '../entities/Entity';
import { Queue } from '../queues/Queue';
import { PriorityQueue } from '../queues/PriorityQueue';

export class ReprioritizationManager {
  private policy?: ReprioritizationPolicy;
  private lastReprioritizationTime: Map<string, number> = new Map();
  private totalReprioritizations: number = 0;
  private entitiesAffected: number = 0;
  private totalPriorityChange: number = 0;
  
  constructor(policy?: ReprioritizationPolicy) {
    this.policy = policy;
  }
  
  /**
   * Prüft ob Repriorisierung aktiviert ist
   */
  isEnabled(): boolean {
    return this.policy !== undefined && this.policy.enabled;
  }
  
  /**
   * Evaluiert ob Trigger eine Repriorisierung auslösen soll
   */
  shouldReprioritize(
    trigger: ReprioritizationTrigger,
    queue: Queue,
    currentTime: number
  ): boolean {
    if (!this.isEnabled()) {
      return false;
    }
    
    // Throttling prüfen
    if (this.policy!.throttling && !this.checkThrottling(queue.id, currentTime)) {
      return false;
    }
    
    // Trigger evaluieren
    return this.evaluateTrigger(trigger, queue, currentTime);
  }
  
  /**
   * Prüft Throttling
   */
  private checkThrottling(queueId: string, currentTime: number): boolean {
    const throttling = this.policy!.throttling!;
    const lastTime = this.lastReprioritizationTime.get(queueId);
    
    // WICHTIG: Explizit auf undefined prüfen (nicht falsy, weil lastTime kann 0 sein!)
    if (lastTime === undefined) {
      return true;
    }
    
    const timeSinceLastReprio = currentTime - lastTime;  // Sekunden
    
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
  private evaluateTrigger(
    trigger: ReprioritizationTrigger,
    queue: Queue,
    currentTime: number
  ): boolean {
    switch (trigger.type) {
      case ReprioritizationTriggerType.ARRIVAL:
        return true;
      
      case ReprioritizationTriggerType.QUEUE_LENGTH:
        if (trigger.threshold !== undefined) {
          return queue.getLength() >= trigger.threshold;
        }
        return false;
      
      case ReprioritizationTriggerType.WAIT_TIME:
        if (trigger.threshold !== undefined) {
          return this.hasExcessiveWaitTime(queue, currentTime, trigger.threshold);
        }
        return false;
      
      case ReprioritizationTriggerType.SLA_PROXIMITY:
        if (trigger.threshold !== undefined) {
          return this.hasSLAProximity(queue, currentTime, trigger.threshold);
        }
        return false;
      
      case ReprioritizationTriggerType.CUSTOM:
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
  private hasExcessiveWaitTime(queue: Queue, currentTime: number, threshold: number): boolean {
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
  private hasSLAProximity(queue: Queue, currentTime: number, threshold: number): boolean {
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
  reprioritize(queue: Queue, currentTime: number): number {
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
        entity.updatePriority(
          newPriority,
          PriorityChangeReason.REPRIORITIZATION,
          currentTime,
          `Reprioritized by ${this.policy.algorithm}`
        );
        
        changedCount++;
        this.totalPriorityChange += Math.abs(newPriority - oldPriority);
      }
    }
    
    // Re-sort Queue wenn PriorityQueue
    if (queue instanceof PriorityQueue) {
      (queue as any).resort();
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
  private calculatePriority(entity: Entity, currentTime: number): number {
    if (!this.policy) {
      return entity.priority;
    }
    
    switch (this.policy.algorithm) {
      case ReprioritizationAlgorithm.WEIGHTED_SCORE:
        return this.calculateWeightedScore(entity, currentTime);
      
      case ReprioritizationAlgorithm.CRITICAL_RATIO:
        return this.calculateCriticalRatio(entity, currentTime);
      
      case ReprioritizationAlgorithm.EDD:
        return this.calculateEDD(entity, currentTime);
      
      case ReprioritizationAlgorithm.SLACK:
        return this.calculateSlack(entity, currentTime);
      
      case ReprioritizationAlgorithm.WSPT:
        return this.calculateWSPT(entity);
      
      case ReprioritizationAlgorithm.ATC:
        return this.calculateATC(entity, currentTime);
      
      case ReprioritizationAlgorithm.CUSTOM:
        // Benutzerdefiniert - würde custom function aufrufen
        return entity.priority;
      
      default:
        return entity.priority;
    }
  }
  
  /**
   * WEIGHTED_SCORE: Gewichtete Faktoren
   */
  private calculateWeightedScore(entity: Entity, currentTime: number): number {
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
    score += weights.waitTimeWeight * (waitTime / 60);  // Normalisiert auf Minuten
    
    // Due Date Factor
    if (entity.dueDate) {
      const timeUntilDue = entity.dueDate - currentTime;
      const urgency = Math.max(0, 100 - timeUntilDue / 60);
      score += weights.dueDateWeight * urgency;
    }
    
    // Original Priority Factor
    score += weights.priorityWeight * entity.priority;
    
    // Business Value Factor
    const value = entity.getAttribute('businessValue') as number || 0;
    score += weights.valueWeight * (value / 100);
    
    // Processing Time Factor (inverse - shorter jobs higher priority)
    const procTime = entity.getAttribute('processingTime') as number || 60;
    score += weights.processingTimeWeight * (100 / procTime);
    
    return Math.max(0, Math.min(100, score));
  }
  
  /**
   * CRITICAL_RATIO: (Due - Now) / Processing Time
   */
  private calculateCriticalRatio(entity: Entity, currentTime: number): number {
    if (!entity.dueDate) {
      return entity.priority;
    }
    
    const timeUntilDue = entity.dueDate - currentTime;
    const processingTime = entity.getAttribute('processingTime') as number || 60;
    
    if (processingTime <= 0) {
      return entity.priority;
    }
    
    const cr = timeUntilDue / processingTime;
    
    // Konvertiere CR zu Priorität (0-100)
    // CR < 1 = sehr dringend (hohe Priorität)
    // CR = 1 = genau rechtzeitig (mittlere Priorität)
    // CR > 1 = nicht dringend (niedrige Priorität)
    
    if (cr < 1) {
      return 100;  // Sehr dringend
    } else if (cr < 2) {
      return 75;
    } else if (cr < 5) {
      return 50;
    } else {
      return 25;
    }
  }
  
  /**
   * EDD: Earliest Due Date
   * 
   * Kontinuierliche Berechnung: Je früher die Due Date, desto höher die Priorität
   * Verwendet logarithmische Skalierung für bessere Differenzierung
   */
  private calculateEDD(entity: Entity, currentTime: number): number {
    if (!entity.dueDate) {
      return 0;  // Keine Due Date = niedrigste Priorität
    }
    
    const timeUntilDue = entity.dueDate - currentTime;
    
    if (timeUntilDue <= 0) {
      return 100;  // Überfällig = höchste Priorität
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
    const priority = 100 - (logValue * 20);  // k = 20
    
    // Clamp to 1-100
    return Math.max(1, Math.min(100, Math.round(priority)));
  }
  
  /**
   * SLACK: Due - Now - Processing Time
   */
  private calculateSlack(entity: Entity, currentTime: number): number {
    if (!entity.dueDate) {
      return 0;
    }
    
    const processingTime = entity.getAttribute('processingTime') as number || 60;
    const slack = entity.dueDate - currentTime - processingTime;
    
    // Negativer Slack = sehr dringend
    if (slack < 0) {
      return 100;
    } else if (slack < 1800) {  // < 30 Minuten
      return 80;
    } else if (slack < 3600) {  // < 1 Stunde
      return 60;
    } else if (slack < 14400) {  // < 4 Stunden
      return 40;
    } else {
      return 20;
    }
  }
  
  /**
   * WSPT: Weighted Shortest Processing Time
   */
  private calculateWSPT(entity: Entity): number {
    const processingTime = entity.getAttribute('processingTime') as number || 60;
    const value = entity.getAttribute('businessValue') as number || 1;
    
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
  private calculateATC(entity: Entity, currentTime: number): number {
    if (!entity.dueDate) {
      return entity.priority;
    }
    
    const processingTime = entity.getAttribute('processingTime') as number || 60;
    const value = entity.getAttribute('businessValue') as number || 1;
    const timeUntilDue = entity.dueDate - currentTime;
    
    const K = this.policy?.customParameters?.get('K') || 2;  // Look-ahead parameter
    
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
  getStatistics(): ReprioritizationStatistics {
    return {
      enabled: this.isEnabled(),
      algorithm: this.policy?.algorithm || ReprioritizationAlgorithm.WEIGHTED_SCORE,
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
  resetStatistics(): void {
    this.totalReprioritizations = 0;
    this.entitiesAffected = 0;
    this.totalPriorityChange = 0;
    this.lastReprioritizationTime.clear();
  }
}

// Export types
export {
  ReprioritizationPolicy,
  ReprioritizationAlgorithm,
  ReprioritizationTrigger,
  ReprioritizationTriggerType,
  ReprioritizationStatistics,
  PriorityChangeReason
};
