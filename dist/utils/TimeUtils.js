"use strict";
/**
 * Time Utilities
 *
 * Hilfsfunktionen für Zeiteinheiten-Konvertierung.
 * Die Library verwendet SEKUNDEN als Basis-Zeiteinheit.
 *
 * WICHTIG: Alle Zeitwerte in der Library sind in SEKUNDEN (nicht Millisekunden)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeExamples = exports.timeConfigToSeconds = exports.TimeUnit = exports.TimeUtils = void 0;
class TimeUtils {
    // Konvertierungsfaktoren (zu Sekunden)
    static SECOND = 1;
    static MINUTE = 60;
    static HOUR = 3600;
    static DAY = 86400;
    static WEEK = 604800;
    /**
     * Konvertiert Minuten zu Sekunden
     */
    static minutesToSeconds(minutes) {
        return minutes * this.MINUTE;
    }
    /**
     * Konvertiert Stunden zu Sekunden
     */
    static hoursToSeconds(hours) {
        return hours * this.HOUR;
    }
    /**
     * Konvertiert Tage zu Sekunden
     */
    static daysToSeconds(days) {
        return days * this.DAY;
    }
    /**
     * Konvertiert Sekunden zu Minuten
     */
    static secondsToMinutes(seconds) {
        return seconds / this.MINUTE;
    }
    /**
     * Konvertiert Sekunden zu Stunden
     */
    static secondsToHours(seconds) {
        return seconds / this.HOUR;
    }
    /**
     * Konvertiert Sekunden zu Tagen
     */
    static secondsToDays(seconds) {
        return seconds / this.DAY;
    }
    /**
     * Formatiert Sekunden zu lesbarem String
     */
    static formatDuration(seconds) {
        if (seconds < 60) {
            return `${seconds.toFixed(1)}s`;
        }
        if (seconds < 3600) {
            const minutes = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${minutes}m ${secs.toFixed(0)}s`;
        }
        if (seconds < 86400) {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            return `${hours}h ${minutes}m`;
        }
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        return `${days}d ${hours}h`;
    }
    /**
     * Parsed Zeit-String zu Sekunden
     * Unterstützt: "5s", "10m", "2h", "1d"
     */
    static parseTimeString(timeStr) {
        const match = timeStr.match(/^(\d+(?:\.\d+)?)\s*([smhd])$/i);
        if (!match) {
            throw new Error(`Invalid time string: ${timeStr}`);
        }
        const value = parseFloat(match[1]);
        const unit = match[2].toLowerCase();
        switch (unit) {
            case 's': return value;
            case 'm': return value * this.MINUTE;
            case 'h': return value * this.HOUR;
            case 'd': return value * this.DAY;
            default: throw new Error(`Unknown time unit: ${unit}`);
        }
    }
    /**
     * Konvertiert alte Millisekunden-Werte zu Sekunden
     * @deprecated Nur für Migration von alten Daten
     */
    static millisecondsToSeconds(ms) {
        return ms / 1000;
    }
    /**
     * Konvertiert Sekunden zu Millisekunden
     * @deprecated Nur für Kompatibilität mit externen APIs
     */
    static secondsToMilliseconds(seconds) {
        return seconds * 1000;
    }
    /**
     * Generiert Zeitstempel in Sekunden seit Epoch
     */
    static now() {
        return Date.now() / 1000;
    }
    /**
     * Erstellt ISO-String aus Sekunden seit Epoch
     */
    static toISOString(seconds) {
        return new Date(seconds * 1000).toISOString();
    }
    /**
     * Parst ISO-String zu Sekunden seit Epoch
     */
    static fromISOString(isoString) {
        return new Date(isoString).getTime() / 1000;
    }
}
exports.TimeUtils = TimeUtils;
/**
 * Time-Unit Enumeration
 */
var TimeUnit;
(function (TimeUnit) {
    TimeUnit["SECONDS"] = "seconds";
    TimeUnit["MINUTES"] = "minutes";
    TimeUnit["HOURS"] = "hours";
    TimeUnit["DAYS"] = "days";
    TimeUnit["WEEKS"] = "weeks";
})(TimeUnit || (exports.TimeUnit = TimeUnit = {}));
/**
 * Konvertiert TimeConfig zu Sekunden
 */
function timeConfigToSeconds(config) {
    switch (config.unit) {
        case TimeUnit.SECONDS: return config.value;
        case TimeUnit.MINUTES: return config.value * TimeUtils.MINUTE;
        case TimeUnit.HOURS: return config.value * TimeUtils.HOUR;
        case TimeUnit.DAYS: return config.value * TimeUtils.DAY;
        case TimeUnit.WEEKS: return config.value * TimeUtils.WEEK;
        default: throw new Error(`Unknown time unit: ${config.unit}`);
    }
}
exports.timeConfigToSeconds = timeConfigToSeconds;
/**
 * Beispiel-Verwendungen
 */
exports.TimeExamples = `
// Zeitwerte definieren
const processingTime = TimeUtils.minutesToSeconds(5);  // 5 Minuten = 300 Sekunden
const leadTime = TimeUtils.hoursToSeconds(2);         // 2 Stunden = 7200 Sekunden
const warmup = TimeUtils.daysToSeconds(1);            // 1 Tag = 86400 Sekunden

// Zeit-Strings parsen
const time1 = TimeUtils.parseTimeString('30s');   // 30 Sekunden
const time2 = TimeUtils.parseTimeString('5m');    // 300 Sekunden
const time3 = TimeUtils.parseTimeString('2h');    // 7200 Sekunden

// Formatierung
console.log(TimeUtils.formatDuration(450));       // "7m 30s"
console.log(TimeUtils.formatDuration(7200));      // "2h 0m"

// Migration von alten Millisekunden-Daten
const oldValue = 60000; // Millisekunden
const newValue = TimeUtils.millisecondsToSeconds(oldValue); // 60 Sekunden

// Simulation-Config
const config = {
  warmupPeriod: TimeUtils.hoursToSeconds(1),     // 1 Stunde
  runDuration: TimeUtils.hoursToSeconds(8),      // 8 Stunden
  syncInterval: 60                                // 60 Sekunden
};
`;
//# sourceMappingURL=TimeUtils.js.map