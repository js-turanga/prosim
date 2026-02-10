/**
 * Time Utilities
 *
 * Hilfsfunktionen für Zeiteinheiten-Konvertierung.
 * Die Library verwendet SEKUNDEN als Basis-Zeiteinheit.
 *
 * WICHTIG: Alle Zeitwerte in der Library sind in SEKUNDEN (nicht Millisekunden)
 */
export declare class TimeUtils {
    static readonly SECOND = 1;
    static readonly MINUTE = 60;
    static readonly HOUR = 3600;
    static readonly DAY = 86400;
    static readonly WEEK = 604800;
    /**
     * Konvertiert Minuten zu Sekunden
     */
    static minutesToSeconds(minutes: number): number;
    /**
     * Konvertiert Stunden zu Sekunden
     */
    static hoursToSeconds(hours: number): number;
    /**
     * Konvertiert Tage zu Sekunden
     */
    static daysToSeconds(days: number): number;
    /**
     * Konvertiert Sekunden zu Minuten
     */
    static secondsToMinutes(seconds: number): number;
    /**
     * Konvertiert Sekunden zu Stunden
     */
    static secondsToHours(seconds: number): number;
    /**
     * Konvertiert Sekunden zu Tagen
     */
    static secondsToDays(seconds: number): number;
    /**
     * Formatiert Sekunden zu lesbarem String
     */
    static formatDuration(seconds: number): string;
    /**
     * Parsed Zeit-String zu Sekunden
     * Unterstützt: "5s", "10m", "2h", "1d"
     */
    static parseTimeString(timeStr: string): number;
    /**
     * Konvertiert alte Millisekunden-Werte zu Sekunden
     * @deprecated Nur für Migration von alten Daten
     */
    static millisecondsToSeconds(ms: number): number;
    /**
     * Konvertiert Sekunden zu Millisekunden
     * @deprecated Nur für Kompatibilität mit externen APIs
     */
    static secondsToMilliseconds(seconds: number): number;
    /**
     * Generiert Zeitstempel in Sekunden seit Epoch
     */
    static now(): number;
    /**
     * Erstellt ISO-String aus Sekunden seit Epoch
     */
    static toISOString(seconds: number): string;
    /**
     * Parst ISO-String zu Sekunden seit Epoch
     */
    static fromISOString(isoString: string): number;
}
/**
 * Time-Unit Enumeration
 */
export declare enum TimeUnit {
    SECONDS = "seconds",
    MINUTES = "minutes",
    HOURS = "hours",
    DAYS = "days",
    WEEKS = "weeks"
}
/**
 * Time-Configuration Helper
 */
export interface TimeConfig {
    value: number;
    unit: TimeUnit;
}
/**
 * Konvertiert TimeConfig zu Sekunden
 */
export declare function timeConfigToSeconds(config: TimeConfig): number;
/**
 * Beispiel-Verwendungen
 */
export declare const TimeExamples = "\n// Zeitwerte definieren\nconst processingTime = TimeUtils.minutesToSeconds(5);  // 5 Minuten = 300 Sekunden\nconst leadTime = TimeUtils.hoursToSeconds(2);         // 2 Stunden = 7200 Sekunden\nconst warmup = TimeUtils.daysToSeconds(1);            // 1 Tag = 86400 Sekunden\n\n// Zeit-Strings parsen\nconst time1 = TimeUtils.parseTimeString('30s');   // 30 Sekunden\nconst time2 = TimeUtils.parseTimeString('5m');    // 300 Sekunden\nconst time3 = TimeUtils.parseTimeString('2h');    // 7200 Sekunden\n\n// Formatierung\nconsole.log(TimeUtils.formatDuration(450));       // \"7m 30s\"\nconsole.log(TimeUtils.formatDuration(7200));      // \"2h 0m\"\n\n// Migration von alten Millisekunden-Daten\nconst oldValue = 60000; // Millisekunden\nconst newValue = TimeUtils.millisecondsToSeconds(oldValue); // 60 Sekunden\n\n// Simulation-Config\nconst config = {\n  warmupPeriod: TimeUtils.hoursToSeconds(1),     // 1 Stunde\n  runDuration: TimeUtils.hoursToSeconds(8),      // 8 Stunden\n  syncInterval: 60                                // 60 Sekunden\n};\n";
//# sourceMappingURL=TimeUtils.d.ts.map