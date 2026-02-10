/**
 * Resource Manager
 * 
 * Zentrale Verwaltung aller Ressourcen im System.
 * Verantwortlich für Allokation, Freigabe und Skill-Matching.
 */

import { Resource } from './Resource';
import { ResourceRequirement } from '../types/resource.types';

export class ResourceManager {
  private resources: Map<string, Resource> = new Map();
  private resourcesByType: Map<string, Resource[]> = new Map();
  
  /**
   * Fügt eine Ressource hinzu
   */
  addResource(resource: Resource): void {
    this.resources.set(resource.id, resource);
    
    // Nach Typ indexieren
    if (!this.resourcesByType.has(resource.type)) {
      this.resourcesByType.set(resource.type, []);
    }
    this.resourcesByType.get(resource.type)!.push(resource);
  }
  
  /**
   * Fügt mehrere Ressourcen hinzu
   */
  addResources(resources: Resource[]): void {
    for (const resource of resources) {
      this.addResource(resource);
    }
  }
  
  /**
   * Gibt eine Ressource anhand ID zurück
   */
  getResource(resourceId: string): Resource | null {
    return this.resources.get(resourceId) || null;
  }
  
  /**
   * Gibt alle Ressourcen eines Typs zurück
   */
  getResourcesByType(type: string): Resource[] {
    return this.resourcesByType.get(type) || [];
  }
  
  /**
   * Findet eine verfügbare Ressource für eine Anforderung
   */
  findAvailableResource(
    requirement: ResourceRequirement,
    timestamp: number
  ): Resource | null {
    // Spezifische Ressource angefordert?
    if (requirement.resourceId) {
      const resource = this.resources.get(requirement.resourceId);
      if (resource && resource.isAvailable(requirement.quantity, timestamp)) {
        // Skill-Check
        if (requirement.requiredSkills && !resource.hasSkills(requirement.requiredSkills)) {
          return null;
        }
        return resource;
      }
      return null;
    }
    
    // Nach Typ suchen
    if (requirement.resourceType) {
      const candidates = this.getResourcesByType(requirement.resourceType);
      
      for (const resource of candidates) {
        // Verfügbarkeit prüfen
        if (!resource.isAvailable(requirement.quantity, timestamp)) {
          continue;
        }
        
        // Skills prüfen
        if (requirement.requiredSkills && !resource.hasSkills(requirement.requiredSkills)) {
          continue;
        }
        
        return resource;
      }
    }
    
    return null;
  }
  
  /**
   * Allokiert Ressourcen für eine Entity
   * 
   * @returns Array der allozierten Ressourcen oder null wenn nicht alle verfügbar
   */
  allocateResources(
    requirements: ResourceRequirement[],
    entityId: string,
    stageId: string,
    timestamp: number,
    duration: number
  ): Resource[] | null {
    const allocated: Resource[] = [];
    
    // Prüfe ob alle Ressourcen verfügbar sind
    for (const requirement of requirements) {
      // Optional?
      if (requirement.optional) {
        const resource = this.findAvailableResource(requirement, timestamp);
        if (resource) {
          allocated.push(resource);
        }
        continue;
      }
      
      // Erforderliche Ressource
      const resource = this.findAvailableResource(requirement, timestamp);
      if (!resource) {
        // Rollback: Alle bisherigen Allokationen freigeben
        this.releaseResources(allocated, entityId, timestamp);
        return null;
      }
      
      allocated.push(resource);
    }
    
    // Alle verfügbar - Allokieren
    for (let i = 0; i < requirements.length; i++) {
      const requirement = requirements[i]!;
      const resource = allocated[i]!;
      
      const success = resource.allocate(
        entityId,
        stageId,
        requirement.quantity,
        timestamp,
        duration
      );
      
      if (!success) {
        // Sollte nicht passieren, aber sicherheitshalber
        this.releaseResources(allocated.slice(0, i), entityId, timestamp);
        return null;
      }
    }
    
    return allocated;
  }
  
  /**
   * Gibt Ressourcen für eine Entity frei
   */
  releaseResources(resources: Resource[], entityId: string, timestamp: number): void {
    for (const resource of resources) {
      resource.release(entityId, timestamp);
    }
  }
  
  /**
   * Gibt alle Ressourcen für eine Entity frei (nach Entity-ID)
   */
  releaseAllForEntity(entityId: string, timestamp: number): void {
    for (const resource of this.resources.values()) {
      resource.release(entityId, timestamp);
    }
  }
  
  /**
   * Gibt alle Ressourcen für eine Stage frei
   */
  releaseAllForStage(stageId: string, timestamp: number): void {
    for (const resource of this.resources.values()) {
      resource.releaseByStage(stageId, timestamp);
    }
  }
  
  /**
   * Prüft ob alle Anforderungen erfüllbar sind
   */
  canAllocate(requirements: ResourceRequirement[], timestamp: number): boolean {
    for (const requirement of requirements) {
      if (requirement.optional) {
        continue;
      }
      
      const resource = this.findAvailableResource(requirement, timestamp);
      if (!resource) {
        return false;
      }
    }
    
    return true;
  }
  
  /**
   * Gibt die Gesamtauslastung aller Ressourcen zurück
   */
  getOverallUtilization(): number {
    if (this.resources.size === 0) {
      return 0;
    }
    
    let totalUtilization = 0;
    for (const resource of this.resources.values()) {
      totalUtilization += resource.metrics.utilization;
    }
    
    return totalUtilization / this.resources.size;
  }
  
  /**
   * Findet die am meisten ausgelastete Ressource
   */
  findMostUtilizedResource(): Resource | null {
    let maxUtilization = 0;
    let mostUtilized: Resource | null = null;
    
    for (const resource of this.resources.values()) {
      if (resource.metrics.utilization > maxUtilization) {
        maxUtilization = resource.metrics.utilization;
        mostUtilized = resource;
      }
    }
    
    return mostUtilized;
  }
  
  /**
   * Findet Ressourcen-Bottlenecks (Utilization > 90%)
   */
  findBottlenecks(): Resource[] {
    const bottlenecks: Resource[] = [];
    
    for (const resource of this.resources.values()) {
      if (resource.metrics.utilization > 0.9) {
        bottlenecks.push(resource);
      }
    }
    
    return bottlenecks;
  }
  
  /**
   * Gibt Statistiken über alle Ressourcen zurück
   */
  getStatistics(): ResourceManagerStatistics {
    const stats: ResourceManagerStatistics = {
      totalResources: this.resources.size,
      resourcesByType: new Map(),
      overallUtilization: this.getOverallUtilization(),
      bottlenecks: this.findBottlenecks().map(r => r.id),
      totalAllocations: 0,
      totalCost: 0
    };
    
    // Nach Typ aggregieren
    for (const [type, resources] of this.resourcesByType) {
      const typeStats = {
        count: resources.length,
        totalCapacity: resources.reduce((sum, r) => sum + r.capacity, 0),
        averageUtilization: resources.reduce((sum, r) => sum + r.metrics.utilization, 0) / resources.length,
        totalAllocations: resources.reduce((sum, r) => sum + r.metrics.totalAllocations, 0),
        totalCost: resources.reduce((sum, r) => sum + r.metrics.totalCost, 0)
      };
      
      stats.resourcesByType.set(type, typeStats);
      stats.totalAllocations += typeStats.totalAllocations;
      stats.totalCost += typeStats.totalCost;
    }
    
    return stats;
  }
  
  /**
   * Finalisiert Metriken für alle Ressourcen
   */
  finalizeMetrics(currentTime: number, simulationDuration: number): void {
    for (const resource of this.resources.values()) {
      resource.finalizeMetrics(currentTime, simulationDuration);
    }
  }
  
  /**
   * Gibt alle Ressourcen zurück
   */
  getAllResources(): Resource[] {
    return Array.from(this.resources.values());
  }
  
  /**
   * Gibt die Anzahl Ressourcen zurück
   */
  getResourceCount(): number {
    return this.resources.size;
  }
  
  /**
   * Prüft ob eine Ressource existiert
   */
  hasResource(resourceId: string): boolean {
    return this.resources.has(resourceId);
  }
  
  /**
   * Entfernt eine Ressource
   */
  removeResource(resourceId: string): boolean {
    const resource = this.resources.get(resourceId);
    if (!resource) {
      return false;
    }
    
    // Aus Type-Map entfernen
    const typeResources = this.resourcesByType.get(resource.type);
    if (typeResources) {
      const index = typeResources.indexOf(resource);
      if (index !== -1) {
        typeResources.splice(index, 1);
      }
    }
    
    // Aus Hauptmap entfernen
    return this.resources.delete(resourceId);
  }
  
  /**
   * Leert alle Ressourcen
   */
  clear(): void {
    this.resources.clear();
    this.resourcesByType.clear();
  }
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
