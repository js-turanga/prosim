/**
 * LIFO Queue - Last In, First Out (Stack)
 * 
 * Die zuletzt angekommene Entity wird zuerst verarbeitet.
 * Verwendung: Rework-Prioritisierung, Hot-Fixes, etc.
 */

import { Queue } from './Queue';
import { QueueDiscipline } from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { EntityEventType } from '../types/entity.types';

export class LIFOQueue extends Queue {
  constructor(
    id: string,
    name: string,
    capacity: number = Infinity,
    wipLimit?: number
  ) {
    super(id, name, capacity, QueueDiscipline.LIFO, wipLimit);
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
    
    // Entity ans Ende anfügen (wird dann als erstes rausgeholt)
    this.entities.push(entity);
    
    // Event zur Entity-Historie hinzufügen
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.QUEUE_ENTERED,
      queueId: this.id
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
    
    // Letztes Element entfernen (LIFO - Stack pop)
    const entity = this.entities.pop()!;
    
    // Wartezeit berechnen
    const queueEnterEvent = entity.history
      .slice()
      .reverse()
      .find(e => e.eventType === EntityEventType.QUEUE_ENTERED && e.queueId === this.id);
    
    const waitTime = queueEnterEvent ? timestamp - queueEnterEvent.timestamp : 0;
    
    // Event zur Entity-Historie hinzufügen
    entity.addHistoryEvent({
      timestamp,
      eventType: EntityEventType.QUEUE_EXITED,
      queueId: this.id,
      details: { waitTime }
    });
    
    // Metriken aktualisieren
    this.updateMetrics(waitTime, timestamp);
    
    return entity;
  }
  
  peek(): Entity | null {
    // LIFO: Letztes Element ist das nächste
    return this.entities[this.entities.length - 1] || null;
  }
  
  /**
   * Gibt die Position einer Entity in der Queue zurück
   * (0 = nächste zu verarbeiten)
   */
  getEntityPosition(entityId: string): number {
    const index = this.entities.findIndex(e => e.id === entityId);
    if (index === -1) {
      return -1;
    }
    
    // In LIFO ist Position invertiert: letztes Element = Position 0
    return this.entities.length - 1 - index;
  }
}
