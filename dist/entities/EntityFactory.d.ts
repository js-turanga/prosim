/**
 * Entity Factory
 *
 * Erstellt Entities basierend auf Konfiguration und Verteilungen.
 */
import { Entity } from './Entity';
import { EntityCreationConfig } from '../types/entity.types';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class EntityFactory {
    private readonly config;
    private readonly rng;
    private idCounter;
    private readonly idPrefix;
    constructor(config: EntityCreationConfig, rng: RandomNumberGenerator);
    /**
     * Erstellt eine neue Entity
     * @param arrivalTime Ankunftszeit in der Simulation (Sekunden)
     * @param sourceStage Stage die Entity erstellt (optional)
     * @returns Neue Entity-Instanz
     */
    create(arrivalTime: number, sourceStage?: string): Entity;
    /**
     * Erstellt mehrere Entities
     * @param count Anzahl zu erstellender Entities
     * @param baseArrivalTime Basis-Ankunftszeit
     * @param arrivalInterval Intervall zwischen Ankünften
     * @returns Array von Entities
     */
    createMultiple(count: number, baseArrivalTime: number, arrivalInterval: number): Entity[];
    /**
     * Generiert eine eindeutige ID
     */
    private generateId;
    /**
     * Generiert Priorität
     */
    private generatePriority;
    /**
     * Generiert Attribute basierend auf Verteilungen
     */
    private generateAttributes;
    /**
     * Sampelt einen Wert aus einer Attribut-Verteilung
     */
    private sampleAttributeDistribution;
    /**
     * Evaluiert eine Bedingung (vereinfachte Version)
     */
    private evaluateCondition;
    /**
     * Setzt den ID-Counter zurück (für Tests)
     */
    resetIdCounter(): void;
    /**
     * Gibt die Anzahl erstellter Entities zurück
     */
    getCreatedCount(): number;
}
//# sourceMappingURL=EntityFactory.d.ts.map