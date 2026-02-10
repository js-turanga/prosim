/**
 * Time Constants
 * 
 * Hilfs-Konstanten für Zeitberechnungen.
 * Alle Werte sind in Sekunden (Basis-Zeiteinheit der Library).
 */

export const TimeConstants = {
  // Basis-Einheiten
  SECOND: 1,
  MINUTE: 60,
  HOUR: 3600,
  DAY: 86400,
  WEEK: 604800,
  MONTH: 2592000,  // 30 Tage
  YEAR: 31536000,  // 365 Tage
  
  // Häufige Zeitspannen
  FIVE_SECONDS: 5,
  TEN_SECONDS: 10,
  THIRTY_SECONDS: 30,
  
  FIVE_MINUTES: 300,
  TEN_MINUTES: 600,
  FIFTEEN_MINUTES: 900,
  THIRTY_MINUTES: 1800,
  
  TWO_HOURS: 7200,
  FOUR_HOURS: 14400,
  EIGHT_HOURS: 28800,
  TWELVE_HOURS: 43200
};

/**
 * Time Conversion Utilities
 */
export class TimeUtils {
  /**
   * Konvertiert Minuten zu Sekunden
   */
  static minutes(m: number): number {
    return m * TimeConstants.MINUTE;
  }
  
  /**
   * Konvertiert Stunden zu Sekunden
   */
  static hours(h: number): number {
    return h * TimeConstants.HOUR;
  }
  
  /**
   * Konvertiert Tage zu Sekunden
   */
  static days(d: number): number {
    return d * TimeConstants.DAY;
  }
  
  /**
   * Konvertiert Wochen zu Sekunden
   */
  static weeks(w: number): number {
    return w * TimeConstants.WEEK;
  }
  
  /**
   * Formatiert Sekunden für menschenlesbare Ausgabe
   */
  static format(seconds: number): string {
    if (seconds < 60) {
      return `${seconds.toFixed(1)}s`;
    }
    
    if (seconds < 3600) {
      const minutes = seconds / 60;
      return `${minutes.toFixed(1)}min`;
    }
    
    if (seconds < 86400) {
      const hours = seconds / 3600;
      return `${hours.toFixed(1)}h`;
    }
    
    const days = seconds / 86400;
    return `${days.toFixed(1)}d`;
  }
  
  /**
   * Formatiert detailliert (z.B. "2h 30min 15s")
   */
  static formatDetailed(seconds: number): string {
    const parts: string[] = [];
    
    const days = Math.floor(seconds / TimeConstants.DAY);
    if (days > 0) {
      parts.push(`${days}d`);
      seconds -= days * TimeConstants.DAY;
    }
    
    const hours = Math.floor(seconds / TimeConstants.HOUR);
    if (hours > 0) {
      parts.push(`${hours}h`);
      seconds -= hours * TimeConstants.HOUR;
    }
    
    const minutes = Math.floor(seconds / TimeConstants.MINUTE);
    if (minutes > 0) {
      parts.push(`${minutes}min`);
      seconds -= minutes * TimeConstants.MINUTE;
    }
    
    if (seconds > 0 || parts.length === 0) {
      parts.push(`${seconds.toFixed(1)}s`);
    }
    
    return parts.join(' ');
  }
  
  /**
   * Parse Zeit-String zu Sekunden
   * Beispiele: "5min", "2h", "1.5h", "90s"
   */
  static parse(timeString: string): number {
    const match = timeString.match(/^([\d.]+)(s|min|h|d|w)?$/i);
    
    if (!match) {
      throw new Error(`Invalid time format: ${timeString}`);
    }
    
    const value = parseFloat(match[1]!);
    const unit = (match[2] || 's').toLowerCase();
    
    switch (unit) {
      case 's': return value;
      case 'min': return value * TimeConstants.MINUTE;
      case 'h': return value * TimeConstants.HOUR;
      case 'd': return value * TimeConstants.DAY;
      case 'w': return value * TimeConstants.WEEK;
      default: throw new Error(`Unknown time unit: ${unit}`);
    }
  }
  
  /**
   * Konvertiert HH:MM:SS zu Sekunden seit Mitternacht
   */
  static parseTimeOfDay(timeString: string): number {
    const parts = timeString.split(':').map(p => parseInt(p, 10));
    
    if (parts.length < 2 || parts.length > 3) {
      throw new Error(`Invalid time format: ${timeString}`);
    }
    
    const hours = parts[0]!;
    const minutes = parts[1]!;
    const seconds = parts[2] || 0;
    
    return hours * TimeConstants.HOUR + 
           minutes * TimeConstants.MINUTE + 
           seconds;
  }
  
  /**
   * Konvertiert Sekunden seit Mitternacht zu HH:MM:SS
   */
  static formatTimeOfDay(seconds: number): string {
    const hours = Math.floor(seconds / TimeConstants.HOUR);
    seconds -= hours * TimeConstants.HOUR;
    
    const minutes = Math.floor(seconds / TimeConstants.MINUTE);
    seconds -= minutes * TimeConstants.MINUTE;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${Math.floor(seconds).toString().padStart(2, '0')}`;
  }
  
  /**
   * Backward Compatibility: Millisekunden zu Sekunden
   * @deprecated Nur für Migration von altem Code
   */
  static msToSeconds(ms: number): number {
    return ms / 1000;
  }
  
  /**
   * Backward Compatibility: Sekunden zu Millisekunden
   * @deprecated Nur für Integration mit externen APIs
   */
  static secondsToMs(s: number): number {
    return s * 1000;
  }
}

/**
 * Rate Conversion Utilities
 */
export class RateUtils {
  /**
   * Konvertiert Rate pro Minute zu Rate pro Sekunde
   */
  static perMinute(rate: number): number {
    return rate / TimeConstants.MINUTE;
  }
  
  /**
   * Konvertiert Rate pro Stunde zu Rate pro Sekunde
   */
  static perHour(rate: number): number {
    return rate / TimeConstants.HOUR;
  }
  
  /**
   * Konvertiert Rate pro Tag zu Rate pro Sekunde
   */
  static perDay(rate: number): number {
    return rate / TimeConstants.DAY;
  }
  
  /**
   * Konvertiert Interarrival-Zeit (in Sekunden) zu Arrival-Rate
   */
  static interarrivalToRate(interarrivalTime: number): number {
    return 1 / interarrivalTime;
  }
  
  /**
   * Konvertiert Arrival-Rate zu Interarrival-Zeit (in Sekunden)
   */
  static rateToInterarrival(rate: number): number {
    return 1 / rate;
  }
}

/**
 * Beispiel-Verwendung
 */
export const TimeExamples = {
  // Direkte Konstanten
  oneMinute: TimeConstants.MINUTE,              // 60
  oneHour: TimeConstants.HOUR,                  // 3600
  
  // Conversion Functions
  fiveMinutes: TimeUtils.minutes(5),            // 300
  twoHours: TimeUtils.hours(2),                 // 7200
  
  // Formatierung
  format1: TimeUtils.format(125),               // "2.1min"
  format2: TimeUtils.format(7325),              // "2.0h"
  formatDetailed: TimeUtils.formatDetailed(7325), // "2h 2min 5.0s"
  
  // Parsing
  parsed1: TimeUtils.parse("5min"),             // 300
  parsed2: TimeUtils.parse("1.5h"),             // 5400
  
  // Time of Day
  timeOfDay1: TimeUtils.parseTimeOfDay("09:30:00"),  // 34200
  timeOfDay2: TimeUtils.formatTimeOfDay(34200),      // "09:30:00"
  
  // Rates
  arrivalRate: RateUtils.perMinute(0.8),        // 0.0133... (0.8 pro Minute)
  serviceRate: RateUtils.perMinute(1.0),        // 0.0166... (1.0 pro Minute)
};