/**
 * JSON Loader
 *
 * Lädt Process Flow Models aus JSON-Dateien.
 * JSON ist maschinenlesbar und ideal für programmatischen Zugriff.
 */
import { ProcessFlowModel } from '../types/all-types';
export declare class JSONLoader {
    /**
     * Lädt ein Model aus JSON-String
     */
    loadFromString(jsonContent: string): ProcessFlowModel;
    /**
     * Lädt ein Model aus JSON-Datei (Node.js)
     */
    loadFromFile(filePath: string): Promise<ProcessFlowModel>;
    /**
     * Lädt ein Model aus URL (Browser)
     */
    loadFromURL(url: string): Promise<ProcessFlowModel>;
    /**
     * Beispiel JSON-Format
     */
    getExampleJSON(): string;
    /**
     * Validiert JSON-Struktur
     */
    validateJSON(data: any): boolean;
    /**
     * Konvertiert JSON-Daten zu ProcessFlowModel
     */
    parseJSONToModel(data: any): ProcessFlowModel;
    /**
     * Parst Processes
     */
    private parseProcesses;
    /**
     * Parst Stages
     */
    private parseStages;
    /**
     * Parst Flows
     */
    private parseFlows;
    /**
     * Parst Resources
     */
    private parseResources;
    /**
     * Validiert ein vollständiges Model
     */
    validateModel(model: ProcessFlowModel): {
        valid: boolean;
        errors: string[];
        warnings: string[];
    };
    /**
     * Konvertiert Model zu JSON-String (Export)
     */
    modelToJSON(model: ProcessFlowModel, pretty?: boolean): string;
}
//# sourceMappingURL=JSONLoader.d.ts.map