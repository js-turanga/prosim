"use strict";
/**
 * Event List - Priority Queue für Events
 *
 * Verwaltet Events sortiert nach Zeitstempel und Priorität.
 * Verwendet binäre Suche für effizientes Einfügen.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventList = void 0;
class EventList {
    events = [];
    /**
     * Fügt ein Event zur Liste hinzu
     * Sortierung: Zeitstempel ASC, dann Priorität ASC
     */
    insert(event) {
        const index = this.findInsertIndex(event);
        this.events.splice(index, 0, event);
    }
    /**
     * Alias für insert() (backwards compatibility)
     */
    add(event) {
        this.insert(event);
    }
    /**
     * Fügt mehrere Events hinzu
     */
    insertMultiple(events) {
        for (const event of events) {
            this.insert(event);
        }
    }
    /**
     * Entfernt und gibt das nächste Event zurück
     */
    next() {
        return this.events.shift() || null;
    }
    /**
     * Gibt das nächste Event zurück ohne es zu entfernen
     */
    peek() {
        return this.events[0] || null;
    }
    /**
     * Prüft ob Event List leer ist
     */
    isEmpty() {
        return this.events.length === 0;
    }
    /**
     * Gibt die Anzahl Events zurück
     */
    size() {
        return this.events.length;
    }
    /**
     * Entfernt alle Events
     */
    clear() {
        this.events = [];
    }
    /**
     * Entfernt Events die eine Bedingung erfüllen
     */
    removeWhere(predicate) {
        const removed = [];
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
    findInsertIndex(event) {
        let left = 0;
        let right = this.events.length;
        while (left < right) {
            const mid = Math.floor((left + right) / 2);
            const current = this.events[mid];
            if (this.shouldInsertBefore(event, current)) {
                right = mid;
            }
            else {
                left = mid + 1;
            }
        }
        return left;
    }
    /**
     * Prüft ob event1 vor event2 eingefügt werden sollte
     */
    shouldInsertBefore(event1, event2) {
        // Zeitstempel hat Vorrang
        if (event1.timestamp < event2.timestamp) {
            return true;
        }
        if (event1.timestamp > event2.timestamp) {
            return false;
        }
        // Bei gleichem Zeitstempel: Priorität
        // Niedrigere Priorität = zuerst (0 vor 1)
        const p1 = event1.priority ?? 0;
        const p2 = event2.priority ?? 0;
        return p1 < p2;
    }
    /**
     * Gibt alle Events zurück (Kopie)
     */
    getAll() {
        return [...this.events];
    }
    /**
     * Findet Events die eine Bedingung erfüllen
     */
    findWhere(predicate) {
        return this.events.filter(predicate);
    }
    /**
     * Gibt die nächsten N Events zurück ohne sie zu entfernen
     */
    peekNext(count) {
        return this.events.slice(0, count);
    }
    /**
     * Gibt Statistiken über die Event List zurück
     */
    getStatistics() {
        const eventsByType = new Map();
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
exports.EventList = EventList;
//# sourceMappingURL=EventList.js.map