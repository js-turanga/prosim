/**
 * Resource Manager
 *
 * Zentrale Verwaltung aller Ressourcen im System.
 * Verantwortlich für Allokation, Freigabe und Skill-Matching.
 */
import { Resource } from './Resource';
import { ResourceRequirement } from '../types/resource.types';
export declare class ResourceManager {
    private resources;
    private resourcesByType;
    /**
     * Fügt eine Ressource hinzu
     */
    addResource(resource: Resource): void;
    /**
     * Fügt mehrere Ressourcen hinzu
     */
    addResources(resources: Resource[]): void;
    /**
     * Gibt eine Ressource anhand ID zurück
     */
    getResource(resourceId: string): Resource | null;
    /**
     * Gibt alle Ressourcen eines Typs zurück
     */
    getResourcesByType(type: string): Resource[];
    /**
     * Findet eine verfügbare Ressource für eine Anforderung
     */
    findAvailableResource(requirement: ResourceRequirement, timestamp: number): Resource | null;
    /**
     * Allokiert Ressourcen für eine Entity
     *
     * @returns Array der allozierten Ressourcen oder null wenn nicht alle verfügbar
     */
    allocateResources(requirements: ResourceRequirement[], entityId: string, stageId: string, timestamp: number, duration: number): Resource[] | null;
    /**
     * Gibt Ressourcen für eine Entity frei
     */
    releaseResources(resources: Resource[], entityId: string, timestamp: number): void;
    /**
     * Gibt alle Ressourcen für eine Entity frei (nach Entity-ID)
     */
    releaseAllForEntity(entityId: string, timestamp: number): void;
    /**
     * Gibt alle Ressourcen für eine Stage frei
     */
    releaseAllForStage(stageId: string, timestamp: number): void;
    /**
     * Prüft ob alle Anforderungen erfüllbar sind
     */
    canAllocate(requirements: ResourceRequirement[], timestamp: number): boolean;
    /**
     * Gibt die Gesamtauslastung aller Ressourcen zurück
     */
    getOverallUtilization(): number;
    /**
     * Findet die am meisten ausgelastete Ressource
     */
    findMostUtilizedResource(): Resource | null;
    /**
     * Findet Ressourcen-Bottlenecks (Utilization > 90%)
     */
    findBottlenecks(): Resource[];
    /**
     * Gibt Statistiken über alle Ressourcen zurück
     */
    getStatistics(): ResourceManagerStatistics;
    /**
     * Finalisiert Metriken für alle Ressourcen
     */
    finalizeMetrics(currentTime: number, simulationDuration: number): void;
    /**
     * Gibt alle Ressourcen zurück
     */
    getAllResources(): Resource[];
    /**
     * Gibt die Anzahl Ressourcen zurück
     */
    getResourceCount(): number;
    /**
     * Prüft ob eine Ressource existiert
     */
    hasResource(resourceId: string): boolean;
    /**
     * Entfernt eine Ressource
     */
    removeResource(resourceId: string): boolean;
    /**
     * Leert alle Ressourcen
     */
    clear(): void;
}
/**
 * Resource Manager Statistiken
 */
export interface ResourceManagerStatistics {
    totalResources: number;
    resourcesByType: Map<string, {
        count: number;
        totalCapacity: number;
        averageUtilization: number;
        totalAllocations: number;
        totalCost: number;
    }>;
    overallUtilization: number;
    bottlenecks: string[];
    totalAllocations: number;
    totalCost: number;
}
//# sourceMappingURL=ResourceManager.d.ts.map