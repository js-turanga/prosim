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
import { Entity } from '../entities/Entity';
import { EntityFactory } from '../entities/EntityFactory';
import { Stage } from '../stages/Stage';
import { ResourceManager } from '../resources/ResourceManager';
import { FlowManager } from '../flows/FlowManager';
import { MetricsCollector } from '../metrics/MetricsCollector';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
import { DistributionSampler } from '../distributions/DistributionSampler';
import { TimeUtils } from '../utils/TimeUtils';
import { EntityEventType } from '../types/entity.types';

/**
 * Event Types
 */
export enum EventType {
  ARRIVAL = 'ARRIVAL',
  PROCESSING_START = 'PROCESSING_START',
  PROCESSING_END = 'PROCESSING_END',
  RESOURCE_ALLOCATED = 'RESOURCE_ALLOCATED',
  RESOURCE_RELEASED = 'RESOURCE_RELEASED',
  PREEMPTION = 'PREEMPTION',
  REPRIORITIZATION = 'REPRIORITIZATION',
  METRICS_COLLECTION = 'METRICS_COLLECTION'
}

/**
 * Event Interface
 */
export interface SimulationEvent {
  timestamp: number;  // Sekunden
  type: EventType;
  priority: number;
  entityId?: string;
  stageId?: string;
  data?: any;
  execute?: (engine: SimulationEngine) => void;
}

export class SimulationEngine {
  // Core Components
  private clock: Clock;
  private eventList: EventList;
  private rng: RandomNumberGenerator;
  
  // Model Components
  private model: ProcessFlowModel;
  private config: SimulationConfig;
  private stages: Map<string, Stage>;
  private resourceManager: ResourceManager;
  private flowManager: FlowManager;
  
  // Entity Management
  private entityFactories: Map<string, EntityFactory>;
  private arrivalDistributions: Map<string, DistributionSampler>;
  private activeEntities: Map<string, Entity> = new Map();
  
  // Metrics
  private metricsCollector: MetricsCollector;
  
  // State
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private totalEventsProcessed: number = 0;
  private lastMetricsTime: number = 0;
  
  constructor(
    model: ProcessFlowModel,
    config: SimulationConfig,
    stages: Map<string, Stage>,
    resourceManager: ResourceManager,
    flowManager: FlowManager,
    entityFactories: Map<string, EntityFactory>,
    arrivalDistributions: Map<string, DistributionSampler>
  ) {
    this.model = model;
    this.config = config;
    this.stages = stages;
    this.resourceManager = resourceManager;
    this.flowManager = flowManager;
    this.entityFactories = entityFactories;
    this.arrivalDistributions = arrivalDistributions;
    
    // Initialize Core (Zeitwerte in Sekunden!)
    this.rng = new RandomNumberGenerator(config.seed || 42);
    this.clock = new Clock(0, config.runDuration, config.warmupPeriod);
    this.eventList = new EventList();
    this.metricsCollector = new MetricsCollector();
    
    console.log('=== SimulationEngine v2.0 Initialized ===');
    console.log(`Run Duration: ${TimeUtils.formatDuration(config.runDuration)}`);
    console.log(`Warmup Period: ${TimeUtils.formatDuration(config.warmupPeriod || 0)}`);
    console.log(`Seed: ${config.seed}`);
    console.log(`Processes: ${model.processes.length}`);
    console.log(`Stages: ${stages.size}`);
  }
  
  /**
   * Initialisiert die Simulation
   */
  initialize(): void {
    console.log('\n=== Initializing Simulation ===');
    
    // Reset State
    this.activeEntities.clear();
    this.totalEventsProcessed = 0;
    this.lastMetricsTime = 0;
    
    // Schedule Initial Arrivals für alle Processes
    for (const process of this.model.processes) {
      this.scheduleArrival(process.id, 0);
    }
    
    // Metrics Collection starten
    this.metricsCollector.start(0);
    
    // Schedule periodische Metrics-Collection
    const interval = this.config.metricsCollectionInterval || 60; // Default: 60 Sekunden
    this.scheduleMetricsCollection(interval);
    
    console.log(`Scheduled ${this.eventList.size()} initial events`);
    console.log('Initialization complete\n');
  }
  
  /**
   * Führt die Simulation aus
   */
  run(): SimulationResults {
    if (this.isRunning) {
      throw new Error('Simulation is already running');
    }
    
    this.isRunning = true;
    console.log('=== Starting Simulation ===\n');
    
    const startWallClock = Date.now();
    let lastProgressLog = 0;
    
    // Main Event Loop
    while (!this.eventList.isEmpty() && !this.clock.isFinished() && this.isRunning) {
      if (this.isPaused) {
        continue;
      }
      
      // Get next event
      const event = this.eventList.next();
      if (!event) break;
      
      // Advance clock
      this.clock.setTime(event.timestamp);
      
      // Execute event (cast to SimulationEvent as we know it has the required properties)
      this.executeEvent(event as SimulationEvent);
      
      this.totalEventsProcessed++;
      
      // Progress logging (alle 5% oder 1000 Events)
      const progress = this.clock.getProgress();
      if (progress - lastProgressLog >= 0.05 || this.totalEventsProcessed % 1000 === 0) {
        console.log(`Progress: ${(progress * 100).toFixed(1)}% | Events: ${this.totalEventsProcessed} | Time: ${TimeUtils.formatDuration(this.clock.getTime())}`);
        lastProgressLog = progress;
      }
    }
    
    const endWallClock = Date.now();
    const wallClockTime = (endWallClock - startWallClock) / 1000; // Sekunden
    
    this.isRunning = false;
    
    console.log('\n=== Simulation Completed ===');
    console.log(`Total Events: ${this.totalEventsProcessed}`);
    console.log(`Final Simulation Time: ${TimeUtils.formatDuration(this.clock.getTime())}`);
    console.log(`Wall-Clock Time: ${wallClockTime.toFixed(2)}s`);
    console.log(`Events/Second: ${(this.totalEventsProcessed / wallClockTime).toFixed(0)}`);
    console.log(`Completed Entities: ${this.metricsCollector.getCompletedEntities().length}`);
    console.log(`Active Entities: ${this.activeEntities.size}`);
    
    // Finalize and return results
    return this.finalizeResults();
  }
  
  /**
   * Führt ein Event aus
   */
  private executeEvent(event: SimulationEvent): void {
    // Custom execute function (falls vorhanden)
    if (event.execute) {
      event.execute(this);
      return;
    }
    
    // Standard event handling
    switch (event.type) {
      case EventType.ARRIVAL:
        this.handleArrival(event);
        break;
      
      case EventType.PROCESSING_END:
        this.handleProcessingEnd(event);
        break;
      
      case EventType.METRICS_COLLECTION:
        this.handleMetricsCollection(event);
        break;
      
      default:
        console.warn(`Unknown event type: ${event.type}`);
    }
  }
  
  /**
   * Behandelt Arrival-Event
   */
  private handleArrival(event: SimulationEvent): void {
    const processId = event.data.processId;
    const process = this.model.processes.find(p => p.id === processId);
    
    if (!process) {
      console.error(`Process ${processId} not found`);
      return;
    }
    
    // Create Entity
    const factory = this.entityFactories.get(processId);
    if (!factory) {
      console.error(`EntityFactory for process ${processId} not found`);
      return;
    }
    
    const entity = factory.create(event.timestamp);
    this.activeEntities.set(entity.id, entity);
    
    // Get Entry Stage
    const entryStage = this.stages.get(process.entryStage);
    if (!entryStage) {
      console.error(`Entry stage ${process.entryStage} not found`);
      return;
    }
    
    // Enqueue
    const enqueued = entryStage.inputQueue.enqueue(entity, event.timestamp);
    
    if (enqueued) {
      entity.currentStage = entryStage.id;
      this.tryStartProcessing(entryStage, event.timestamp);
    } else {
      console.warn(`Entity ${entity.id} rejected by ${entryStage.id} (queue full)`);
      this.activeEntities.delete(entity.id);
    }
    
    // Schedule next arrival
    this.scheduleArrival(processId, event.timestamp);
  }
  
  /**
   * Versucht Processing zu starten
   */
  private tryStartProcessing(stage: Stage, timestamp: number): void {
    while (stage.canStartProcessing()) {
      const entity = stage.inputQueue.dequeue(timestamp);
      if (!entity) break;
      
      // Allocate Resources
      const resources = this.resourceManager.allocateResources(
        stage.requiredResources,
        entity.id,
        stage.id,
        timestamp,
        0
      );
      
      if (!resources) {
        // Requeue and wait
        stage.inputQueue.enqueue(entity, timestamp);
        break;
      }
      
      const resourceIds = resources.map(r => r.id);
      
      // Start Processing
      const processingEntity = stage.startProcessing(entity, timestamp, resourceIds);
      
      // Schedule Processing End
      this.eventList.add({
        timestamp: processingEntity.expectedEndTime,
        type: EventType.PROCESSING_END,
        priority: 1,
        entityId: entity.id,
        stageId: stage.id,
        data: { processingEntity }
      });
    }
  }
  
  /**
   * Behandelt Processing-End-Event
   */
  private handleProcessingEnd(event: SimulationEvent): void {
    const stage = this.stages.get(event.stageId!);
    if (!stage) {
      console.error(`Stage ${event.stageId} not found`);
      return;
    }
    
    const processingEntity = event.data.processingEntity;
    const entity = processingEntity.entity;
    
    // Complete Processing
    stage.completeProcessing(processingEntity, event.timestamp);
    
    // Release Resources
    this.resourceManager.releaseAllForEntity(entity.id, event.timestamp);
    
    // Find Next Flow
    const nextFlow = this.flowManager.findNextFlow(entity, stage.id);
    
    if (nextFlow) {
      // Route to next stage
      const nextStage = this.stages.get(nextFlow.toStage);
      if (!nextStage) {
        console.error(`Next stage ${nextFlow.toStage} not found`);
        return;
      }
      
      const enqueued = nextStage.inputQueue.enqueue(entity, event.timestamp);
      
      if (enqueued) {
        entity.currentStage = nextStage.id;
        this.tryStartProcessing(nextStage, event.timestamp);
      } else {
        console.warn(`Entity ${entity.id} blocked at ${nextStage.id}`);
      }
    } else {
      // Completed
      this.completeEntity(entity, event.timestamp);
    }
    
    // Try next entity
    this.tryStartProcessing(stage, event.timestamp);
  }
  
  /**
   * Behandelt Metrics-Collection-Event
   */
  private handleMetricsCollection(event: SimulationEvent): void {
    this.metricsCollector.collect(
      event.timestamp,
      this.stages,
      this.resourceManager
    );
    
    this.lastMetricsTime = event.timestamp;
    
    // Schedule next collection
    const interval = this.config.metricsCollectionInterval || 60;
    this.scheduleMetricsCollection(event.timestamp + interval);
  }
  
  /**
   * Markiert Entity als completed
   */
  private completeEntity(entity: Entity, timestamp: number): void {
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.COMPLETED,
      details: { finalTime: timestamp }
    });
    
    this.activeEntities.delete(entity.id);
    this.metricsCollector.addCompletedEntity(entity);
  }
  
  /**
   * Scheduled nächste Arrival
   */
  private scheduleArrival(processId: string, currentTime: number): void {
    const process = this.model.processes.find(p => p.id === processId);
    if (!process || !process.arrivalConfig) return;
    
    // Check max arrivals
    const arrivedCount = this.metricsCollector.getCompletedEntities()
      .filter(e => e.type === process.entityType).length + 
      Array.from(this.activeEntities.values())
      .filter(e => e.type === process.entityType).length;
    
    if (process.arrivalConfig.maxArrivals && 
        arrivedCount >= process.arrivalConfig.maxArrivals) {
      return;
    }
    
    // Sample inter-arrival time (in Sekunden)
    const distribution = this.arrivalDistributions.get(processId);
    if (!distribution) return;
    
    const interArrivalTime = distribution.sample();
    const nextArrivalTime = currentTime + interArrivalTime;
    
    // Don't schedule beyond end
    if (nextArrivalTime > this.config.runDuration) {
      return;
    }
    
    this.eventList.add({
      timestamp: nextArrivalTime,
      type: EventType.ARRIVAL,
      priority: 0,
      data: { processId }
    });
  }
  
  /**
   * Scheduled Metrics-Collection
   */
  private scheduleMetricsCollection(timestamp: number): void {
    if (timestamp > this.config.runDuration) {
      return;
    }
    
    this.eventList.add({
      timestamp,
      type: EventType.METRICS_COLLECTION,
      priority: 2,
      data: {}
    });
  }
  
  /**
   * Finalisiert Ergebnisse
   */
  private finalizeResults(): SimulationResults {
    const finalTime = this.clock.getTime();
    const warmupEndTime = this.config.warmupPeriod || 0;
    
    // Final metrics collection
    this.metricsCollector.collect(finalTime, this.stages, this.resourceManager);
    
    // Finalize
    const systemMetrics = this.metricsCollector.finalize(
      finalTime,
      this.stages,
      this.resourceManager,
      warmupEndTime
    );
    
    // Collect component metrics
    const stageMetrics = new Map();
    for (const [id, stage] of this.stages) {
      stageMetrics.set(id, stage.metrics);
    }
    
    const queueMetrics = new Map();
    for (const [id, stage] of this.stages) {
      queueMetrics.set(`${id}-input`, stage.inputQueue.metrics);
      queueMetrics.set(`${id}-output`, stage.outputQueue.metrics);
    }
    
    const resourceMetrics = new Map();
    for (const resource of this.resourceManager.getAllResources()) {
      resourceMetrics.set(resource.id, resource.metrics);
    }
    
    return {
      systemMetrics,
      stageMetrics,
      queueMetrics,
      resourceMetrics,
      entities: this.metricsCollector.getCompletedEntities(),  // Required property
      completedEntities: this.metricsCollector.getCompletedEntities(),
      // samples: this.metricsCollector.getSamples(), // BasicMetricsSample[] - omitted, use separate metric
      simulationDuration: finalTime,
      warmupDuration: warmupEndTime,
      totalEvents: this.totalEventsProcessed,
      seed: this.config.seed || this.config.randomSeed
    };
  }
  
  // Accessor Methods
  getClock(): Clock { return this.clock; }
  getEventList(): EventList { return this.eventList; }
  isSimulationRunning(): boolean { return this.isRunning; }
  pause(): void { this.isPaused = true; }
  resume(): void { this.isPaused = false; }
  stop(): void { this.isRunning = false; }
  
  getStatistics() {
    return {
      currentTime: this.clock.getTime(),
      progress: this.clock.getProgress(),
      eventsProcessed: this.totalEventsProcessed,
      eventsRemaining: this.eventList.size(),
      activeEntities: this.activeEntities.size,
      completedEntities: this.metricsCollector.getCompletedEntities().length
    };
  }
}
