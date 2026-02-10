/**
 * Simulation Engine v2.0
 *
 * Haupt-Engine für Discrete Event Simulation.
 * Führt den Event-Loop aus und koordiniert alle Komponenten.
 *
 * WICHTIG: Alle Zeitwerte sind in SEKUNDEN (nicht Millisekunden)
 *
 * Version 2.0 Changes:
 * - Zeiteinheit: Sekunden (statt Millisekunden)
 * - Verbesserte Event-Behandlung
 * - Integration mit SimulationController
 * - Bessere Metrics-Collection
 */
import { ProcessFlowModel, SimulationConfig, SimulationResults } from '../types/all-types';
import { EventList } from './EventList';
import { Clock } from './Clock';
import { EntityFactory } from '../entities/EntityFactory';
import { Stage } from '../stages/Stage';
import { ResourceManager } from '../resources/ResourceManager';
import { FlowManager } from '../flows/FlowManager';
import { DistributionSampler } from '../distributions/DistributionSampler';
/**
 * Event Types
 */
export declare enum EventType {
    ARRIVAL = "ARRIVAL",
    PROCESSING_START = "PROCESSING_START",
    PROCESSING_END = "PROCESSING_END",
    RESOURCE_ALLOCATED = "RESOURCE_ALLOCATED",
    RESOURCE_RELEASED = "RESOURCE_RELEASED",
    PREEMPTION = "PREEMPTION",
    REPRIORITIZATION = "REPRIORITIZATION",
    METRICS_COLLECTION = "METRICS_COLLECTION"
}
/**
 * Event Interface
 */
export interface SimulationEvent {
    timestamp: number;
    type: EventType;
    priority: number;
    entityId?: string;
    stageId?: string;
    data?: any;
    execute?: (engine: SimulationEngine) => void;
}
export declare class SimulationEngine {
    private clock;
    private eventList;
    private rng;
    private model;
    private config;
    private stages;
    private resourceManager;
    private flowManager;
    private entityFactories;
    private arrivalDistributions;
    private activeEntities;
    private metricsCollector;
    private isRunning;
    private isPaused;
    private totalEventsProcessed;
    private lastMetricsTime;
    constructor(model: ProcessFlowModel, config: SimulationConfig, stages: Map<string, Stage>, resourceManager: ResourceManager, flowManager: FlowManager, entityFactories: Map<string, EntityFactory>, arrivalDistributions: Map<string, DistributionSampler>);
    /**
     * Initialisiert die Simulation
     */
    initialize(): void;
    /**
     * Führt die Simulation aus
     */
    run(): SimulationResults;
    /**
     * Führt ein Event aus
     */
    private executeEvent;
    /**
     * Behandelt Arrival-Event
     */
    private handleArrival;
    /**
     * Versucht Processing zu starten
     */
    private tryStartProcessing;
    /**
     * Behandelt Processing-End-Event
     */
    private handleProcessingEnd;
    /**
     * Behandelt Metrics-Collection-Event
     */
    private handleMetricsCollection;
    /**
     * Markiert Entity als completed
     */
    private completeEntity;
    /**
     * Scheduled nächste Arrival
     */
    private scheduleArrival;
    /**
     * Scheduled Metrics-Collection
     */
    private scheduleMetricsCollection;
    /**
     * Finalisiert Ergebnisse
     */
    private finalizeResults;
    getClock(): Clock;
    getEventList(): EventList;
    isSimulationRunning(): boolean;
    pause(): void;
    resume(): void;
    stop(): void;
    getStatistics(): {
        currentTime: number;
        progress: number;
        eventsProcessed: number;
        eventsRemaining: number;
        activeEntities: number;
        completedEntities: number;
    };
}
//# sourceMappingURL=SimulationEngine.d.ts.map