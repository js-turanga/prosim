/**
 * Event List - Priority Queue für Events
 * 
 * Verwaltet Events sortiert nach Zeitstempel und Priorität.
 * Verwendet binäre Suche für effizientes Einfügen.
 */

import { Event } from './Event';

export class EventList {
  private events: Event[] = [];
  
  /**
   * Fügt ein Event zur Liste hinzu
   * Sortierung: Zeitstempel ASC, dann Priorität ASC
   */
  insert(event: Event): void {
    const index = this.findInsertIndex(event);
    this.events.splice(index, 0, event);
  }
  
  /**
   * Fügt mehrere Events hinzu
   */
  insertMultiple(events: Event[]): void {
    for (const event of events) {
      this.insert(event);
    }
  }
  
  /**
   * Entfernt und gibt das nächste Event zurück
   */
  next(): Event | null {
    return this.events.shift() || null;
  }
  
  /**
   * Gibt das nächste Event zurück ohne es zu entfernen
   */
  peek(): Event | null {
    return this.events[0] || null;
  }
  
  /**
   * Prüft ob Event List leer ist
   */
  isEmpty(): boolean {
    return this.events.length === 0;
  }
  
  /**
   * Gibt die Anzahl Events zurück
   */
  size(): number {
    return this.events.length;
  }
  
  /**
   * Entfernt alle Events
   */
  clear(): void {
    this.events = [];
  }
  
  /**
   * Entfernt Events die eine Bedingung erfüllen
   */
  removeWhere(predicate: (event: Event) => boolean): Event[] {
    const removed: Event[] = [];
    
    this.events = this.events.filter(event => {
      if (predicate(event)) {
        removed.push(event);
        return false;
      }
      return true;
    });
    
    return removed;
  }
  
  /**
   * Findet die korrekte Einfügeposition (binäre Suche)
   */
  private findInsertIndex(event: Event): number {
    let left = 0;
    let right = this.events.length;
    
    while (left < right) {
      const mid = Math.floor((left + right) / 2);
      const current = this.events[mid]!;
      
      if (this.shouldInsertBefore(event, current)) {
        right = mid;
      } else {
        left = mid + 1;
      }
    }
    
    return left;
  }
  
  /**
   * Prüft ob event1 vor event2 eingefügt werden sollte
   */
  private shouldInsertBefore(event1: Event, event2: Event): boolean {
    // Zeitstempel hat Vorrang
    if (event1.timestamp < event2.timestamp) {
      return true;
    }
    if (event1.timestamp > event2.timestamp) {
      return false;
    }
    
    // Bei gleichem Zeitstempel: Priorität
    // Niedrigere Priorität = zuerst (0 vor 1)
    return event1.priority < event2.priority;
  }
  
  /**
   * Gibt alle Events zurück (Kopie)
   */
  getAll(): Event[] {
    return [...this.events];
  }
  
  /**
   * Findet Events die eine Bedingung erfüllen
   */
  findWhere(predicate: (event: Event) => boolean): Event[] {
    return this.events.filter(predicate);
  }
  
  /**
   * Gibt die nächsten N Events zurück ohne sie zu entfernen
   */
  peekNext(count: number): Event[] {
    return this.events.slice(0, count);
  }
  
  /**
   * Gibt Statistiken über die Event List zurück
   */
  getStatistics(): EventListStatistics {
    const eventsByType = new Map<string, number>();
    
    for (const event of this.events) {
      const type = event.constructor.name;
      eventsByType.set(type, (eventsByType.get(type) || 0) + 1);
    }
    
    return {
      totalEvents: this.events.length,
      eventsByType,
      nextEventTime: this.events[0]?.timestamp,
      latestEventTime: this.events[this.events.length - 1]?.timestamp
    };
  }
}

/**
 * Event List Statistiken
 */
export interface EventListStatistics {
  totalEvents: number;
  eventsByType: Map<string, number>;
  nextEventTime?: number;
  latestEventTime?: number;
}
