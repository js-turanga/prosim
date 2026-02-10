/**
 * Entity Factory
 * 
 * Erstellt Entities basierend auf Konfiguration und Verteilungen.
 */

import { Entity } from './Entity';
import { EntityCreationConfig } from '../types/entity.types';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
import { AttributeDistribution, DistributionType } from '../types/distribution.types';

export class EntityFactory {
  private idCounter = 0;
  private readonly idPrefix: string;
  
  constructor(
    private readonly config: EntityCreationConfig,
    private readonly rng: RandomNumberGenerator
  ) {
    this.idPrefix = config.type.toLowerCase().replace(/\s+/g, '-');
  }
  
  /**
   * Erstellt eine neue Entity
   * @param arrivalTime Ankunftszeit in der Simulation (Sekunden)
   * @param sourceStage Stage die Entity erstellt (optional)
   * @returns Neue Entity-Instanz
   */
  create(arrivalTime: number, sourceStage?: string): Entity {
    const id = this.generateId();
    const priority = this.generatePriority();
    
    const entity = new Entity(
      id,
      this.config.type,
      priority,
      arrivalTime,
      undefined,  // currentStage
      undefined,  // dueDate
      sourceStage  // sourceStage für Tracking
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
  createMultiple(count: number, baseArrivalTime: number, arrivalInterval: number): Entity[] {
    const entities: Entity[] = [];
    
    for (let i = 0; i < count; i++) {
      const arrivalTime = baseArrivalTime + i * arrivalInterval;
      entities.push(this.create(arrivalTime));
    }
    
    return entities;
  }
  
  /**
   * Generiert eine eindeutige ID
   */
  private generateId(): string {
    if (this.config.idGenerator) {
      return this.config.idGenerator();
    }
    
    return `${this.idPrefix}-${++this.idCounter}`;
  }
  
  /**
   * Generiert Priorität
   */
  private generatePriority(): number {
    if (this.config.basePriority !== undefined) {
      return this.config.basePriority;
    }
    
    // Default: Zufällige Priorität zwischen 0-100
    return Math.floor(this.rng.random() * 101);
  }
  
  /**
   * Generiert Attribute basierend auf Verteilungen
   */
  private generateAttributes(entity: Entity): void {
    if (!this.config.attributeDistributions) {
      return;
    }
    
    for (const [key, distribution] of this.config.attributeDistributions) {
      const value = this.sampleAttributeDistribution(distribution as AttributeDistribution, entity);
      entity.setAttribute(key, value);
    }
  }
  
  /**
   * Sampelt einen Wert aus einer Attribut-Verteilung
   */
  private sampleAttributeDistribution(distribution: AttributeDistribution, entity: Entity): any {
    switch (distribution.distributionType) {
      case DistributionType.DISCRETE: {
        const params = distribution.parameters as any;
        const values = params.values as any[];
        const probabilities = params.probabilities as number[];
        
        const u = this.rng.random();
        let cumulative = 0;
        
        for (let i = 0; i < probabilities.length; i++) {
          cumulative += probabilities[i]!;
          if (u <= cumulative) {
            return values[i];
          }
        }
        
        return values[values.length - 1];
      }
      
      case DistributionType.UNIFORM: {
        const params = distribution.parameters as any;
        return this.rng.randomRange(params.min, params.max);
      }
      
      case DistributionType.CONDITIONAL: {
        const params = distribution.parameters as any;
        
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
  private evaluateCondition(condition: string, entity: Entity): boolean {
    // Vereinfachte Expression-Evaluation
    // In Produktion würde hier ein richtiger Expression-Parser verwendet
    
    // Beispiel: "severity == 'P1'"
    const match = condition.match(/(\w+)\s*(==|!=|<|>|<=|>=)\s*['"]?([^'"]+)['"]?/);
    if (!match) {
      console.warn(`Cannot parse condition: ${condition}`);
      return false;
    }
    
    const [, attribute, operator, value] = match;
    const entityValue = entity.getAttribute(attribute!);
    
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
  resetIdCounter(): void {
    this.idCounter = 0;
  }
  
  /**
   * Gibt die Anzahl erstellter Entities zurück
   */
  getCreatedCount(): number {
    return this.idCounter;
  }
}
