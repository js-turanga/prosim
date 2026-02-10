/**
 * Source Tracking Metrics
 *
 * Sammelt Metriken differenziert nach Source-Stage.
 * Ermöglicht Analyse von Merge-Szenarien (Stage A + B → Stage C).
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 */
import { Entity } from '../entities/Entity';
import { Queue } from '../queues/Queue';
/**
 * Metriken für eine spezifische Source
 */
export interface SourceMetrics {
    sourceStage: string;
    currentQueueLength: number;
    totalEnqueued: number;
    totalDequeued: number;
    averageWaitTime: number;
    minWaitTime: number;
    maxWaitTime: number;
    totalWaitTime: number;
    throughput: number;
    lastEnqueueTime?: number;
    lastDequeueTime?: number;
    starvationTime: number;
    fairnessRatio: number;
}
/**
 * Aggregierte Metriken über alle Sources
 */
export interface AggregatedSourceMetrics {
    sources: Map<string, SourceMetrics>;
    totalSources: number;
    fairnessIndex: number;
    dominantSource?: string;
    starvedSources: string[];
    totalThroughput: number;
    averageFairness: number;
}
/**
 * Source Tracking Metrics Collector
 */
export declare class SourceTrackingMetrics {
    private sourceData;
    private startTime;
    /**
     * Startet Tracking
     */
    start(timestamp: number): void;
    /**
     * Registriert Enqueue-Event
     */
    recordEnqueue(entity: Entity, timestamp: number): void;
    /**
     * Registriert Dequeue-Event
     */
    recordDequeue(entity: Entity, timestamp: number): void;
    /**
     * Sammelt aktuelle Metriken für Queue
     */
    collect(queue: Queue, currentTime: number): AggregatedSourceMetrics;
    /**
     * Berechnet Metriken für eine Source
     */
    private calculateSourceMetrics;
    /**
     * Berechnet aggregierte Metriken
     */
    private calculateAggregatedMetrics;
    /**
     * Gruppiert Entities nach Source
     */
    private groupEntitiesBySource;
    /**
     * Holt oder erstellt Source Data
     */
    private getOrCreateSourceData;
    /**
     * Reset aller Metriken
     */
    reset(): void;
    /**
     * Gibt detaillierte Source-Analyse zurück
     */
    getSourceAnalysis(currentTime: number): SourceAnalysis;
    /**
     * Generiert Empfehlungen
     */
    private generateRecommendations;
}
/**
 * Source Analysis
 */
export interface SourceAnalysis {
    timestamp: number;
    sources: Array<{
        source: string;
        metrics: SourceMetrics;
    }>;
    problems: SourceProblem[];
    recommendations: string[];
}
/**
 * Source Problem
 */
export interface SourceProblem {
    source: string;
    type: 'STARVATION' | 'UNFAIRNESS' | 'BOTTLENECK';
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    description: string;
}
//# sourceMappingURL=SourceTrackingMetrics.d.ts.map