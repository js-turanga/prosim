/**
 * Transport Stage - Spezialisierte Stage für Transport/Bewegung
 *
 * Eine Transport Stage repräsentiert die Bewegung von Entities zwischen Locations.
 * Typisch für Manufacturing, Logistics, oder räumliche Simulationen.
 */
import { Stage } from './Stage';
import { ProcessingEntity } from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { DistributionSampler } from '../distributions/DistributionSampler';
export declare class TransportStage extends Stage {
    private transportTimeDistribution;
    private loadingTimeDistribution?;
    private unloadingTimeDistribution?;
    private distance;
    private speed;
    private transportMode;
    constructor(config: TransportStageConfig, transportTimeDistribution: DistributionSampler, loadingTimeDistribution?: DistributionSampler | undefined, unloadingTimeDistribution?: DistributionSampler | undefined);
    canStartProcessing(): boolean;
    startProcessing(entity: Entity, timestamp: number, allocatedResources: string[]): ProcessingEntity;
    completeProcessing(processingEntity: ProcessingEntity, timestamp: number): void;
    /**
     * Berechnet Transport-Zeit basierend auf Distanz und Geschwindigkeit
     */
    private calculateTransportTime;
    /**
     * Aktualisiert Distanz (dynamisch)
     */
    setDistance(distance: number): void;
    /**
     * Aktualisiert Geschwindigkeit (dynamisch)
     */
    setSpeed(speed: number): void;
    /**
     * Berechnet geschätzte Ankunftszeit für Entity
     */
    estimateArrivalTime(entity: Entity, currentTime: number): number;
    /**
     * Gibt Transport-Statistiken zurück
     */
    getTransportStatistics(): TransportStatistics;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): any;
}
/**
 * Transport Mode
 */
export declare enum TransportMode {
    DIRECT = "DIRECT",// Direkte Punkt-zu-Punkt Bewegung
    CONVEYOR = "CONVEYOR",// Förderbänder
    FORKLIFT = "FORKLIFT",// Gabelstapler
    AGV = "AGV",// Automated Guided Vehicle
    DRONE = "DRONE",// Drohne
    TRUCK = "TRUCK",// LKW
    TRAIN = "TRAIN",// Zug
    SHIP = "SHIP",// Schiff
    AIRPLANE = "AIRPLANE",// Flugzeug
    PIPELINE = "PIPELINE",// Pipeline
    MANUAL = "MANUAL"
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
    distance?: number;
    speed?: number;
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
//# sourceMappingURL=TransportStage.d.ts.map