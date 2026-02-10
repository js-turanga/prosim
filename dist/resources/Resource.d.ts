/**
 * Resource - Repräsentiert eine teilbare Ressource im System
 *
 * Ressourcen können sein:
 * - Personen (Developer, Manager, etc.)
 * - Maschinen (CNC, 3D-Printer, etc.)
 * - Räume (Meeting Rooms, etc.)
 */
import { Resource as IResource, ResourceAllocation, ResourceMetrics, AvailabilitySchedule } from '../types/resource.types';
export declare class Resource implements IResource {
    id: string;
    type: string;
    name: string;
    capacity: number;
    skillSet?: string[] | undefined;
    costPerTimeUnit?: number | undefined;
    availability?: AvailabilitySchedule | undefined;
    available: number;
    allocations: ResourceAllocation[];
    metrics: ResourceMetrics;
    private totalBusyTime;
    private totalIdleTime;
    private lastStateChangeTime;
    private wasAvailable;
    constructor(id: string, type: string, name: string, capacity: number, skillSet?: string[] | undefined, costPerTimeUnit?: number | undefined, availability?: AvailabilitySchedule | undefined);
    /**
     * Prüft ob Ressource verfügbar ist
     */
    isAvailable(quantity: number, timestamp: number): boolean;
    /**
     * Allokiert Ressourcen für eine Entity
     */
    allocate(entityId: string, stageId: string, quantity: number, timestamp: number, expectedDuration: number): boolean;
    /**
     * Gibt Ressourcen frei
     */
    release(entityId: string, timestamp: number): number;
    /**
     * Gibt alle Allokationen für eine Stage frei
     */
    releaseByStage(stageId: string, timestamp: number): number;
    /**
     * Berechnet verfügbare Kapazität unter Berücksichtigung des Schedules
     */
    private getAvailableCapacity;
    /**
     * Prüft Availability Schedule
     */
    private checkSchedule;
    /**
     * Konvertiert Day zu DayOfWeek Enum
     */
    private getDayOfWeek;
    /**
     * Parsed Zeit-String (HH:MM) zu Millisekunden seit Tagesbeginn
     */
    private parseTime;
    /**
     * Aktualisiert State-Change Tracking
     */
    private updateStateChange;
    /**
     * Aktualisiert Allokations-Metriken
     */
    private updateAllocationMetrics;
    /**
     * Initialisiert Metriken
     */
    private initializeMetrics;
    /**
     * Finalisiert Metriken am Ende der Simulation
     */
    finalizeMetrics(currentTime: number, simulationDuration: number): void;
    /**
     * Prüft ob Skills vorhanden sind
     */
    hasSkills(requiredSkills: string[]): boolean;
    /**
     * Gibt String-Repräsentation zurück
     */
    toString(): string;
}
//# sourceMappingURL=Resource.d.ts.map