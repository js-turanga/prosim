/**
 * Stage und Queue Typen
 * 
 * Stages sind die zentralen Verarbeitungseinheiten im System.
 * Sie können Atomic (führen Arbeit aus) oder Composite (delegieren an Children) sein.
 */

import { TimeDistribution } from './distribution.types';
import { Entity } from './entity.types';
import { Flow } from './flow.types';
import { PreemptionPolicy, InterruptTrigger } from './preemption.types';
import { ReprioritizationPolicy, ReprioritizationTrigger } from './reprioritization.types';
import { ResourceRequirement } from './resource.types';

/**
 * Stage-Typ
 */
export enum StageType {
  /** Führt tatsächliche Verarbeitung durch */
  ATOMIC = 'ATOMIC',
  
  /** Delegiert an Child-Stages */
  COMPOSITE = 'COMPOSITE',
  
  /** Atomic mit Triage-Funktionalität */
  INTAKE = 'INTAKE',
  
  /** Atomic für Transport/Bewegung */
  TRANSPORT = 'TRANSPORT'
}

/**
 * Stage - Zentrale Verarbeitungseinheit
 */
export interface Stage {
  /** Eindeutige Stage-ID */
  id: string;
  
  /** Stage-Name */
  name: string;
  
  /** Stage-Typ */
  type: StageType;
  
  /** Optional: Beschreibung */
  description?: string;
  
  // === Hierarchie ===
  
  /** Parent Stage ID (für Child-Stages) */
  parentStage?: string;
  
  /** Child Stage IDs (für Composite Stages) */
  childStages: string[];
  
  /** Ist diese Stage eine Composite Stage? */
  isComposite: boolean;
  
  // === Queues ===
  
  /** Input Queue */
  inputQueue: Queue;
  
  /** Output Queue */
  outputQueue: Queue;
  
  /** Suspended Queue (für preempted Entities) */
  suspendedQueue?: Queue;
  
  // === Processing (nur Atomic) ===
  
  /** Verarbeitungszeit-Verteilung */
  processingTime?: TimeDistribution;
  
  /** Setup-Zeit vor Verarbeitung */
  setupTime?: TimeDistribution;
  
  /** Benötigte Ressourcen */
  requiredResources: ResourceRequirement[];
  
  // === Flow Control ===
  
  /** WIP Limit (Queue + Processing) */
  wipLimit?: number;
  
  /** Kapazität (parallele Verarbeitung) */
  capacity: number;
  
  /** Batch-Größe (optional) */
  batchSize?: number;
  
  /** Queue-Disziplin */
  queueDiscipline: QueueDiscipline;
  
  // === Attribute ===
  
  /** Fehlerrate (0.0-1.0) */
  failureRate?: number;
  
  /** Rework-Wahrscheinlichkeit (0.0-1.0) */
  reworkProbability?: number;
  
  /** Value-Added Activity (für VSM) */
  valueAdded?: boolean;
  
  // === Preemption & Interrupts ===
  
  /** Preemption Policy */
  preemptionPolicy?: PreemptionPolicy;
  
  /** Interrupt Triggers */
  interruptTriggers: InterruptTrigger[];
  
  // === Repriorisierung ===
  
  /** Repriorisierungs-Policy */
  reprioritizationPolicy?: ReprioritizationPolicy;
  
  /** Repriorisierungs-Trigger */
  reprioritizationTriggers: ReprioritizationTrigger[];
  
  // === Flows (nur Composite) ===
  
  /** Interne Flows zwischen Children */
  internalFlows: Flow[];
  
  // === Runtime State (wird vom System verwaltet) ===
  
  /** Aktuell in Bearbeitung befindliche Entities */
  processingEntities: ProcessingEntity[];
  
  /** Preempted Entities */
  preemptedEntities: ProcessingEntity[];
  
  /** Stage ist blockiert (WIP Limit erreicht) */
  blocked: boolean;
  
  /** Metriken */
  metrics: StageMetrics;
}

/**
 * Queue-Disziplin
 */
export enum QueueDiscipline {
  /** First In, First Out */
  FIFO = 'FIFO',
  
  /** Last In, First Out (Stack) */
  LIFO = 'LIFO',
  
  /** Priority-basiert */
  PRIORITY = 'PRIORITY',
  
  /** Shortest Job First */
  SJF = 'SJF',
  
  /** Earliest Due Date */
  EDD = 'EDD',
  
  /** Dynamische Repriorisierung */
  DYNAMIC = 'DYNAMIC'
}

/**
 * Queue Interface
 */
export interface Queue {
  /** Eindeutige Queue-ID */
  id: string;
  
  /** Queue-Name */
  name: string;
  
  /** Kapazität (Infinity für unbegrenzt) */
  capacity: number;
  
  /** Queue-Disziplin */
  discipline: QueueDiscipline;
  
  /** Entities in der Queue (Runtime) */
  entities: Entity[];
  
  /** WIP Limit */
  wipLimit?: number;
  
  // === Repriorisierung State ===
  
  /** Queue wird gerade repriorisiert */
  isBeingReprioritized: boolean;
  
  /** Zeitpunkt der letzten Repriorisierung */
  lastReprioritizationTime?: number;
  
  /** Repriorisierung läuft */
  reprioritizationInProgress: boolean;
  
  // === Metriken ===
  
  /** Queue-Metriken */
  metrics: QueueMetrics;
}

/**
 * Processing Entity (Runtime)
 */
export interface ProcessingEntity {
  /** Entity-Referenz */
  entity: Entity;
  
  /** Start-Zeitpunkt der Verarbeitung */
  startTime: number;
  
  /** Erwartete End-Zeit */
  expectedEndTime: number;
  
  /** Bereits verstrichene Zeit */
  elapsedTime: number;
  
  /** Verbleibende Zeit */
  remainingTime: number;
  
  /** Allokierte Ressourcen */
  allocatedResourceIds: string[];
}

/**
 * Stage-Metriken
 */
export interface StageMetrics {
  /** Durchsatz (Entities/Zeiteinheit) */
  throughput: number;
  
  /** Durchschnittliche Queue-Zeit */
  averageQueueTime: number;
  
  /** Durchschnittliche Processing-Zeit */
  averageProcessingTime: number;
  
  /** Auslastung (0.0-1.0) */
  utilization: number;
  
  /** Aktuelles WIP-Level */
  wipLevel: number;
  
  /** Blockierungs-Häufigkeit */
  blockingFrequency: number;
  
  /** Bottleneck-Indikator */
  bottleneckIndicator: boolean;
  
  // Repriorisierung
  
  /** Anzahl Repriorisierungen */
  reprioritizationCount: number;
  
  /** Durchschnittliche Repriorisierungs-Zeit */
  averageReprioritizationTime: number;
  
  /** Repriorisierungs-Blockierungs-Zeit */
  reprioritizationBlockingTime: number;
  
  /** Häufigkeit von Priority-Changes */
  priorityChangeFrequency: number;
  
  // Preemption
  
  /** Anzahl Preemptions */
  preemptionCount: number;
  
  /** Gesamte Context-Switch-Zeit */
  totalContextSwitchTime: number;
  
  /** Produktivitätsverlust durch Preemption (%) */
  productivityLoss: number;
  
  // Erweiterte Metriken
  
  /** Anzahl verarbeiteter Entities */
  entitiesProcessed: number;
  
  /** Anzahl Rework-Loops */
  reworkCount: number;
  
  /** Durchschnittliche Setup-Zeit */
  averageSetupTime: number;
}

/**
 * Queue-Metriken
 */
export interface QueueMetrics {
  /** Durchschnittliche Wartezeit (Wq) */
  averageWaitTime: number;
  
  /** Durchschnittliche Queue-Länge (Lq) */
  averageLength: number;
  
  /** Maximale Queue-Länge */
  maxLength: number;
  
  /** Anzahl Eintritte */
  totalEntries: number;
  
  /** Anzahl Austritte */
  totalExits: number;
  
  /** Anzahl Repriorisierungen */
  reprioritizationCount: number;
  
  /** Aktuelle Länge */
  currentLength: number;
  
  /** Wartezeit-Verteilung (Histogramm) */
  waitTimeDistribution?: number[];
  
  /** Anzahl Entities die WIP-Limit getroffen haben */
  wipLimitHits: number;
}

/**
 * Intake Stage spezifische Konfiguration
 */
export interface IntakeStageConfig {
  // Base Stage properties
  id: string;
  name: string;
  inputQueue?: Queue;
  outputQueue?: Queue;
  requiredResources?: ResourceRequirement[];
  capacity?: number;
  queueDiscipline?: QueueDiscipline;
  interruptTriggers?: import('./preemption.types').InterruptTrigger[];
  reprioritizationTriggers?: ReprioritizationTrigger[];
  parentStage?: string;
  suspendedQueue?: Queue;
  wipLimit?: number;
  batchSize?: number;
  preemptionPolicy?: import('./preemption.types').PreemptionPolicy;
  reprioritizationPolicy?: import('./reprioritization.types').ReprioritizationPolicy;
  description?: string;
  
  // Intake-specific properties
  /** Triage-Zeit (= Processing-Zeit) */
  triageTime: TimeDistribution;
  
  /** Kategorisierungs-Regeln */
  categorizationRules: CategorizationRule[];
  
  /** Priorisierungs-Regeln */
  prioritizationRules: PrioritizationRule[];
  
  /** Routing-Regeln */
  routingRules: RoutingRule[];
  
  /** Triage-Regeln (alias für backwards compatibility) */
  triageRules?: CategorizationRule[];
  
  /** Output-Queues pro Kategorie */
  outputQueues?: Map<string, Queue>;
}

/**
 * Kategorisierungs-Regel
 */
export interface CategorizationRule {
  /** Rule ID */
  id?: string;
  
  /** Bedingung (Expression) */
  condition?: string;
  
  /** Ist Else-Bedingung */
  isElse?: boolean;
  
  /** Exclusive rule (only one can match) */
  exclusive?: boolean;
  
  /** Ziel-Kategorie */
  category: string;
  
  /** Classification (alias for category) */
  classification?: string;
  
  /** Priority for this category */
  priority?: number;
  
  /** Additional attributes to set */
  attributes?: Map<string, any>;
  
  /** SLA time for this category */
  slaTime?: number;
  
  /** Estimated processing time */
  estimatedProcessingTime?: number;
  
  /** Route to specific stage */
  routeTo?: string;
}

/**
 * Priorisierungs-Regel
 */
export interface PrioritizationRule {
  /** Regel-Code oder Expression */
  rule: string;
}

/**
 * Routing-Regel
 */
export interface RoutingRule {
  /** Bedingung */
  condition?: string;
  
  /** Ist Else-Bedingung */
  isElse?: boolean;
  
  /** Ziel-Stage */
  targetStage: string;
}

/**
 * Transport Stage spezifische Konfiguration
 */
export interface TransportStageConfig {
  /** Quell-Stage */
  fromStage: string;
  
  /** Ziel-Stage */
  toStage: string;
  
  /** Transport-Zeit */
  transportTime: TimeDistribution;
  
  /** Transport-Modus */
  transportMode: TransportMode;
  
  /** Batch-Größe (für BATCHED) */
  batchSize?: number;
}

/**
 * Transport-Modi
 */
export enum TransportMode {
  /** Sofortiger Transport */
  IMMEDIATE = 'IMMEDIATE',
  
  /** Batch-Transport */
  BATCHED = 'BATCHED',
  
  /** Geplanter Transport */
  SCHEDULED = 'SCHEDULED'
}
