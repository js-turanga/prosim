/**
 * FIFO Queue - First In, First Out
 * 
 * Standard-Warteschlange: Entities werden in der Reihenfolge ihrer Ankunft bedient.
 */

import { Queue } from './Queue';
import { QueueDiscipline } from '../types/stage.types';
import { Entity } from '../entities/Entity';
import { EntityEventType } from '../types/entity.types';

export class FIFOQueue extends Queue {
  constructor(
    id: string,
    name: string,
    capacity: number = Infinity,
    wipLimit?: number
  ) {
    super(id, name, capacity, QueueDiscipline.FIFO, wipLimit);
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
    
    // Entity ans Ende anfügen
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
    
    // Erstes Element entfernen (FIFO)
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
      details: { waitTime }
    });
    
    // Metriken aktualisieren
    this.updateMetrics(waitTime, timestamp);
    
    return entity;
  }
  
  peek(): Entity | null {
    return this.entities[0] || null;
  }
}
