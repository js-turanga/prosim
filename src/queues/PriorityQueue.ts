/**
 * Priority Queue
 * 
 * Entities werden nach Priorität sortiert (höhere Priorität = zuerst).
 * Bei gleicher Priorität: FIFO (Ankunftszeit).
 */

import { Queue } from './Queue';
import { QueueDiscipline } from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { EntityEventType } from '../types/entity.types';

export class PriorityQueue extends Queue {
  constructor(
    id: string,
    name: string,
    capacity: number = Infinity,
    wipLimit?: number
  ) {
    super(id, name, capacity, QueueDiscipline.PRIORITY, wipLimit);
  }
  
  enqueue(entity: Entity, timestamp: number): boolean {
    // Prüfe Kapazität
    if (this.isFull()) {
      return false;
    }
    
    // Prüfe WIP Limit
    if (this.isWipLimitReached()) {
      this.metrics.wipLimitHits++;
      return false;
    }
    
    // Finde Einfügeposition (sortiert nach Priorität)
    const insertIndex = this.findInsertIndex(entity);
    this.entities.splice(insertIndex, 0, entity);
    
    // Event zur Entity-Historie hinzufügen
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.QUEUE_ENTERED,
      queueId: this.id,
      details: { 
        priority: entity.priority,
        position: insertIndex 
      }
    });
    
    // Metriken aktualisieren
    this.metrics.totalEntries++;
    this.metrics.currentLength = this.entities.length;
    this.metrics.maxLength = Math.max(this.metrics.maxLength, this.entities.length);
    
    return true;
  }
  
  dequeue(timestamp: number): Entity | null {
    if (this.isEmpty()) {
      return null;
    }
    
    // Erstes Element entfernen (höchste Priorität)
    const entity = this.entities.shift()!;
    
    // Wartezeit berechnen
    const queueEnterEvent = entity.history
      .reverse()
      .find(e => e.eventType === EntityEventType.QUEUE_ENTERED && e.queueId === this.id);
    
    const waitTime = queueEnterEvent ? timestamp - queueEnterEvent.timestamp : 0;
    
    // Event zur Entity-Historie hinzufügen
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.QUEUE_EXITED,
      queueId: this.id,
      details: { 
        waitTime,
        priority: entity.priority
      }
    });
    
    // Metriken aktualisieren
    this.updateMetrics(waitTime, timestamp);
    
    return entity;
  }
  
  peek(): Entity | null {
    return this.entities[0] || null;
  }
  
  /**
   * Findet die korrekte Einfügeposition für eine Entity
   * Sortierung: Priorität DESC, dann Ankunftszeit ASC
   */
  private findInsertIndex(entity: Entity): number {
    for (let i = 0; i < this.entities.length; i++) {
      const current = this.entities[i]!;
      
      // Höhere Priorität = früher in der Queue
      if (entity.priority > current.priority) {
        return i;
      }
      
      // Bei gleicher Priorität: FIFO (frühere Ankunft = früher)
      if (entity.priority === current.priority && entity.arrivalTime < current.arrivalTime) {
        return i;
      }
    }
    
    // Am Ende einfügen
    return this.entities.length;
  }
  
  /**
   * Re-sortiert die Queue (nach Prioritätsänderungen)
   */
  resort(): void {
    this.entities.sort((a, b) => {
      // Priorität absteigend
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      // Bei gleicher Priorität: Ankunftszeit aufsteigend
      return a.arrivalTime - b.arrivalTime;
    });
  }
  
  /**
   * Aktualisiert die Position einer Entity nach Prioritätsänderung
   */
  updateEntityPriority(entityId: string): void {
    const entity = this.findEntity(entityId);
    if (!entity) {
      return;
    }
    
    // Entity entfernen
    const index = this.entities.findIndex(e => e.id === entityId);
    if (index !== -1) {
      this.entities.splice(index, 1);
    }
    
    // An neuer Position einfügen
    const newIndex = this.findInsertIndex(entity);
    this.entities.splice(newIndex, 0, entity);
  }
}
