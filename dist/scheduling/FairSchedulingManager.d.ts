/**
 * Fair Scheduling Manager
 *
 * Implementiert Fair Scheduling mit AGING für Priority Queues.
 * Verhindert Starvation durch zeitbasierte Prioritätserhöhung.
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */
import { Entity } from '../entities/Entity';
import { Queue } from '../queues/Queue';
/**
 * Fair Scheduling Policy
 */
export interface FairSchedulingPolicy {
    enabled: boolean;
    agingEnabled: boolean;
    agingInterval: number;
    agingIncrement: number;
    maxPriority: number;
    starvationThreshold: number;
    starvationBoost: number;
    sourceFairnessEnabled: boolean;
    targetFairnessRatio: number;
    dominationThreshold: number;
    dominationPenalty: number;
}
/**
 * Aging Statistics
 */
export interface AgingStatistics {
    totalAgingOperations: number;
    entitiesAged: number;
    averagePriorityIncrease: number;
    preventedStarvations: number;
    lastAgingTime: number;
}
/**
 * Fair Scheduling Manager
 */
export declare class FairSchedulingManager {
    private policy;
    private lastAgingTime;
    private statistics;
    private sourceThroughput;
    private lastThroughputUpdate;
    constructor(policy: FairSchedulingPolicy);
    /**
     * Prüft ob Aging durchgeführt werden soll
     */
    shouldAge(currentTime: number): boolean;
    /**
     * Führt Aging für Queue durch
     */
    performAging(queue: Queue, currentTime: number): number;
    /**
     * Berechnet Prioritätserhöhung für Entity
     */
    private calculatePriorityIncrease;
    /**
     * Berechnet Wartezeit einer Entity
     */
    private calculateWaitTime;
    /**
     * Berechnet Source Fairness Adjustment
     */
    private calculateSourceFairnessAdjustment;
    /**
     * Aktualisiert Source Throughput
     */
    private updateSourceThroughput;
    /**
     * Registriert Dequeue für Source Tracking
     */
    recordDequeue(entity: Entity, currentTime: number): void;
    /**
     * Führt Anti-Domination durch
     */
    performAntiDomination(queue: Queue, currentTime: number): number;
    /**
     * Gruppiert Entities nach Source
     */
    private groupEntitiesBySource;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): AgingStatistics;
    /**
     * Reset Statistiken
     */
    resetStatistics(): void;
    /**
     * Gibt Fairness-Report zurück
     */
    getFairnessReport(currentTime: number): FairnessReport;
    /**
     * Bestimmt Fairness Status
     */
    private getFairnessStatus;
    /**
     * Identifiziert Fairness-Probleme
     */
    private identifyFairnessIssues;
}
/**
 * Fairness Report
 */
export interface FairnessReport {
    timestamp: number;
    sources: SourceFairnessScore[];
    overallFairness: number;
    agingStatistics: AgingStatistics;
    issues: string[];
}
/**
 * Source Fairness Score
 */
export interface SourceFairnessScore {
    source: string;
    throughput: number;
    share: number;
    expectedShare: number;
    fairnessRatio: number;
    status: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}
/**
 * Default Fair Scheduling Policy
 */
export declare const DEFAULT_FAIR_SCHEDULING_POLICY: FairSchedulingPolicy;
//# sourceMappingURL=FairSchedulingManager.d.ts.map