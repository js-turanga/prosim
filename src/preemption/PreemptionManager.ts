/**
 * Preemption Manager v2.0
 * 
 * Verwaltet Preemption-Logik und entscheidet über Unterbrechungen.
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 * 
 * Unterstützte Modi:
 * - PRIORITY_BASED: Höhere Priorität kann unterbrechen
 * - RESOURCE_BASED: Bei Ressourcen-Konflikten
 * - TIME_BASED: Zeit-basierte Unterbrechungen
 * - CUSTOM: Benutzerdefiniert
 */

import {
  PreemptionPolicy,
  PreemptionMode,
  InterruptTrigger,
  InterruptTriggerType,
  PreemptionAction,
  PreemptionStatistics
} from '../types/preemption.types';
import { Entity } from '../entities/Entity';
import { ProcessingEntity } from '../types/stage.types';
import { AtomicStage } from '../stages/AtomicStage';

export class PreemptionManager {
  private policy?: PreemptionPolicy;
  
  // Statistics
  private totalPreemptions: number = 0;
  private entitiesPreempted: Set<string> = new Set();
  private totalContextSwitchTime: number = 0;  // Sekunden
  private totalResumptionPenalty: number = 0;
  
  constructor(policy?: PreemptionPolicy) {
    this.policy = policy;
  }
  
  /**
   * Prüft ob Preemption erlaubt ist
   */
  isEnabled(): boolean {
    return this.policy !== undefined && this.policy.enabled;
  }
  
  /**
   * Evaluiert ob eine Preemption durchgeführt werden soll
   */
  shouldPreempt(
    trigger: InterruptTrigger,
    incomingEntity: Entity,
    processingEntity: ProcessingEntity,
    stage: AtomicStage,
    currentTime: number
  ): boolean {
    if (!this.isEnabled() || !this.policy) {
      return false;
    }
    
    // Prüfe ob bereits zu viele Interrupts
    if (this.hasExceededMaxInterrupts(processingEntity.entity)) {
      return false;
    }
    
    // Prüfe Cooldown
    if (this.isInCooldown(processingEntity.entity, currentTime)) {
      return false;
    }
    
    // Prüfe Preemptability
    if (!this.isPreemptable(processingEntity, currentTime)) {
      return false;
    }
    
    // Prüfe Mode (mit Trigger für flexible Logik)
    if (!this.checkMode(incomingEntity, processingEntity.entity, trigger)) {
      return false;
    }
    
    // Evaluiere Trigger
    return this.evaluateTrigger(trigger, incomingEntity, processingEntity, stage, currentTime);
  }
  
  /**
   * Prüft ob Entity preemptable ist
   */
  private isPreemptable(processingEntity: ProcessingEntity, currentTime: number): boolean {
    if (!this.policy?.preemptabilityCheck) {
      return true;
    }
    
    const check = this.policy.preemptabilityCheck;
    
    // Minimum Processing Time
    if (check.minProcessingTime) {
      const processingTime = currentTime - processingEntity.startTime;
      if (processingTime < check.minProcessingTime) {
        return false;  // Noch zu kurz verarbeitet
      }
    }
    
    // Protected Entity Types
    if (check.protectedEntityTypes) {
      if (check.protectedEntityTypes.includes(processingEntity.entity.type)) {
        return false;
      }
    }
    
    return true;
  }
  
  /**
   * Prüft ob Max Interrupts überschritten
   */
  private hasExceededMaxInterrupts(entity: Entity): boolean {
    if (!this.policy?.maxInterruptsPerEntity) {
      return false;
    }
    
    return entity.interruptCount >= this.policy.maxInterruptsPerEntity;
  }
  
  /**
   * Prüft ob in Cooldown-Periode
   */
  private isInCooldown(entity: Entity, currentTime: number): boolean {
    if (!this.policy?.cooldownPeriod) {
      return false;
    }
    
    const lastInterrupt = entity.getLastInterruptTime();
    if (!lastInterrupt) {
      return false;
    }
    
    const timeSinceInterrupt = currentTime - lastInterrupt;
    return timeSinceInterrupt < this.policy.cooldownPeriod;
  }
  
  /**
   * Prüft Preemption-Mode
   */
  private checkMode(incomingEntity: Entity, processingEntity: Entity, trigger?: InterruptTrigger): boolean {
    if (!this.policy) {
      return false;
    }
    
    // Bei bestimmten Triggern ist der Mode weniger restriktiv
    const flexibleTriggers = [
      InterruptTriggerType.SLA_PROXIMITY,
      InterruptTriggerType.DEADLINE,
      InterruptTriggerType.BUSINESS_VALUE,
      InterruptTriggerType.CUSTOM
    ];
    
    if (trigger && flexibleTriggers.includes(trigger.type)) {
      // Diese Triggers haben ihre eigene Logik, Mode ist sekundär
      switch (this.policy.mode) {
        case PreemptionMode.PRIORITY_BASED:
          // Erlaube auch bei gleicher Priorität, wenn Trigger es rechtfertigt
          return true;
        case PreemptionMode.RESOURCE_BASED:
        case PreemptionMode.TIME_BASED:
        case PreemptionMode.CUSTOM:
          return true;
        default:
          return false;
      }
    }
    
    // Standard Mode-Check für PRIORITY_THRESHOLD
    switch (this.policy.mode) {
      case PreemptionMode.PRIORITY_BASED:
        return incomingEntity.priority > processingEntity.priority;
      
      case PreemptionMode.RESOURCE_BASED:
        return true;  // Wird durch Trigger entschieden
      
      case PreemptionMode.TIME_BASED:
        return true;  // Wird durch Trigger entschieden
      
      case PreemptionMode.CUSTOM:
        return true;  // Wird durch Trigger entschieden
      
      default:
        return false;
    }
  }
  
  /**
   * Evaluiert Trigger
   */
  private evaluateTrigger(
    trigger: InterruptTrigger,
    incomingEntity: Entity,
    processingEntity: ProcessingEntity,
    stage: AtomicStage,
    currentTime: number
  ): boolean {
    switch (trigger.type) {
      case InterruptTriggerType.PRIORITY_THRESHOLD:
        return this.evaluatePriorityThreshold(trigger, incomingEntity, processingEntity);
      
      case InterruptTriggerType.SLA_PROXIMITY:
        return this.evaluateSLAProximity(trigger, incomingEntity, currentTime);
      
      case InterruptTriggerType.BUSINESS_VALUE:
        return this.evaluateBusinessValue(trigger, incomingEntity, processingEntity);
      
      case InterruptTriggerType.DEADLINE:
        return this.evaluateDeadline(incomingEntity, processingEntity.entity, currentTime);
      
      case InterruptTriggerType.CUSTOM:
        if (trigger.condition) {
          return trigger.condition(incomingEntity, processingEntity.entity, currentTime);
        }
        return false;
      
      default:
        return false;
    }
  }
  
  /**
   * PRIORITY_THRESHOLD: Prioritätsdifferenz
   */
  private evaluatePriorityThreshold(
    trigger: InterruptTrigger,
    incomingEntity: Entity,
    processingEntity: ProcessingEntity
  ): boolean {
    if (trigger.threshold === undefined) {
      return false;
    }
    
    const priorityDiff = incomingEntity.priority - processingEntity.entity.priority;
    return priorityDiff >= trigger.threshold;
  }
  
  /**
   * SLA_PROXIMITY: Zeit bis Due Date
   */
  private evaluateSLAProximity(
    trigger: InterruptTrigger,
    incomingEntity: Entity,
    currentTime: number
  ): boolean {
    if (!incomingEntity.dueDate || trigger.threshold === undefined) {
      return false;
    }
    
    const timeUntilDue = incomingEntity.dueDate - currentTime;  // Sekunden
    return timeUntilDue <= trigger.threshold && timeUntilDue > 0;
  }
  
  /**
   * BUSINESS_VALUE: Value-Differenz
   */
  private evaluateBusinessValue(
    trigger: InterruptTrigger,
    incomingEntity: Entity,
    processingEntity: ProcessingEntity
  ): boolean {
    if (trigger.threshold === undefined) {
      return false;
    }
    
    const incomingValue = incomingEntity.getAttribute('businessValue') as number || 0;
    const processingValue = processingEntity.entity.getAttribute('businessValue') as number || 0;
    
    const valueDiff = incomingValue - processingValue;
    return valueDiff >= trigger.threshold;
  }
  
  /**
   * DEADLINE: Due Date Comparison
   */
  private evaluateDeadline(
    incomingEntity: Entity,
    processingEntity: Entity,
    currentTime: number
  ): boolean {
    if (!incomingEntity.dueDate || !processingEntity.dueDate) {
      return false;
    }
    
    const incomingUrgency = incomingEntity.dueDate - currentTime;
    const processingUrgency = processingEntity.dueDate - currentTime;
    
    return incomingUrgency < processingUrgency;
  }
  
  /**
   * Führt Preemption aus
   */
  preempt(
    processingEntity: ProcessingEntity,
    incomingEntity: Entity,
    currentTime: number
  ): PreemptionResult {
    if (!this.policy) {
      throw new Error('Preemption policy not configured');
    }
    
    // Mark as preempted
    processingEntity.entity.isPreempted = true;
    processingEntity.entity.interruptCount++;
    
    // Calculate context switch time (Sekunden)
    const contextSwitchTime = this.calculateContextSwitchTime(processingEntity);
    
    // Calculate resumption penalty
    const resumptionPenalty = this.calculateResumptionPenalty(processingEntity);
    
    // Update statistics
    this.totalPreemptions++;
    this.entitiesPreempted.add(processingEntity.entity.id);
    this.totalContextSwitchTime += contextSwitchTime;
    this.totalResumptionPenalty += resumptionPenalty;
    
    // Calculate remaining work
    const elapsedTime = currentTime - processingEntity.startTime;
    const remainingTime = processingEntity.expectedEndTime - currentTime;
    
    // Apply resumption penalty
    const adjustedRemainingTime = remainingTime * (1 + resumptionPenalty);
    
    return {
      preempted: processingEntity,
      contextSwitchTime,
      resumptionPenalty,
      elapsedTime,
      remainingTime: adjustedRemainingTime,
      action: PreemptionAction.SUSPEND
    };
  }
  
  /**
   * Berechnet Context-Switch-Time (Sekunden)
   */
  private calculateContextSwitchTime(processingEntity: ProcessingEntity): number {
    if (!this.policy) {
      return 0;
    }
    
    return this.policy.contextSwitchTime;  // Sekunden
  }
  
  /**
   * Berechnet Resumption-Penalty (0.0 - 1.0)
   */
  private calculateResumptionPenalty(processingEntity: ProcessingEntity): number {
    if (!this.policy) {
      return 0;
    }
    
    return this.policy.resumptionPenalty;  // z.B. 0.1 = 10% Penalty
  }
  
  /**
   * Gibt Statistiken zurück
   */
  getStatistics(): PreemptionStatistics {
    const avgContextSwitch = this.totalPreemptions > 0
      ? this.totalContextSwitchTime / this.totalPreemptions
      : 0;
    
    const avgPenalty = this.totalPreemptions > 0
      ? this.totalResumptionPenalty / this.totalPreemptions
      : 0;
    
    return {
      enabled: this.isEnabled(),
      mode: this.policy?.mode || PreemptionMode.NONE,
      totalPreemptions: this.totalPreemptions,
      entitiesPreempted: this.entitiesPreempted.size,
      averageContextSwitchTime: avgContextSwitch,
      averageResumptionPenalty: avgPenalty,
      totalContextSwitchTime: this.totalContextSwitchTime,
      preemptionRate: this.entitiesPreempted.size > 0
        ? this.totalPreemptions / this.entitiesPreempted.size
        : 0
    };
  }
  
  /**
   * Reset Statistics
   */
  resetStatistics(): void {
    this.totalPreemptions = 0;
    this.entitiesPreempted.clear();
    this.totalContextSwitchTime = 0;
    this.totalResumptionPenalty = 0;
  }
}

/**
 * Preemption Result
 */
export interface PreemptionResult {
  preempted: ProcessingEntity;
  contextSwitchTime: number;     // Sekunden
  resumptionPenalty: number;     // 0.0 - 1.0
  elapsedTime: number;           // Sekunden
  remainingTime: number;         // Sekunden (with penalty applied)
  action: PreemptionAction;
}

// Export types
export {
  PreemptionPolicy,
  PreemptionMode,
  InterruptTrigger,
  InterruptTriggerType,
  PreemptionAction,
  PreemptionStatistics
};
