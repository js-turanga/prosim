/**
 * Preemption Types
 * 
 * Type definitions für Preemption/Interrupt-System.
 * Alle Zeitwerte in SEKUNDEN.
 */

import { Entity } from '../entities/Entity';
import { ProcessingEntity } from './stage.types';

/**
 * Preemption Policy
 */
export interface PreemptionPolicy {
  enabled: boolean;
  mode: PreemptionMode;
  contextSwitchTime: number;           // Sekunden (fixed value)
  resumptionPenalty: number;           // Prozent (0.0 - 1.0)
  maxInterruptsPerEntity?: number;
  cooldownPeriod?: number;             // Sekunden
  preemptabilityCheck?: PreemptabilityCheck;
}

/**
 * Preemption Modes
 */
export enum PreemptionMode {
  NONE = 'NONE',
  PRIORITY_BASED = 'PRIORITY_BASED',
  RESOURCE_BASED = 'RESOURCE_BASED',
  TIME_BASED = 'TIME_BASED',
  CUSTOM = 'CUSTOM'
}

/**
 * Interrupt Trigger Types
 */
export enum InterruptTriggerType {
  PRIORITY_THRESHOLD = 'PRIORITY_THRESHOLD',
  RESOURCE_CONTENTION = 'RESOURCE_CONTENTION',
  SLA_PROXIMITY = 'SLA_PROXIMITY',
  PROCESSING_TIME = 'PROCESSING_TIME',
  QUEUE_LENGTH = 'QUEUE_LENGTH',
  BUSINESS_VALUE = 'BUSINESS_VALUE',
  EMERGENCY = 'EMERGENCY',
  TIME_SLICE = 'TIME_SLICE',
  DEADLINE = 'DEADLINE',
  CUSTOM = 'CUSTOM'
}

/**
 * Interrupt Trigger
 */
export interface InterruptTrigger {
  type: InterruptTriggerType;
  threshold?: number;  // Sekunden oder numerischer Wert
  condition?: (incoming: Entity, processing: Entity, currentTime: number) => boolean;
}

/**
 * Preemptability Check
 */
export interface PreemptabilityCheck {
  minProcessingTime?: number;  // Sekunden - Minimum processing time before preemptable
  protectedStages?: string[];
  protectedEntityTypes?: string[];
}

/**
 * Preemption Action
 */
export enum PreemptionAction {
  SUSPEND = 'SUSPEND',           // Suspend current, start new
  QUEUE = 'QUEUE',              // Queue incoming
  ABORT = 'ABORT',              // Abort current
  SHARE = 'SHARE'               // Time-slice sharing
}

/**
 * Preemption Statistics
 */
export interface PreemptionStatistics {
  enabled: boolean;
  mode: PreemptionMode;
  totalPreemptions: number;
  entitiesPreempted: number;
  averageContextSwitchTime: number;  // Sekunden
  averageResumptionPenalty: number;  // Prozent
  totalContextSwitchTime: number;    // Sekunden
  preemptionRate: number;            // Preemptions per entity
}
