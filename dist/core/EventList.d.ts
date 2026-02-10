/**
 * Event List - Priority Queue für Events
 *
 * Verwaltet Events sortiert nach Zeitstempel und Priorität.
 * Verwendet binäre Suche für effizientes Einfügen.
 */
import { Event } from './Event';
export declare class EventList {
    private events;
    /**
     * Fügt ein Event zur Liste hinzu
     * Sortierung: Zeitstempel ASC, dann Priorität ASC
     */
    insert(event: Event): void;
    /**
     * Fügt mehrere Events hinzu
     */
    insertMultiple(events: Event[]): void;
    /**
     * Entfernt und gibt das nächste Event zurück
     */
    next(): Event | null;
    /**
     * Gibt das nächste Event zurück ohne es zu entfernen
     */
    peek(): Event | null;
    /**
     * Prüft ob Event List leer ist
     */
    isEmpty(): boolean;
    /**
     * Gibt die Anzahl Events zurück
     */
    size(): number;
    /**
     * Entfernt alle Events
     */
    clear(): void;
    /**
     * Entfernt Events die eine Bedingung erfüllen
     */
    removeWhere(predicate: (event: Event) => boolean): Event[];
    /**
     * Findet die korrekte Einfügeposition (binäre Suche)
     */
    private findInsertIndex;
    /**
     * Prüft ob event1 vor event2 eingefügt werden sollte
     */
    private shouldInsertBefore;
    /**
     * Gibt alle Events zurück (Kopie)
     */
    getAll(): Event[];
    /**
     * Findet Events die eine Bedingung erfüllen
     */
    findWhere(predicate: (event: Event) => boolean): Event[];
    /**
     * Gibt die nächsten N Events zurück ohne sie zu entfernen
     */
    peekNext(count: number): Event[];
    /**
     * Gibt Statistiken über die Event List zurück
     */
    getStatistics(): EventListStatistics;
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
//# sourceMappingURL=EventList.d.ts.map