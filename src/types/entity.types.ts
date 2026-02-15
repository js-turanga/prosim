/**
 * Entity (Work Item) Types v2.0
 * 
 * WICHTIG: Alle Zeitwerte in SEKUNDEN (nicht Millisekunden)
 */

import { AttributeDistribution } from './distribution.types';

/**
 * Konfiguration für Entity-Erstellung
 */
export interface EntityCreationConfig {
  type: string;                      // Entity-Typ
  basePriority?: number;            // Basis-Priorität (optional)
  attributeDistributions?: Map<string, AttributeDistribution>;  // Attribut-Verteilungen
  idGenerator?: () => string;       // Optionaler ID-Generator
}

export interface Entity {
  id: string;
  type: string;
  priority: number;
  arrivalTime: number;          // Sekunden
  dueDate?: number;              // Sekunden
  currentStage?: string;
  history: EntityHistoryEvent[];
  attributes: Map<string, any>;
  priorityHistory: PriorityChange[];
  interruptCount: number;
  totalInterruptTime: number;    // Sekunden
  totalContextSwitchTime: number; // Sekunden
  lastInterruptTime?: number;    // Sekunden
  lastPriorityChangeTime?: number; // Sekunden
  isPreempted: boolean;
  savedState?: EntityProcessingState;
  
  // Source Tracking
  sourceStage?: string;          // Stage die Entity erstellt hat
  sourceTimestamp?: number;      // Zeitpunkt der Erstellung (Sekunden)
  
  // Methods
  addHistoryEvent(event: EntityHistoryEvent): void;
  updatePriority(newPriority: number, reason: PriorityChangeReason, timestamp: number, details?: string): void;
  preempt(state: EntityProcessingState, timestamp: number): void;
  resume(timestamp: number, contextSwitchTime: number): void;
  setAttribute(key: string, value: any): void;
  getAttribute(key: string): any;
  hasAttribute(key: string): boolean;
  deleteAttribute(key: string): boolean;
  getLastInterruptTime(): number | undefined;
  calculateLeadTime(currentTime: number): number;
  calculateCycleTime(): number;
  calculateWaitTime(): number;
  getTimeUntilDue(currentTime: number): number | null;
  isOverdue(currentTime: number): boolean;
  getStatistics(currentTime: number): EntityStatistics;
  clone(): Entity;
  toString(): string;
}

export interface EntityProcessingState {
  stageId: string;
  elapsedTime: number;          // Sekunden
  remainingTime: number;        // Sekunden
  allocatedResources: string[];
  timestamp: number;            // Sekunden
  preemptionTime?: number;      // Sekunden (wann preempted)
  completionPercentage?: number;
}

export interface EntityHistoryEvent {
  timestamp: number;            // Sekunden
  eventType: EntityEventType;
  queueId?: string;
  stageId?: string;
  resourceIds?: string[];
  details?: any;
}

export enum EntityEventType {
  CREATED = 'CREATED',
  ARRIVED = 'ARRIVED',
  QUEUE_ENTERED = 'QUEUE_ENTERED',
  QUEUE_EXITED = 'QUEUE_EXITED',
  PROCESSING_STARTED = 'PROCESSING_STARTED',
  PROCESSING_COMPLETED = 'PROCESSING_COMPLETED',
  STAGE_ENTERED = 'STAGE_ENTERED',
  STAGE_EXITED = 'STAGE_EXITED',
  RESOURCE_ALLOCATED = 'RESOURCE_ALLOCATED',
  RESOURCE_RELEASED = 'RESOURCE_RELEASED',
  PRIORITY_CHANGED = 'PRIORITY_CHANGED',
  PREEMPTED = 'PREEMPTED',
  RESUMED = 'RESUMED',
  REPRIORITIZED = 'REPRIORITIZED',
  BLOCKED = 'BLOCKED',
  UNBLOCKED = 'UNBLOCKED',
  QUALITY_PASSED = 'QUALITY_PASSED',
  QUALITY_FAILED = 'QUALITY_FAILED',
  REWORK_REQUIRED = 'REWORK_REQUIRED',
  COMPLETED = 'COMPLETED',
  ABORTED = 'ABORTED'
}

export interface PriorityChange {
  timestamp: number;            // Sekunden
  oldPriority: number;
  newPriority: number;
  reason: PriorityChangeReason;
  details?: string;
}

export enum PriorityChangeReason {
  INITIAL = 'INITIAL',
  REPRIORITIZATION = 'REPRIORITIZATION',
  PREEMPTION = 'PREEMPTION',
  MANUAL = 'MANUAL',
  TRIAGE = 'TRIAGE',
  SLA_ESCALATION = 'SLA_ESCALATION',
  SLA_PROXIMITY = 'SLA_PROXIMITY',
  AGING = 'AGING',
  VALUE_ADJUSTMENT = 'VALUE_ADJUSTMENT'
}

export interface EntityStatistics {
  totalTime: number;            // Sekunden
  waitTime: number;             // Sekunden
  processingTime: number;       // Sekunden
  transportTime: number;        // Sekunden
  contextSwitchTime: number;    // Sekunden
  interruptCount: number;
  priorityChanges: number;
  stagesVisited: number;
  queuesVisited: number;
  waitToProcessRatio: number;
  
  // Derived/Alias properties
  leadTime?: number;             // Total time in system (alias for totalTime)
  cycleTime?: number;            // Processing + Transport time
  totalQueueTime?: number;       // Total time waiting in queues (alias for waitTime)
  totalProcessingTime?: number;  // Alias for processingTime
  flowEfficiency?: number;       // Processing time / Total time
  reworkCount?: number;          // Number of rework cycles
}
