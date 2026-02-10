/**
 * Simulation Clock v2.0
 * 
 * Verwaltet die Simulationszeit.
 * 
 * WICHTIG: Alle Zeitwerte sind in SEKUNDEN (nicht Millisekunden)
 * 
 * Version 2.0 Changes:
 * - Basis-Zeiteinheit: Sekunden (statt Millisekunden)
 * - Vereinfachte API
 * - Integration mit TimeUtils
 * - Bessere Formatierung
 */

import { TimeUtils } from '../utils/TimeUtils';

export class Clock {
  private currentTime: number = 0;        // Sekunden
  private startTime: number = 0;          // Sekunden
  private warmupEndTime: number = 0;      // Sekunden
  private simulationEndTime: number = 0;  // Sekunden
  
  /**
   * Erstellt eine neue Clock
   * 
   * @param startTime - Startzeit in Sekunden (normalerweise 0)
   * @param runDuration - Laufzeit in Sekunden
   * @param warmupPeriod - Warmup-Periode in Sekunden (optional)
   */
  constructor(
    startTime: number = 0,
    runDuration: number = 3600,
    warmupPeriod: number = 0
  ) {
    this.startTime = startTime;
    this.currentTime = startTime;
    this.warmupEndTime = startTime + warmupPeriod;
    this.simulationEndTime = startTime + warmupPeriod + runDuration;
    
    console.log('Clock initialized:');
    console.log(`  Start Time: ${TimeUtils.formatDuration(this.startTime)}`);
    console.log(`  Warmup End: ${TimeUtils.formatDuration(this.warmupEndTime)}`);
    console.log(`  Simulation End: ${TimeUtils.formatDuration(this.simulationEndTime)}`);
  }
  
  /**
   * Setzt die aktuelle Zeit (in Sekunden)
   */
  setTime(time: number): void {
    if (time < this.currentTime) {
      console.warn(`Warning: Time moving backwards! ${this.currentTime}s -> ${time}s`);
    }
    this.currentTime = time;
  }
  
  /**
   * Gibt die aktuelle Zeit zurück (in Sekunden)
   */
  getTime(): number {
    return this.currentTime;
  }
  
  /**
   * Gibt die Startzeit zurück (in Sekunden)
   */
  getStartTime(): number {
    return this.startTime;
  }
  
  /**
   * Gibt die Warmup-Endzeit zurück (in Sekunden)
   */
  getWarmupEndTime(): number {
    return this.warmupEndTime;
  }
  
  /**
   * Gibt die Simulations-Endzeit zurück (in Sekunden)
   */
  getSimulationEndTime(): number {
    return this.simulationEndTime;
  }
  
  /**
   * Prüft ob noch in Warmup-Phase
   */
  isInWarmup(): boolean {
    return this.currentTime < this.warmupEndTime;
  }
  
  /**
   * Prüft ob Simulation beendet ist
   */
  isFinished(): boolean {
    return this.currentTime >= this.simulationEndTime;
  }
  
  /**
   * Gibt die verbleibende Zeit zurück (in Sekunden)
   */
  getRemainingTime(): number {
    return Math.max(0, this.simulationEndTime - this.currentTime);
  }
  
  /**
   * Gibt die verstrichene Zeit seit Start zurück (in Sekunden)
   */
  getElapsedTime(): number {
    return this.currentTime - this.startTime;
  }
  
  /**
   * Gibt die verstrichene Zeit seit Warmup-Ende zurück (in Sekunden)
   */
  getActiveTime(): number {
    if (this.isInWarmup()) {
      return 0;
    }
    return this.currentTime - this.warmupEndTime;
  }
  
  /**
   * Gibt den Fortschritt zurück (0.0 - 1.0)
   * 
   * Während Warmup: 0
   * Nach Warmup: Linear von 0 bis 1
   */
  getProgress(): number {
    if (this.isInWarmup()) {
      return 0;
    }
    
    const activeTime = this.getActiveTime();
    const totalActiveTime = this.simulationEndTime - this.warmupEndTime;
    
    if (totalActiveTime <= 0) {
      return 1;
    }
    
    return Math.min(1, activeTime / totalActiveTime);
  }
  
  /**
   * Gibt den Fortschritt inkl. Warmup zurück (0.0 - 1.0)
   */
  getTotalProgress(): number {
    const elapsed = this.getElapsedTime();
    const total = this.simulationEndTime - this.startTime;
    
    if (total <= 0) {
      return 1;
    }
    
    return Math.min(1, elapsed / total);
  }
  
  /**
   * Formatiert die aktuelle Zeit als lesbarer String
   */
  formatCurrent(): string {
    return TimeUtils.formatDuration(this.currentTime);
  }
  
  /**
   * Formatiert eine gegebene Zeit (in Sekunden)
   */
  format(seconds: number): string {
    return TimeUtils.formatDuration(seconds);
  }
  
  /**
   * Gibt Fortschritt als Prozent-String zurück
   */
  getProgressString(): string {
    return `${(this.getProgress() * 100).toFixed(1)}%`;
  }
  
  /**
   * Gibt vollständige Status-Informationen zurück
   */
  getStatus(): ClockStatus {
    return {
      currentTime: this.currentTime,
      startTime: this.startTime,
      warmupEndTime: this.warmupEndTime,
      simulationEndTime: this.simulationEndTime,
      elapsedTime: this.getElapsedTime(),
      remainingTime: this.getRemainingTime(),
      activeTime: this.getActiveTime(),
      progress: this.getProgress(),
      totalProgress: this.getTotalProgress(),
      isInWarmup: this.isInWarmup(),
      isFinished: this.isFinished(),
      formattedTime: this.formatCurrent(),
      progressString: this.getProgressString()
    };
  }
  
  /**
   * Reset der Clock auf Startzeit
   */
  reset(): void {
    this.currentTime = this.startTime;
    console.log(`Clock reset to ${this.formatCurrent()}`);
  }
  
  /**
   * Erweitert die Simulationszeit um zusätzliche Sekunden
   */
  extend(additionalSeconds: number): void {
    if (additionalSeconds <= 0) {
      throw new Error('Additional time must be positive');
    }
    
    const oldEndTime = this.simulationEndTime;
    this.simulationEndTime += additionalSeconds;
    
    console.log(`Simulation extended from ${TimeUtils.formatDuration(oldEndTime)} to ${TimeUtils.formatDuration(this.simulationEndTime)}`);
  }
  
  /**
   * Gibt an ob eine bestimmte Zeit erreicht wurde
   */
  hasReached(targetTime: number): boolean {
    return this.currentTime >= targetTime;
  }
  
  /**
   * Gibt an wie lange bis zu einer bestimmten Zeit (in Sekunden)
   */
  timeUntil(targetTime: number): number {
    return Math.max(0, targetTime - this.currentTime);
  }
  
  /**
   * Gibt an ob eine bestimmte Zeitspanne vergangen ist
   */
  hasElapsed(duration: number): boolean {
    return this.getElapsedTime() >= duration;
  }
  
  /**
   * Konvertiert Real-Time-Timestamp zu Simulation-Time
   * 
   * @deprecated Für Migration von alten Millisekunden-Daten
   */
  static fromMilliseconds(milliseconds: number): number {
    return TimeUtils.millisecondsToSeconds(milliseconds);
  }
  
  /**
   * Konvertiert Simulation-Time zu Real-Time-Timestamp
   * 
   * @deprecated Für Kompatibilität mit externen APIs
   */
  static toMilliseconds(seconds: number): number {
    return TimeUtils.secondsToMilliseconds(seconds);
  }
  
  /**
   * Erstellt Clock aus TimeConfig
   */
  static fromConfig(config: {
    runDuration: number;
    warmupPeriod?: number;
    startTime?: number;
  }): Clock {
    return new Clock(
      config.startTime || 0,
      config.runDuration,
      config.warmupPeriod || 0
    );
  }
}

/**
 * Clock Status Interface
 */
export interface ClockStatus {
  currentTime: number;        // Sekunden
  startTime: number;          // Sekunden
  warmupEndTime: number;      // Sekunden
  simulationEndTime: number;  // Sekunden
  elapsedTime: number;        // Sekunden
  remainingTime: number;      // Sekunden
  activeTime: number;         // Sekunden (ohne Warmup)
  progress: number;           // 0.0 - 1.0
  totalProgress: number;      // 0.0 - 1.0 (inkl. Warmup)
  isInWarmup: boolean;
  isFinished: boolean;
  formattedTime: string;
  progressString: string;
}
