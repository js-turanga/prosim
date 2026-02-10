"use strict";
/**
 * Resource - Repräsentiert eine teilbare Ressource im System
 *
 * Ressourcen können sein:
 * - Personen (Developer, Manager, etc.)
 * - Maschinen (CNC, 3D-Printer, etc.)
 * - Räume (Meeting Rooms, etc.)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Resource = void 0;
const resource_types_1 = require("../types/resource.types");
class Resource {
    id;
    type;
    name;
    capacity;
    skillSet;
    costPerTimeUnit;
    availability;
    available;
    allocations = [];
    metrics;
    // Interne Tracking-Variablen
    totalBusyTime = 0;
    totalIdleTime = 0;
    lastStateChangeTime = 0;
    wasAvailable = true;
    constructor(id, type, name, capacity, skillSet, costPerTimeUnit, availability) {
        this.id = id;
        this.type = type;
        this.name = name;
        this.capacity = capacity;
        this.skillSet = skillSet;
        this.costPerTimeUnit = costPerTimeUnit;
        this.availability = availability;
        this.available = capacity;
        this.metrics = this.initializeMetrics();
    }
    /**
     * Prüft ob Ressource verfügbar ist
     */
    isAvailable(quantity, timestamp) {
        const availableCapacity = this.getAvailableCapacity(timestamp);
        return availableCapacity >= quantity;
    }
    /**
     * Allokiert Ressourcen für eine Entity
     */
    allocate(entityId, stageId, quantity, timestamp, expectedDuration) {
        if (!this.isAvailable(quantity, timestamp)) {
            return false;
        }
        // Allokation erstellen
        const allocation = {
            entityId,
            stageId,
            quantity,
            startTime: timestamp,
            expectedDuration
        };
        this.allocations.push(allocation);
        this.available -= quantity;
        // Metriken
        this.metrics.totalAllocations++;
        this.updateStateChange(timestamp, false);
        return true;
    }
    /**
     * Gibt Ressourcen frei
     */
    release(entityId, timestamp) {
        const allocation = this.allocations.find(a => a.entityId === entityId);
        if (!allocation) {
            return 0;
        }
        // Aus Liste entfernen
        const index = this.allocations.indexOf(allocation);
        this.allocations.splice(index, 1);
        // Verfügbarkeit erhöhen
        this.available += allocation.quantity;
        // Tatsächliche Dauer tracken
        allocation.actualEndTime = timestamp;
        const actualDuration = timestamp - allocation.startTime;
        // Metriken aktualisieren
        this.updateAllocationMetrics(allocation, actualDuration);
        this.updateStateChange(timestamp, this.available === this.capacity);
        return allocation.quantity;
    }
    /**
     * Gibt alle Allokationen für eine Stage frei
     */
    releaseByStage(stageId, timestamp) {
        const stageAllocations = this.allocations.filter(a => a.stageId === stageId);
        let totalReleased = 0;
        for (const allocation of stageAllocations) {
            totalReleased += this.release(allocation.entityId, timestamp);
        }
        return totalReleased;
    }
    /**
     * Berechnet verfügbare Kapazität unter Berücksichtigung des Schedules
     */
    getAvailableCapacity(timestamp) {
        if (!this.availability) {
            return this.available;
        }
        // Prüfe ob Ressource zum Zeitpunkt verfügbar ist
        if (!this.checkSchedule(timestamp)) {
            return 0;
        }
        return this.available;
    }
    /**
     * Prüft Availability Schedule
     */
    checkSchedule(timestamp) {
        if (!this.availability) {
            return true;
        }
        const date = new Date(timestamp);
        const dayOfWeek = this.getDayOfWeek(date);
        const timeOfDay = date.getHours() * 3600000 + date.getMinutes() * 60000 + date.getSeconds() * 1000;
        // Shifts prüfen
        if (this.availability.shifts && this.availability.shifts.length > 0) {
            let inShift = false;
            for (const shift of this.availability.shifts) {
                if (shift.daysOfWeek.includes(dayOfWeek)) {
                    const startTime = this.parseTime(shift.start);
                    const endTime = this.parseTime(shift.end);
                    // Handle overnight shifts
                    if (endTime < startTime) {
                        inShift = timeOfDay >= startTime || timeOfDay < endTime;
                    }
                    else {
                        inShift = timeOfDay >= startTime && timeOfDay < endTime;
                    }
                    if (inShift) {
                        break;
                    }
                }
            }
            if (!inShift) {
                return false;
            }
        }
        // Breaks prüfen
        if (this.availability.breaks) {
            for (const breakPeriod of this.availability.breaks) {
                const breakStart = this.parseTime(breakPeriod.start);
                const breakEnd = breakStart + breakPeriod.duration * 60000;
                if (timeOfDay >= breakStart && timeOfDay < breakEnd) {
                    return false;
                }
            }
        }
        // Meetings prüfen
        if (this.availability.meetings) {
            for (const meeting of this.availability.meetings) {
                if (meeting.daysOfWeek.includes(dayOfWeek)) {
                    const meetingStart = this.parseTime(meeting.start);
                    const meetingEnd = meetingStart + meeting.duration * 60000;
                    if (timeOfDay >= meetingStart && timeOfDay < meetingEnd) {
                        return false;
                    }
                }
            }
        }
        // Maintenance Windows prüfen
        if (this.availability.maintenanceWindows) {
            for (const window of this.availability.maintenanceWindows) {
                if (window.dayOfWeek === dayOfWeek) {
                    const windowStart = this.parseTime(window.start);
                    const windowEnd = windowStart + window.duration * 60000;
                    if (timeOfDay >= windowStart && timeOfDay < windowEnd) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    /**
     * Konvertiert Day zu DayOfWeek Enum
     */
    getDayOfWeek(date) {
        const days = [
            resource_types_1.DayOfWeek.Sunday,
            resource_types_1.DayOfWeek.Monday,
            resource_types_1.DayOfWeek.Tuesday,
            resource_types_1.DayOfWeek.Wednesday,
            resource_types_1.DayOfWeek.Thursday,
            resource_types_1.DayOfWeek.Friday,
            resource_types_1.DayOfWeek.Saturday
        ];
        return days[date.getDay()];
    }
    /**
     * Parsed Zeit-String (HH:MM) zu Millisekunden seit Tagesbeginn
     */
    parseTime(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 3600000 + minutes * 60000;
    }
    /**
     * Aktualisiert State-Change Tracking
     */
    updateStateChange(timestamp, isNowAvailable) {
        if (this.lastStateChangeTime > 0) {
            const duration = timestamp - this.lastStateChangeTime;
            if (this.wasAvailable) {
                this.totalIdleTime += duration;
            }
            else {
                this.totalBusyTime += duration;
            }
        }
        this.lastStateChangeTime = timestamp;
        this.wasAvailable = isNowAvailable;
    }
    /**
     * Aktualisiert Allokations-Metriken
     */
    updateAllocationMetrics(allocation, actualDuration) {
        // Durchschnittliche Allokations-Zeit
        const totalDuration = this.metrics.averageAllocationTime * (this.metrics.totalAllocations - 1) + actualDuration;
        this.metrics.averageAllocationTime = totalDuration / this.metrics.totalAllocations;
        // Kosten
        if (this.costPerTimeUnit) {
            this.metrics.totalCost += (actualDuration / 3600000) * this.costPerTimeUnit;
        }
    }
    /**
     * Initialisiert Metriken
     */
    initializeMetrics() {
        return {
            utilization: 0,
            totalAllocations: 0,
            averageAllocationTime: 0,
            idleTime: 0,
            blockingTime: 0,
            utilizationByFlow: new Map(),
            contentionCount: 0,
            totalCost: 0
        };
    }
    /**
     * Finalisiert Metriken am Ende der Simulation
     */
    finalizeMetrics(currentTime, simulationDuration) {
        // Letzte State-Change berücksichtigen
        if (this.lastStateChangeTime > 0) {
            const duration = currentTime - this.lastStateChangeTime;
            if (this.wasAvailable) {
                this.totalIdleTime += duration;
            }
            else {
                this.totalBusyTime += duration;
            }
        }
        // Utilization berechnen
        if (simulationDuration > 0) {
            this.metrics.utilization = this.totalBusyTime / simulationDuration;
        }
        this.metrics.idleTime = this.totalIdleTime;
    }
    /**
     * Prüft ob Skills vorhanden sind
     */
    hasSkills(requiredSkills) {
        if (!this.skillSet || this.skillSet.length === 0) {
            return true; // Keine Skills definiert = alle Skills
        }
        return requiredSkills.every(skill => this.skillSet.includes(skill));
    }
    /**
     * Gibt String-Repräsentation zurück
     */
    toString() {
        return `Resource[id=${this.id}, type=${this.type}, available=${this.available}/${this.capacity}]`;
    }
}
exports.Resource = Resource;
//# sourceMappingURL=Resource.js.map