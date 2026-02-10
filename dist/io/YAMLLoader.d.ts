/**
 * YAML Loader
 *
 * Lädt Process Flow Models aus YAML-Dateien.
 *
 * YAML ist menschenlesbar und gut für Konfiguration geeignet.
 */
import { ProcessFlowModel } from '../types/all-types';
export declare class YAMLLoader {
    /**
     * Lädt ein Model aus YAML-String
     */
    loadFromString(yamlContent: string): Promise<ProcessFlowModel>;
    /**
     * Lädt ein Model aus YAML-Datei
     */
    loadFromFile(filePath: string): Promise<ProcessFlowModel>;
    /**
     * Beispiel YAML-Format
     */
    getExampleYAML(): string;
    /**
     * Validiert YAML-Struktur
     */
    validateYAML(data: any): boolean;
    /**
     * Konvertiert YAML-Daten zu ProcessFlowModel
     */
    parseYAMLToModel(data: any): ProcessFlowModel;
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
}
//# sourceMappingURL=YAMLLoader.d.ts.map