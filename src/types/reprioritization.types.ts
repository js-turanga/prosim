/**
 * Reprioritization Types
 * 
 * Type definitions für dynamische Repriorisierung.
 * Alle Zeitwerte in SEKUNDEN.
 */

import { Entity } from '../entities/Entity';
import { Queue } from '../queues/Queue';

/**
 * Reprioritization Policy
 */
export interface ReprioritizationPolicy {
  enabled: boolean;
  algorithm: ReprioritizationAlgorithm;
  throttling?: ThrottlingPolicy;
  customParameters?: Map<string, any>;
}

/**
 * Reprioritization Algorithms
 */
export enum ReprioritizationAlgorithm {
  WEIGHTED_SCORE = 'WEIGHTED_SCORE',      // Gewichtete Faktoren
  CRITICAL_RATIO = 'CRITICAL_RATIO',      // CR = (Due - Now) / Processing Time
  EDD = 'EDD',                            // Earliest Due Date
  SLACK = 'SLACK',                        // Slack Time = Due - Now - Processing Time
  WSPT = 'WSPT',                          // Weighted Shortest Processing Time
  ATC = 'ATC',                            // Apparent Tardiness Cost
  CUSTOM = 'CUSTOM'                       // Benutzerdefiniert
}

/**
 * Reprioritization Trigger Types
 */
export enum ReprioritizationTriggerType {
  ARRIVAL = 'ARRIVAL',                    // Bei Entity-Ankunft
  COMPLETION = 'COMPLETION',              // Bei Entity-Abschluss
  QUEUE_LENGTH = 'QUEUE_LENGTH',          // Bei Queue-Längen-Schwellwert
  WAIT_TIME = 'WAIT_TIME',                // Bei Wartezeit-Schwellwert
  SLA_PROXIMITY = 'SLA_PROXIMITY',        // Bei SLA-Annäherung
  TIME_INTERVAL = 'TIME_INTERVAL',        // Periodisch
  CUSTOM = 'CUSTOM'                       // Benutzerdefiniert
}

/**
 * Reprioritization Trigger
 */
export interface ReprioritizationTrigger {
  type: ReprioritizationTriggerType;
  threshold?: number;  // Sekunden oder Count
  interval?: number;   // Sekunden (für TIME_INTERVAL)
  condition?: (queue: Queue, currentTime: number) => boolean;
}

/**
 * Throttling Policy
 */
export interface ThrottlingPolicy {
  minInterval?: number;      // Sekunden zwischen Repriorisierungen
  maxFrequency?: number;     // Max Anzahl pro Zeitfenster
  timeWindow?: number;       // Sekunden für Zeitfenster
}

/**
 * Priority Function für WEIGHTED_SCORE
 */
export interface PriorityFunction {
  waitTimeWeight?: number;
  dueDateWeight?: number;
  priorityWeight?: number;
  valueWeight?: number;
  processingTimeWeight?: number;
}

/**
 * Reprioritization Statistics
 */
export interface ReprioritizationStatistics {
  enabled: boolean;
  algorithm: ReprioritizationAlgorithm;
  totalReprioritizations: number;
  entitiesAffected: number;
  averagePriorityChange: number;
  lastReprioritizationTime: number;  // Sekunden
}

/**
 * Priority Change Reason
 */
export enum PriorityChangeReason {
  INITIAL = 'INITIAL',
  REPRIORITIZATION = 'REPRIORITIZATION',
  PREEMPTION = 'PREEMPTION',
  MANUAL = 'MANUAL',
  TRIAGE = 'TRIAGE',
  SLA_ESCALATION = 'SLA_ESCALATION'
}
