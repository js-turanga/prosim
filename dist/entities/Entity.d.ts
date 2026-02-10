/**
 * Entity v2.0 - Zentrale Arbeitseinheit im System
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */
import { Entity as IEntity, EntityHistoryEvent, PriorityChange, PriorityChangeReason, EntityProcessingState, EntityStatistics } from '../types/entity.types';
export declare class Entity implements IEntity {
    id: string;
    type: string;
    priority: number;
    arrivalTime: number;
    currentStage?: string | undefined;
    dueDate?: number | undefined;
    history: EntityHistoryEvent[];
    attributes: Map<string, any>;
    priorityHistory: PriorityChange[];
    interruptCount: number;
    totalInterruptTime: number;
    totalContextSwitchTime: number;
    lastInterruptTime?: number;
    lastPriorityChangeTime?: number;
    isPreempted: boolean;
    savedState?: EntityProcessingState;
    sourceStage?: string;
    sourceTimestamp?: number;
    constructor(id: string, type: string, priority: number, arrivalTime: number, // Sekunden
    currentStage?: string | undefined, dueDate?: number | undefined, // Sekunden
    sourceStage?: string);
    /**
     * Fügt Event zur Historie hinzu
     */
    addHistoryEvent(event: EntityHistoryEvent): void;
    /**
     * Aktualisiert Priorität
     */
    updatePriority(newPriority: number, reason: PriorityChangeReason, timestamp: number, details?: string): void;
    /**
     * Markiert Entity als preempted
     */
    preempt(state: EntityProcessingState, timestamp: number): void;
    /**
     * Setzt Entity fort nach Preemption
     */
    resume(timestamp: number, contextSwitchTime: number): void;
    /**
     * Setzt Attribut
     */
    setAttribute(key: string, value: any): void;
    /**
     * Gibt Attribut zurück
     */
    getAttribute(key: string): any;
    /**
     * Prüft ob Attribut existiert
     */
    hasAttribute(key: string): boolean;
    /**
     * Entfernt Attribut
     */
    deleteAttribute(key: string): boolean;
    /**
     * Gibt letzten Interrupt-Zeitpunkt zurück
     */
    getLastInterruptTime(): number | undefined;
    /**
     * Berechnet Lead Time (Sekunden)
     */
    calculateLeadTime(currentTime: number): number;
    /**
     * Berechnet Cycle Time (ohne Wartezeit, nur Processing) (Sekunden)
     */
    calculateCycleTime(): number;
    /**
     * Berechnet Wait Time (Sekunden)
     */
    calculateWaitTime(): number;
    /**
     * Gibt Zeit bis Due Date zurück (Sekunden, kann negativ sein)
     */
    getTimeUntilDue(currentTime: number): number | null;
    /**
     * Prüft ob überfällig
     */
    isOverdue(currentTime: number): boolean;
    /**
     * Berechnet Statistiken
     */
    getStatistics(currentTime: number): EntityStatistics;
    /**
     * Clone Entity (shallow copy)
     */
    clone(): Entity;
    /**
     * String Representation
     */
    toString(): string;
}
//# sourceMappingURL=Entity.d.ts.map