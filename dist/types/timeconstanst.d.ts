/**
 * Time Constants
 *
 * Hilfs-Konstanten für Zeitberechnungen.
 * Alle Werte sind in Sekunden (Basis-Zeiteinheit der Library).
 */
export declare const TimeConstants: {
    SECOND: number;
    MINUTE: number;
    HOUR: number;
    DAY: number;
    WEEK: number;
    MONTH: number;
    YEAR: number;
    FIVE_SECONDS: number;
    TEN_SECONDS: number;
    THIRTY_SECONDS: number;
    FIVE_MINUTES: number;
    TEN_MINUTES: number;
    FIFTEEN_MINUTES: number;
    THIRTY_MINUTES: number;
    TWO_HOURS: number;
    FOUR_HOURS: number;
    EIGHT_HOURS: number;
    TWELVE_HOURS: number;
};
/**
 * Time Conversion Utilities
 */
export declare class TimeUtils {
    /**
     * Konvertiert Minuten zu Sekunden
     */
    static minutes(m: number): number;
    /**
     * Konvertiert Stunden zu Sekunden
     */
    static hours(h: number): number;
    /**
     * Konvertiert Tage zu Sekunden
     */
    static days(d: number): number;
    /**
     * Konvertiert Wochen zu Sekunden
     */
    static weeks(w: number): number;
    /**
     * Formatiert Sekunden für menschenlesbare Ausgabe
     */
    static format(seconds: number): string;
    /**
     * Formatiert detailliert (z.B. "2h 30min 15s")
     */
    static formatDetailed(seconds: number): string;
    /**
     * Parse Zeit-String zu Sekunden
     * Beispiele: "5min", "2h", "1.5h", "90s"
     */
    static parse(timeString: string): number;
    /**
     * Konvertiert HH:MM:SS zu Sekunden seit Mitternacht
     */
    static parseTimeOfDay(timeString: string): number;
    /**
     * Konvertiert Sekunden seit Mitternacht zu HH:MM:SS
     */
    static formatTimeOfDay(seconds: number): string;
    /**
     * Backward Compatibility: Millisekunden zu Sekunden
     * @deprecated Nur für Migration von altem Code
     */
    static msToSeconds(ms: number): number;
    /**
     * Backward Compatibility: Sekunden zu Millisekunden
     * @deprecated Nur für Integration mit externen APIs
     */
    static secondsToMs(s: number): number;
}
/**
 * Rate Conversion Utilities
 */
export declare class RateUtils {
    /**
     * Konvertiert Rate pro Minute zu Rate pro Sekunde
     */
    static perMinute(rate: number): number;
    /**
     * Konvertiert Rate pro Stunde zu Rate pro Sekunde
     */
    static perHour(rate: number): number;
    /**
     * Konvertiert Rate pro Tag zu Rate pro Sekunde
     */
    static perDay(rate: number): number;
    /**
     * Konvertiert Interarrival-Zeit (in Sekunden) zu Arrival-Rate
     */
    static interarrivalToRate(interarrivalTime: number): number;
    /**
     * Konvertiert Arrival-Rate zu Interarrival-Zeit (in Sekunden)
     */
    static rateToInterarrival(rate: number): number;
}
/**
 * Beispiel-Verwendung
 */
export declare const TimeExamples: {
    oneMinute: number;
    oneHour: number;
    fiveMinutes: number;
    twoHours: number;
    format1: string;
    format2: string;
    formatDetailed: string;
    parsed1: number;
    parsed2: number;
    timeOfDay1: number;
    timeOfDay2: string;
    arrivalRate: number;
    serviceRate: number;
};
//# sourceMappingURL=timeconstanst.d.ts.map