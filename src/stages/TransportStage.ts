/**
 * Transport Stage - Spezialisierte Stage für Transport/Bewegung
 * 
 * Eine Transport Stage repräsentiert die Bewegung von Entities zwischen Locations.
 * Typisch für Manufacturing, Logistics, oder räumliche Simulationen.
 */

import { Stage } from './Stage';
import {
  StageType,
  ProcessingEntity
} from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { EntityEventType } from '../types/entity.types';
import { DistributionSampler } from '../distributions/DistributionSampler';

export class TransportStage extends Stage {
  private distance: number;
  private speed: number;
  private transportMode: TransportMode;
  
  constructor(
    config: TransportStageConfig,
    private transportTimeDistribution: DistributionSampler,
    private loadingTimeDistribution?: DistributionSampler,
    private unloadingTimeDistribution?: DistributionSampler
  ) {
    super(
      config.id,
      config.name,
      StageType.TRANSPORT,
      false, // isComposite
      [], // childStages
      config.inputQueue,
      config.outputQueue,
      config.requiredResources || [],
      config.capacity || 1, // Anzahl paralleler Transporte
      config.queueDiscipline,
      [], // internalFlows
      config.interruptTriggers || [],
      config.reprioritizationTriggers || [],
      config.parentStage,
      config.suspendedQueue,
      undefined, // processingTime (wird durch transport ersetzt)
      undefined, // setupTime
      config.wipLimit,
      config.batchSize,
      undefined, // failureRate
      undefined, // reworkProbability
      false, // valueAdded (Transport ist non-value-added)
      config.preemptionPolicy,
      config.reprioritizationPolicy,
      config.description
    );
    
    this.distance = config.distance || 0;
    this.speed = config.speed || 1;
    this.transportMode = config.transportMode || TransportMode.DIRECT;
  }
  
  canStartProcessing(): boolean {
    if (this.isAtCapacity()) {
      return false;
    }
    
    if (this.inputQueue.isEmpty()) {
      return false;
    }
    
    if (this.outputQueue.isFull()) {
      return false;
    }
    
    if (this.blocked) {
      return false;
    }
    
    return true;
  }
  
  startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity {
    // Loading-Zeit samplen
    const loadingTime = this.loadingTimeDistribution?.sample() || 0;
    
    // Transport-Zeit samplen oder berechnen
    const baseTransportTime = this.calculateTransportTime(entity);
    
    // Unloading-Zeit samplen
    const unloadingTime = this.unloadingTimeDistribution?.sample() || 0;
    
    // Gesamt-Zeit
    const totalTime = loadingTime + baseTransportTime + unloadingTime;
    
    // Processing Entity erstellen
    const processingEntity: ProcessingEntity = {
      entity,
      startTime: timestamp,
      expectedEndTime: timestamp + totalTime,
      elapsedTime: 0,
      remainingTime: totalTime,
      allocatedResourceIds: allocatedResources
    };
    
    // Zu Processing-Liste hinzufügen
    this.processingEntities.push(processingEntity);
    
    // Transport-Attribute setzen
    entity.setAttribute('transportStartTime', timestamp);
    entity.setAttribute('transportDistance', this.distance);
    entity.setAttribute('transportMode', this.transportMode);
    
    // Entity aktualisieren
    entity.currentStage = this.id;
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.PROCESSING_STARTED,
      stageId: this.id,
      details: {
        loadingTime,
        transportTime: baseTransportTime,
        unloadingTime,
        totalTime,
        distance: this.distance,
        mode: this.transportMode
      }
    });
    
    // State-Change tracken
    this.updateStateChange(timestamp);
    
    return processingEntity;
  }
  
  completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void {
    // Aus Processing-Liste entfernen
    const index = this.processingEntities.indexOf(processingEntity);
    if (index === -1) {
      throw new Error(`Processing entity ${processingEntity.entity.id} not found in transport stage ${this.id}`);
    }
    this.processingEntities.splice(index, 1);
    
    const entity = processingEntity.entity;
    
    // Transport abgeschlossen
    const startTime = entity.getAttribute('transportStartTime') as number;
    const actualTransportTime = timestamp - startTime;
    
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.PROCESSING_COMPLETED,
      stageId: this.id,
      details: {
        actualTransportTime,
        distance: this.distance,
        avgSpeed: this.distance / (actualTransportTime / 1000) // m/s
      }
    });
    
    // In Output Queue legen
    this.outputQueue.enqueue(entity, timestamp);
    
    // Metriken aktualisieren
    this.updateMetrics(processingEntity, timestamp);
  }
  
  /**
   * Berechnet Transport-Zeit basierend auf Distanz und Geschwindigkeit
   */
  private calculateTransportTime(entity: Entity): number {
    // Wenn Distribution vorhanden, samplen
    if (this.transportTimeDistribution) {
      return this.transportTimeDistribution.sample();
    }
    
    // Sonst basierend auf Distanz/Geschwindigkeit berechnen
    if (this.distance > 0 && this.speed > 0) {
      return (this.distance / this.speed) * 1000; // Konvertiere zu Millisekunden
    }
    
    // Fallback
    return 0;
  }
  
  /**
   * Aktualisiert Distanz (dynamisch)
   */
  setDistance(distance: number): void {
    if (distance < 0) {
      throw new Error('Distance cannot be negative');
    }
    this.distance = distance;
  }
  
  /**
   * Aktualisiert Geschwindigkeit (dynamisch)
   */
  setSpeed(speed: number): void {
    if (speed <= 0) {
      throw new Error('Speed must be positive');
    }
    this.speed = speed;
  }
  
  /**
   * Berechnet geschätzte Ankunftszeit für Entity
   */
  estimateArrivalTime(entity: Entity, currentTime: number): number {
    const transportTime = this.calculateTransportTime(entity);
    const loadingTime = this.loadingTimeDistribution?.sample() || 0;
    const unloadingTime = this.unloadingTimeDistribution?.sample() || 0;
    
    return currentTime + loadingTime + transportTime + unloadingTime;
  }
  
  /**
   * Gibt Transport-Statistiken zurück
   */
  getTransportStatistics(): TransportStatistics {
    return {
      totalTransports: this.metrics.entitiesProcessed,
      totalDistance: this.metrics.entitiesProcessed * this.distance,
      avgTransportTime: this.metrics.averageProcessingTime,
      avgSpeed: this.distance / (this.metrics.averageProcessingTime / 1000),
      currentlyInTransit: this.processingEntities.length,
      mode: this.transportMode
    };
  }
  
  /**
   * Gibt Statistiken zurück
   */
  getStatistics(): any {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      distance: this.distance,
      speed: this.speed,
      mode: this.transportMode,
      currentWIP: this.getCurrentWIP(),
      inTransit: this.processingEntities.length,
      entitiesTransported: this.metrics.entitiesProcessed,
      avgTransportTime: this.metrics.averageProcessingTime,
      blocked: this.blocked
    };
  }
}

/**
 * Transport Mode
 */
export enum TransportMode {
  DIRECT = 'DIRECT',           // Direkte Punkt-zu-Punkt Bewegung
  CONVEYOR = 'CONVEYOR',       // Förderbänder
  FORKLIFT = 'FORKLIFT',       // Gabelstapler
  AGV = 'AGV',                 // Automated Guided Vehicle
  DRONE = 'DRONE',             // Drohne
  TRUCK = 'TRUCK',             // LKW
  TRAIN = 'TRAIN',             // Zug
  SHIP = 'SHIP',               // Schiff
  AIRPLANE = 'AIRPLANE',       // Flugzeug
  PIPELINE = 'PIPELINE',       // Pipeline
  MANUAL = 'MANUAL'            // Manueller Transport
}

/**
 * Transport Stage Configuration
 */
export interface TransportStageConfig {
  id: string;
  name: string;
  inputQueue: any;
  outputQueue: any;
  requiredResources?: any[];
  capacity?: number;
  queueDiscipline: any;
  interruptTriggers?: any[];
  reprioritizationTriggers?: any[];
  parentStage?: string;
  suspendedQueue?: any;
  wipLimit?: number;
  batchSize?: number;
  preemptionPolicy?: any;
  reprioritizationPolicy?: any;
  description?: string;
  
  // Transport-spezifisch
  distance?: number;          // Distanz in Metern
  speed?: number;             // Geschwindigkeit in m/s
  transportMode?: TransportMode;
}

/**
 * Transport-Statistiken
 */
export interface TransportStatistics {
  totalTransports: number;
  totalDistance: number;
  avgTransportTime: number;
  avgSpeed: number;
  currentlyInTransit: number;
  mode: TransportMode;
}
