/**
 * Queue - Basis-Klasse für alle Warteschlangen
 */

import { Queue as IQueue, QueueDiscipline, QueueMetrics } from '../types/stage.types';
import { Entity } from '../entities/Entity';

export abstract class Queue implements IQueue {
  public entities: Entity[] = [];
  public isBeingReprioritized = false;
  public lastReprioritizationTime?: number;
  public reprioritizationInProgress = false;
  public metrics: QueueMetrics;
  
  // Interne Tracking-Variablen für Metriken
  private totalWaitTime = 0;
  private totalLengthSamples = 0;
  private lengthSum = 0;
  
  constructor(
    public id: string,
    public name: string,
    public capacity: number,
    public discipline: QueueDiscipline,
    public wipLimit?: number
  ) {
    this.metrics = this.initializeMetrics();
  }
  
  /**
   * Fügt eine Entity zur Queue hinzu
   * @returns true wenn erfolgreich, false wenn Queue voll
   */
  abstract enqueue(entity: Entity, timestamp: number): boolean;
  
  /**
   * Entfernt die nächste Entity aus der Queue
   * @returns Entity oder null wenn leer
   */
  abstract dequeue(timestamp: number): Entity | null;
  
  /**
   * Gibt die nächste Entity zurück ohne sie zu entfernen
   */
  abstract peek(): Entity | null;
  
  /**
   * Prüft ob Queue voll ist
   */
  isFull(): boolean {
    if (this.capacity === Infinity) {
      return false;
    }
    return this.entities.length >= this.capacity;
  }
  
  /**
   * Prüft ob Queue leer ist
   */
  isEmpty(): boolean {
    return this.entities.length === 0;
  }
  
  /**
   * Gibt die aktuelle Länge zurück
   */
  getLength(): number {
    return this.entities.length;
  }
  
  /**
   * Entfernt eine spezifische Entity aus der Queue
   */
  remove(entityId: string): Entity | null {
    const index = this.entities.findIndex(e => e.id === entityId);
    if (index === -1) {
      return null;
    }
    
    const entity = this.entities[index]!;
    this.entities.splice(index, 1);
    this.metrics.currentLength = this.entities.length;
    
    return entity;
  }
  
  /**
   * Prüft ob WIP-Limit erreicht ist
   */
  isWipLimitReached(): boolean {
    if (!this.wipLimit) {
      return false;
    }
    return this.entities.length >= this.wipLimit;
  }
  
  /**
   * Aktualisiert Metriken
   */
  protected updateMetrics(waitTime: number, timestamp: number): void {
    this.totalWaitTime += waitTime;
    this.metrics.totalExits++;
    
    // Durchschnittliche Wartezeit
    if (this.metrics.totalExits > 0) {
      this.metrics.averageWaitTime = this.totalWaitTime / this.metrics.totalExits;
    }
    
    // Aktuelle Länge
    this.metrics.currentLength = this.entities.length;
  }
  
  /**
   * Samplet die Queue-Länge (für Time-Weighted Average)
   */
  sampleLength(): void {
    this.lengthSum += this.entities.length;
    this.totalLengthSamples++;
    
    if (this.totalLengthSamples > 0) {
      this.metrics.averageLength = this.lengthSum / this.totalLengthSamples;
    }
    
    // Max Length tracken
    this.metrics.maxLength = Math.max(this.metrics.maxLength, this.entities.length);
  }
  
  /**
   * Initialisiert Metriken
   */
  private initializeMetrics(): QueueMetrics {
    return {
      averageWaitTime: 0,
      averageLength: 0,
      maxLength: 0,
      totalEntries: 0,
      totalExits: 0,
      reprioritizationCount: 0,
      currentLength: 0,
      wipLimitHits: 0
    };
  }
  
  /**
   * Setzt Metriken zurück
   */
  resetMetrics(): void {
    this.metrics = this.initializeMetrics();
    this.totalWaitTime = 0;
    this.totalLengthSamples = 0;
    this.lengthSum = 0;
  }
  
  /**
   * Gibt alle Entities in der Queue zurück (Kopie)
   */
  getEntities(): Entity[] {
    return [...this.entities];
  }
  
  /**
   * Findet eine Entity anhand ihrer ID
   */
  findEntity(entityId: string): Entity | null {
    return this.entities.find(e => e.id === entityId) || null;
  }
  
  /**
   * Zählt Entities die eine Bedingung erfüllen
   */
  countWhere(predicate: (entity: Entity) => boolean): number {
    return this.entities.filter(predicate).length;
  }
}
