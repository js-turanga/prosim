/**
 * Results Exporter
 *
 * Exportiert Simulationsergebnisse in verschiedene Formate.
 */
import { SimulationResults } from '../types/all-types';
export declare class ResultsExporter {
    /**
     * Exportiert Ergebnisse als JSON
     */
    toJSON(results: SimulationResults, pretty?: boolean): string;
    /**
     * Exportiert Ergebnisse als CSV (Summary)
     */
    toCSVSummary(results: SimulationResults): string;
    /**
     * Exportiert Entity-Details als CSV
     */
    toCSVEntities(results: SimulationResults): string;
    /**
     * Exportiert Stage-Metriken als CSV
     */
    toCSVStages(results: SimulationResults): string;
    /**
     * Exportiert Resource-Metriken als CSV
     */
    toCSVResources(results: SimulationResults): string;
    /**
     * Exportiert Time-Series-Daten als CSV
     */
    toCSVTimeSeries(results: SimulationResults): string;
    /**
     * Exportiert als HTML-Report
     */
    toHTML(results: SimulationResults): string;
    /**
     * Konvertiert Entity zu JSON
     */
    private entityToJSON;
    /**
     * Speichert Ergebnisse in Datei (Node.js)
     */
    saveToFile(results: SimulationResults, filePath: string, format: 'json' | 'csv' | 'html'): Promise<void>;
}
//# sourceMappingURL=ResultsExporter.d.ts.map