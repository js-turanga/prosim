/**
 * Event-Klassen für Discrete Event Simulation
 */
import { Entity } from '../entities/Entity';
import { ProcessingEntity } from '../types/stage.types';
/**
 * Basis Event-Klasse
 */
export declare abstract class Event {
    timestamp: number;
    priority: number;
    constructor(timestamp: number, priority?: number);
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
export declare class ArrivalEvent extends Event {
    entity: Entity;
    processId: string;
    constructor(timestamp: number, entity: Entity, processId: string);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Processing Start Event - Entity beginnt Verarbeitung
 */
export declare class ProcessingStartEvent extends Event {
    entity: Entity;
    stageId: string;
    constructor(timestamp: number, entity: Entity, stageId: string);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Processing End Event - Entity beendet Verarbeitung
 */
export declare class ProcessingEndEvent extends Event {
    processingEntity: ProcessingEntity;
    stageId: string;
    constructor(timestamp: number, processingEntity: ProcessingEntity, stageId: string);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Preemption Event - Entity wird unterbrochen
 */
export declare class PreemptionEvent extends Event {
    preemptedEntity: ProcessingEntity;
    preemptingEntity: Entity;
    stageId: string;
    constructor(timestamp: number, preemptedEntity: ProcessingEntity, preemptingEntity: Entity, stageId: string);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Resumption Event - Entity nimmt Verarbeitung wieder auf
 */
export declare class ResumptionEvent extends Event {
    entity: Entity;
    stageId: string;
    constructor(timestamp: number, entity: Entity, stageId: string);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Reprioritization Event - Queue wird repriorisiert
 */
export declare class ReprioritizationEvent extends Event {
    stageId: string;
    queueId: string;
    constructor(timestamp: number, stageId: string, queueId: string);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Resource Available Event - Ressource wird verfügbar
 */
export declare class ResourceAvailableEvent extends Event {
    resourceId: string;
    constructor(timestamp: number, resourceId: string);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Metrics Collection Event - Periodische Metriken-Sammlung
 */
export declare class MetricsCollectionEvent extends Event {
    constructor(timestamp: number);
    execute(engine: any): void;
    toString(): string;
}
/**
 * Custom Event - Benutzerdefiniertes Event
 */
export declare class CustomEvent extends Event {
    eventType: string;
    data: any;
    private handler;
    constructor(timestamp: number, priority: number, eventType: string, data: any, handler: (engine: any, data: any) => void);
    execute(engine: any): void;
    toString(): string;
}
//# sourceMappingURL=Event.d.ts.map