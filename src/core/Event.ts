/**
 * Event-Klassen für Discrete Event Simulation
 */

import { Entity } from '../entities/Entity';
import { ProcessingEntity } from '../types/stage.types';

/**
 * Basis Event-Klasse
 */
export abstract class Event {
  constructor(
    public timestamp: number,
    public priority: number = 0
  ) {}
  
  /**
   * Führt das Event aus
   * @param engine Simulation Engine
   */
  abstract execute(engine: any): void;
  
  /**
   * Gibt eine String-Repräsentation zurück
   */
  abstract toString(): string;
}

/**
 * Arrival Event - Entity kommt im System an
 */
export class ArrivalEvent extends Event {
  constructor(
    timestamp: number,
    public entity: Entity,
    public processId: string
  ) {
    super(timestamp, 0); // Niedrigste Priorität
  }
  
  execute(engine: any): void {
    engine.handleArrival(this.entity, this.processId);
  }
  
  toString(): string {
    return `ArrivalEvent[t=${this.timestamp}, entity=${this.entity.id}, process=${this.processId}]`;
  }
}

/**
 * Processing Start Event - Entity beginnt Verarbeitung
 */
export class ProcessingStartEvent extends Event {
  constructor(
    timestamp: number,
    public entity: Entity,
    public stageId: string
  ) {
    super(timestamp, 1);
  }
  
  execute(engine: any): void {
    engine.handleProcessingStart(this.entity, this.stageId);
  }
  
  toString(): string {
    return `ProcessingStartEvent[t=${this.timestamp}, entity=${this.entity.id}, stage=${this.stageId}]`;
  }
}

/**
 * Processing End Event - Entity beendet Verarbeitung
 */
export class ProcessingEndEvent extends Event {
  constructor(
    timestamp: number,
    public processingEntity: ProcessingEntity,
    public stageId: string
  ) {
    super(timestamp, 2);
  }
  
  execute(engine: any): void {
    engine.handleProcessingEnd(this.processingEntity, this.stageId);
  }
  
  toString(): string {
    return `ProcessingEndEvent[t=${this.timestamp}, entity=${this.processingEntity.entity.id}, stage=${this.stageId}]`;
  }
}

/**
 * Preemption Event - Entity wird unterbrochen
 */
export class PreemptionEvent extends Event {
  constructor(
    timestamp: number,
    public preemptedEntity: ProcessingEntity,
    public preemptingEntity: Entity,
    public stageId: string
  ) {
    super(timestamp, 3); // Höhere Priorität
  }
  
  execute(engine: any): void {
    engine.handlePreemption(this.preemptedEntity, this.preemptingEntity, this.stageId);
  }
  
  toString(): string {
    return `PreemptionEvent[t=${this.timestamp}, preempted=${this.preemptedEntity.entity.id}, preempting=${this.preemptingEntity.id}, stage=${this.stageId}]`;
  }
}

/**
 * Resumption Event - Entity nimmt Verarbeitung wieder auf
 */
export class ResumptionEvent extends Event {
  constructor(
    timestamp: number,
    public entity: Entity,
    public stageId: string
  ) {
    super(timestamp, 1);
  }
  
  execute(engine: any): void {
    engine.handleResumption(this.entity, this.stageId);
  }
  
  toString(): string {
    return `ResumptionEvent[t=${this.timestamp}, entity=${this.entity.id}, stage=${this.stageId}]`;
  }
}

/**
 * Reprioritization Event - Queue wird repriorisiert
 */
export class ReprioritizationEvent extends Event {
  constructor(
    timestamp: number,
    public stageId: string,
    public queueId: string
  ) {
    super(timestamp, 4); // Hohe Priorität
  }
  
  execute(engine: any): void {
    engine.handleReprioritization(this.stageId, this.queueId);
  }
  
  toString(): string {
    return `ReprioritizationEvent[t=${this.timestamp}, stage=${this.stageId}, queue=${this.queueId}]`;
  }
}

/**
 * Resource Available Event - Ressource wird verfügbar
 */
export class ResourceAvailableEvent extends Event {
  constructor(
    timestamp: number,
    public resourceId: string
  ) {
    super(timestamp, 1);
  }
  
  execute(engine: any): void {
    engine.handleResourceAvailable(this.resourceId);
  }
  
  toString(): string {
    return `ResourceAvailableEvent[t=${this.timestamp}, resource=${this.resourceId}]`;
  }
}

/**
 * Metrics Collection Event - Periodische Metriken-Sammlung
 */
export class MetricsCollectionEvent extends Event {
  constructor(timestamp: number) {
    super(timestamp, 10); // Niedrigste Priorität
  }
  
  execute(engine: any): void {
    engine.collectMetrics();
  }
  
  toString(): string {
    return `MetricsCollectionEvent[t=${this.timestamp}]`;
  }
}

/**
 * Custom Event - Benutzerdefiniertes Event
 */
export class CustomEvent extends Event {
  constructor(
    timestamp: number,
    priority: number,
    public eventType: string,
    public data: any,
    private handler: (engine: any, data: any) => void
  ) {
    super(timestamp, priority);
  }
  
  execute(engine: any): void {
    this.handler(engine, this.data);
  }
  
  toString(): string {
    return `CustomEvent[t=${this.timestamp}, type=${this.eventType}]`;
  }
}
