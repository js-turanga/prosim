"use strict";
/**
 * Entity Factory
 *
 * Erstellt Entities basierend auf Konfiguration und Verteilungen.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntityFactory = void 0;
const Entity_1 = require("./Entity");
const distribution_types_1 = require("../types/distribution.types");
class EntityFactory {
    config;
    rng;
    idCounter = 0;
    idPrefix;
    constructor(config, rng) {
        this.config = config;
        this.rng = rng;
        this.idPrefix = config.type.toLowerCase().replace(/\s+/g, '-');
    }
    /**
     * Erstellt eine neue Entity
     * @param arrivalTime Ankunftszeit in der Simulation (Sekunden)
     * @param sourceStage Stage die Entity erstellt (optional)
     * @returns Neue Entity-Instanz
     */
    create(arrivalTime, sourceStage) {
        const id = this.generateId();
        const priority = this.generatePriority();
        const entity = new Entity_1.Entity(id, this.config.type, priority, arrivalTime, undefined, // currentStage
        undefined, // dueDate
        sourceStage // sourceStage für Tracking
        );
        // Attribute generieren
        if (this.config.attributeDistributions) {
            this.generateAttributes(entity);
        }
        return entity;
    }
    /**
     * Erstellt mehrere Entities
     * @param count Anzahl zu erstellender Entities
     * @param baseArrivalTime Basis-Ankunftszeit
     * @param arrivalInterval Intervall zwischen Ankünften
     * @returns Array von Entities
     */
    createMultiple(count, baseArrivalTime, arrivalInterval) {
        const entities = [];
        for (let i = 0; i < count; i++) {
            const arrivalTime = baseArrivalTime + i * arrivalInterval;
            entities.push(this.create(arrivalTime));
        }
        return entities;
    }
    /**
     * Generiert eine eindeutige ID
     */
    generateId() {
        if (this.config.idGenerator) {
            return this.config.idGenerator();
        }
        return `${this.idPrefix}-${++this.idCounter}`;
    }
    /**
     * Generiert Priorität
     */
    generatePriority() {
        if (this.config.basePriority !== undefined) {
            return this.config.basePriority;
        }
        // Default: Zufällige Priorität zwischen 0-100
        return Math.floor(this.rng.random() * 101);
    }
    /**
     * Generiert Attribute basierend auf Verteilungen
     */
    generateAttributes(entity) {
        if (!this.config.attributeDistributions) {
            return;
        }
        for (const [key, distribution] of this.config.attributeDistributions) {
            const value = this.sampleAttributeDistribution(distribution, entity);
            entity.setAttribute(key, value);
        }
    }
    /**
     * Sampelt einen Wert aus einer Attribut-Verteilung
     */
    sampleAttributeDistribution(distribution, entity) {
        switch (distribution.distributionType) {
            case distribution_types_1.DistributionType.DISCRETE: {
                const params = distribution.parameters;
                const values = params.values;
                const probabilities = params.probabilities;
                const u = this.rng.random();
                let cumulative = 0;
                for (let i = 0; i < probabilities.length; i++) {
                    cumulative += probabilities[i];
                    if (u <= cumulative) {
                        return values[i];
                    }
                }
                return values[values.length - 1];
            }
            case distribution_types_1.DistributionType.UNIFORM: {
                const params = distribution.parameters;
                return this.rng.randomRange(params.min, params.max);
            }
            case distribution_types_1.DistributionType.CONDITIONAL: {
                const params = distribution.parameters;
                for (const condition of params.conditions) {
                    if (condition.isElse || this.evaluateCondition(condition.condition, entity)) {
                        return condition.value;
                    }
                }
                return null;
            }
            default:
                throw new Error(`Unsupported attribute distribution type: ${distribution.distributionType}`);
        }
    }
    /**
     * Evaluiert eine Bedingung (vereinfachte Version)
     */
    evaluateCondition(condition, entity) {
        // Vereinfachte Expression-Evaluation
        // In Produktion würde hier ein richtiger Expression-Parser verwendet
        // Beispiel: "severity == 'P1'"
        const match = condition.match(/(\w+)\s*(==|!=|<|>|<=|>=)\s*['"]?([^'"]+)['"]?/);
        if (!match) {
            console.warn(`Cannot parse condition: ${condition}`);
            return false;
        }
        const [, attribute, operator, value] = match;
        const entityValue = entity.getAttribute(attribute);
        switch (operator) {
            case '==':
                return entityValue === value;
            case '!=':
                return entityValue !== value;
            case '<':
                return Number(entityValue) < Number(value);
            case '>':
                return Number(entityValue) > Number(value);
            case '<=':
                return Number(entityValue) <= Number(value);
            case '>=':
                return Number(entityValue) >= Number(value);
            default:
                return false;
        }
    }
    /**
     * Setzt den ID-Counter zurück (für Tests)
     */
    resetIdCounter() {
        this.idCounter = 0;
    }
    /**
     * Gibt die Anzahl erstellter Entities zurück
     */
    getCreatedCount() {
        return this.idCounter;
    }
}
exports.EntityFactory = EntityFactory;
//# sourceMappingURL=EntityFactory.js.map