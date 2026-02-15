/**
 * Metrics Collector
 *
 * Sammelt und aggregiert Metriken während der Simulation.
 */
import { SystemMetrics, BasicMetricsSample } from '../types/all-types';
import { Stage } from '../stages/Stage';
import { ResourceManager } from '../resources/ResourceManager';
import { Entity } from '../entities/Entity';
export declare class MetricsCollector {
    private samples;
    private entities;
    private startTime;
    private endTime;
    /**
     * Startet Metriken-Sammlung
     */
    start(timestamp: number): void;
    /**
     * Sammelt einen Metriken-Sample
     */
    collect(timestamp: number, stages: Map<string, Stage>, resourceManager: ResourceManager): void;
    /**
     * Registriert eine abgeschlossene Entity
     */
    addCompletedEntity(entity: Entity): void;
    /**
     * Finalisiert Metriken am Ende der Simulation
     */
    finalize(timestamp: number, stages: Map<string, Stage>, resourceManager: ResourceManager, warmupEndTime: number): SystemMetrics;
    /**
     * Berechnet Gesamt-WIP
     */
    private calculateTotalWIP;
    /**
     * Berechnet System-Auslastung
     * Verwendet Resource-Auslastung wenn vorhanden, sonst Stage-Auslastung
     */
    private calculateSystemUtilization;
    /**
     * Sammelt Stage-Auslastungen
     */
    private collectStageUtilizations;
    /**
     * Sammelt Ressourcen-Auslastungen
     */
    private collectResourceUtilizations;
    /**
     * Sammelt Queue-Längen
     */
    private collectQueueLengths;
    /**
     * Berechnet System-Metriken
     */
    private calculateSystemMetrics;
    /**
     * Gibt alle Samples zurück
     */
    getSamples(): BasicMetricsSample[];
    /**
     * Gibt alle abgeschlossenen Entities zurück
     */
    getCompletedEntities(): Entity[];
    /**
     * Gibt Statistiken über die Sammlung zurück
     */
    getCollectionStatistics(): {
        sampleCount: number;
        completedEntityCount: number;
        duration: number;
    };
    /**
     * Exportiert Metriken als CSV
     */
    exportAsCSV(): string;
    /**
     * Reset
     */
    reset(): void;
}
//# sourceMappingURL=MetricsCollector.d.ts.map