"use strict";
/**
 * Resource Manager
 *
 * Zentrale Verwaltung aller Ressourcen im System.
 * Verantwortlich für Allokation, Freigabe und Skill-Matching.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceManager = void 0;
class ResourceManager {
    resources = new Map();
    resourcesByType = new Map();
    /**
     * Fügt eine Ressource hinzu
     */
    addResource(resource) {
        this.resources.set(resource.id, resource);
        // Nach Typ indexieren
        if (!this.resourcesByType.has(resource.type)) {
            this.resourcesByType.set(resource.type, []);
        }
        this.resourcesByType.get(resource.type).push(resource);
    }
    /**
     * Fügt mehrere Ressourcen hinzu
     */
    addResources(resources) {
        for (const resource of resources) {
            this.addResource(resource);
        }
    }
    /**
     * Gibt eine Ressource anhand ID zurück
     */
    getResource(resourceId) {
        return this.resources.get(resourceId) || null;
    }
    /**
     * Gibt alle Ressourcen eines Typs zurück
     */
    getResourcesByType(type) {
        return this.resourcesByType.get(type) || [];
    }
    /**
     * Findet eine verfügbare Ressource für eine Anforderung
     */
    findAvailableResource(requirement, timestamp) {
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
    allocateResources(requirements, entityId, stageId, timestamp, duration) {
        const allocated = [];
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
            const requirement = requirements[i];
            const resource = allocated[i];
            const success = resource.allocate(entityId, stageId, requirement.quantity, timestamp, duration);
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
    releaseResources(resources, entityId, timestamp) {
        for (const resource of resources) {
            resource.release(entityId, timestamp);
        }
    }
    /**
     * Gibt alle Ressourcen für eine Entity frei (nach Entity-ID)
     */
    releaseAllForEntity(entityId, timestamp) {
        for (const resource of this.resources.values()) {
            resource.release(entityId, timestamp);
        }
    }
    /**
     * Gibt alle Ressourcen für eine Stage frei
     */
    releaseAllForStage(stageId, timestamp) {
        for (const resource of this.resources.values()) {
            resource.releaseByStage(stageId, timestamp);
        }
    }
    /**
     * Prüft ob alle Anforderungen erfüllbar sind
     */
    canAllocate(requirements, timestamp) {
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
    getOverallUtilization() {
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
    findMostUtilizedResource() {
        let maxUtilization = 0;
        let mostUtilized = null;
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
    findBottlenecks() {
        const bottlenecks = [];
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
    getStatistics() {
        const stats = {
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
    finalizeMetrics(currentTime, simulationDuration) {
        for (const resource of this.resources.values()) {
            resource.finalizeMetrics(currentTime, simulationDuration);
        }
    }
    /**
     * Gibt alle Ressourcen zurück
     */
    getAllResources() {
        return Array.from(this.resources.values());
    }
    /**
     * Gibt die Anzahl Ressourcen zurück
     */
    getResourceCount() {
        return this.resources.size;
    }
    /**
     * Prüft ob eine Ressource existiert
     */
    hasResource(resourceId) {
        return this.resources.has(resourceId);
    }
    /**
     * Entfernt eine Ressource
     */
    removeResource(resourceId) {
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
    clear() {
        this.resources.clear();
        this.resourcesByType.clear();
    }
}
exports.ResourceManager = ResourceManager;
//# sourceMappingURL=ResourceManager.js.map