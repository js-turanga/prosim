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
export declare class Clock {
    private currentTime;
    private startTime;
    private warmupEndTime;
    private simulationEndTime;
    /**
     * Erstellt eine neue Clock
     *
     * @param startTime - Startzeit in Sekunden (normalerweise 0)
     * @param runDuration - Laufzeit in Sekunden
     * @param warmupPeriod - Warmup-Periode in Sekunden (optional)
     */
    constructor(startTime?: number, runDuration?: number, warmupPeriod?: number);
    /**
     * Setzt die aktuelle Zeit (in Sekunden)
     */
    setTime(time: number): void;
    /**
     * Gibt die aktuelle Zeit zurück (in Sekunden)
     */
    getTime(): number;
    /**
     * Gibt die Startzeit zurück (in Sekunden)
     */
    getStartTime(): number;
    /**
     * Gibt die Warmup-Endzeit zurück (in Sekunden)
     */
    getWarmupEndTime(): number;
    /**
     * Gibt die Simulations-Endzeit zurück (in Sekunden)
     */
    getSimulationEndTime(): number;
    /**
     * Prüft ob noch in Warmup-Phase
     */
    isInWarmup(): boolean;
    /**
     * Prüft ob Simulation beendet ist
     */
    isFinished(): boolean;
    /**
     * Gibt die verbleibende Zeit zurück (in Sekunden)
     */
    getRemainingTime(): number;
    /**
     * Gibt die verstrichene Zeit seit Start zurück (in Sekunden)
     */
    getElapsedTime(): number;
    /**
     * Gibt die verstrichene Zeit seit Warmup-Ende zurück (in Sekunden)
     */
    getActiveTime(): number;
    /**
     * Gibt den Fortschritt zurück (0.0 - 1.0)
     *
     * Während Warmup: 0
     * Nach Warmup: Linear von 0 bis 1
     */
    getProgress(): number;
    /**
     * Gibt den Fortschritt inkl. Warmup zurück (0.0 - 1.0)
     */
    getTotalProgress(): number;
    /**
     * Formatiert die aktuelle Zeit als lesbarer String
     */
    formatCurrent(): string;
    /**
     * Formatiert eine gegebene Zeit (in Sekunden)
     */
    format(seconds: number): string;
    /**
     * Gibt Fortschritt als Prozent-String zurück
     */
    getProgressString(): string;
    /**
     * Gibt vollständige Status-Informationen zurück
     */
    getStatus(): ClockStatus;
    /**
     * Reset der Clock auf Startzeit
     */
    reset(): void;
    /**
     * Erweitert die Simulationszeit um zusätzliche Sekunden
     */
    extend(additionalSeconds: number): void;
    /**
     * Gibt an ob eine bestimmte Zeit erreicht wurde
     */
    hasReached(targetTime: number): boolean;
    /**
     * Gibt an wie lange bis zu einer bestimmten Zeit (in Sekunden)
     */
    timeUntil(targetTime: number): number;
    /**
     * Gibt an ob eine bestimmte Zeitspanne vergangen ist
     */
    hasElapsed(duration: number): boolean;
    /**
     * Konvertiert Real-Time-Timestamp zu Simulation-Time
     *
     * @deprecated Für Migration von alten Millisekunden-Daten
     */
    static fromMilliseconds(milliseconds: number): number;
    /**
     * Konvertiert Simulation-Time zu Real-Time-Timestamp
     *
     * @deprecated Für Kompatibilität mit externen APIs
     */
    static toMilliseconds(seconds: number): number;
    /**
     * Erstellt Clock aus TimeConfig
     */
    static fromConfig(config: {
        runDuration: number;
        warmupPeriod?: number;
        startTime?: number;
    }): Clock;
}
/**
 * Clock Status Interface
 */
export interface ClockStatus {
    currentTime: number;
    startTime: number;
    warmupEndTime: number;
    simulationEndTime: number;
    elapsedTime: number;
    remainingTime: number;
    activeTime: number;
    progress: number;
    totalProgress: number;
    isInWarmup: boolean;
    isFinished: boolean;
    formattedTime: string;
    progressString: string;
}
//# sourceMappingURL=Clock.d.ts.map