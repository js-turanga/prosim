"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Clock = void 0;
const TimeUtils_1 = require("../utils/TimeUtils");
class Clock {
    currentTime = 0; // Sekunden
    startTime = 0; // Sekunden
    warmupEndTime = 0; // Sekunden
    simulationEndTime = 0; // Sekunden
    /**
     * Erstellt eine neue Clock
     *
     * @param startTime - Startzeit in Sekunden (normalerweise 0)
     * @param runDuration - Laufzeit in Sekunden
     * @param warmupPeriod - Warmup-Periode in Sekunden (optional)
     */
    constructor(startTime = 0, runDuration = 3600, warmupPeriod = 0) {
        this.startTime = startTime;
        this.currentTime = startTime;
        this.warmupEndTime = startTime + warmupPeriod;
        this.simulationEndTime = startTime + warmupPeriod + runDuration;
        console.log('Clock initialized:');
        console.log(`  Start Time: ${TimeUtils_1.TimeUtils.formatDuration(this.startTime)}`);
        console.log(`  Warmup End: ${TimeUtils_1.TimeUtils.formatDuration(this.warmupEndTime)}`);
        console.log(`  Simulation End: ${TimeUtils_1.TimeUtils.formatDuration(this.simulationEndTime)}`);
    }
    /**
     * Setzt die aktuelle Zeit (in Sekunden)
     */
    setTime(time) {
        if (time < this.currentTime) {
            console.warn(`Warning: Time moving backwards! ${this.currentTime}s -> ${time}s`);
        }
        this.currentTime = time;
    }
    /**
     * Gibt die aktuelle Zeit zurück (in Sekunden)
     */
    getTime() {
        return this.currentTime;
    }
    /**
     * Gibt die Startzeit zurück (in Sekunden)
     */
    getStartTime() {
        return this.startTime;
    }
    /**
     * Gibt die Warmup-Endzeit zurück (in Sekunden)
     */
    getWarmupEndTime() {
        return this.warmupEndTime;
    }
    /**
     * Gibt die Simulations-Endzeit zurück (in Sekunden)
     */
    getSimulationEndTime() {
        return this.simulationEndTime;
    }
    /**
     * Prüft ob noch in Warmup-Phase
     */
    isInWarmup() {
        return this.currentTime < this.warmupEndTime;
    }
    /**
     * Prüft ob Simulation beendet ist
     */
    isFinished() {
        return this.currentTime >= this.simulationEndTime;
    }
    /**
     * Gibt die verbleibende Zeit zurück (in Sekunden)
     */
    getRemainingTime() {
        return Math.max(0, this.simulationEndTime - this.currentTime);
    }
    /**
     * Gibt die verstrichene Zeit seit Start zurück (in Sekunden)
     */
    getElapsedTime() {
        return this.currentTime - this.startTime;
    }
    /**
     * Gibt die verstrichene Zeit seit Warmup-Ende zurück (in Sekunden)
     */
    getActiveTime() {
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
    getProgress() {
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
    getTotalProgress() {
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
    formatCurrent() {
        return TimeUtils_1.TimeUtils.formatDuration(this.currentTime);
    }
    /**
     * Formatiert eine gegebene Zeit (in Sekunden)
     */
    format(seconds) {
        return TimeUtils_1.TimeUtils.formatDuration(seconds);
    }
    /**
     * Gibt Fortschritt als Prozent-String zurück
     */
    getProgressString() {
        return `${(this.getProgress() * 100).toFixed(1)}%`;
    }
    /**
     * Gibt vollständige Status-Informationen zurück
     */
    getStatus() {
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
    reset() {
        this.currentTime = this.startTime;
        console.log(`Clock reset to ${this.formatCurrent()}`);
    }
    /**
     * Erweitert die Simulationszeit um zusätzliche Sekunden
     */
    extend(additionalSeconds) {
        if (additionalSeconds <= 0) {
            throw new Error('Additional time must be positive');
        }
        const oldEndTime = this.simulationEndTime;
        this.simulationEndTime += additionalSeconds;
        console.log(`Simulation extended from ${TimeUtils_1.TimeUtils.formatDuration(oldEndTime)} to ${TimeUtils_1.TimeUtils.formatDuration(this.simulationEndTime)}`);
    }
    /**
     * Gibt an ob eine bestimmte Zeit erreicht wurde
     */
    hasReached(targetTime) {
        return this.currentTime >= targetTime;
    }
    /**
     * Gibt an wie lange bis zu einer bestimmten Zeit (in Sekunden)
     */
    timeUntil(targetTime) {
        return Math.max(0, targetTime - this.currentTime);
    }
    /**
     * Gibt an ob eine bestimmte Zeitspanne vergangen ist
     */
    hasElapsed(duration) {
        return this.getElapsedTime() >= duration;
    }
    /**
     * Konvertiert Real-Time-Timestamp zu Simulation-Time
     *
     * @deprecated Für Migration von alten Millisekunden-Daten
     */
    static fromMilliseconds(milliseconds) {
        return TimeUtils_1.TimeUtils.millisecondsToSeconds(milliseconds);
    }
    /**
     * Konvertiert Simulation-Time zu Real-Time-Timestamp
     *
     * @deprecated Für Kompatibilität mit externen APIs
     */
    static toMilliseconds(seconds) {
        return TimeUtils_1.TimeUtils.secondsToMilliseconds(seconds);
    }
    /**
     * Erstellt Clock aus TimeConfig
     */
    static fromConfig(config) {
        return new Clock(config.startTime || 0, config.runDuration, config.warmupPeriod || 0);
    }
}
exports.Clock = Clock;
//# sourceMappingURL=Clock.js.map