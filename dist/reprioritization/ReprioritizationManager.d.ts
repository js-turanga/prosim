/**
 * Reprioritization Manager v2.0
 *
 * Verwaltet dynamische Repriorisierung von Entities in Queues.
 *
 * WICHTIG: Alle Zeitwerte in SEKUNDEN
 *
 * Unterstützte Algorithmen:
 * - WEIGHTED_SCORE: Gewichtete Faktoren
 * - CRITICAL_RATIO: (Due - Now) / Processing Time
 * - EDD: Earliest Due Date
 * - SLACK: Due - Now - Processing Time
 * - WSPT: Weighted Shortest Processing Time
 * - ATC: Apparent Tardiness Cost
 * - CUSTOM: Benutzerdefiniert
 */
import { ReprioritizationPolicy, ReprioritizationAlgorithm, ReprioritizationTrigger, ReprioritizationTriggerType, ReprioritizationStatistics, PriorityChangeReason } from '../types/reprioritization.types';
import { Queue } from '../queues/Queue';
export declare class ReprioritizationManager {
    private policy?;
    private lastReprioritizationTime;
    private totalReprioritizations;
    private entitiesAffected;
    private totalPriorityChange;
    constructor(policy?: ReprioritizationPolicy);
    /**
     * Prüft ob Repriorisierung aktiviert ist
     */
    isEnabled(): boolean;
    /**
     * Evaluiert ob Trigger eine Repriorisierung auslösen soll
     */
    shouldReprioritize(trigger: ReprioritizationTrigger, queue: Queue, currentTime: number): boolean;
    /**
     * Prüft Throttling
     */
    private checkThrottling;
    /**
     * Evaluiert Trigger
     */
    private evaluateTrigger;
    /**
     * Prüft auf exzessive Wartezeit
     */
    private hasExcessiveWaitTime;
    /**
     * Prüft auf SLA-Proximity
     */
    private hasSLAProximity;
    /**
     * Führt Repriorisierung aus
     */
    reprioritize(queue: Queue, currentTime: number): number;
    /**
     * Berechnet neue Priorität basierend auf Algorithmus
     */
    private calculatePriority;
    /**
     * WEIGHTED_SCORE: Gewichtete Faktoren
     */
    private calculateWeightedScore;
    /**
     * CRITICAL_RATIO: (Due - Now) / Processing Time
     */
    private calculateCriticalRatio;
    /**
     * EDD: Earliest Due Date
     *
     * Kontinuierliche Berechnung: Je früher die Due Date, desto höher die Priorität
     * Verwendet logarithmische Skalierung für bessere Differenzierung
     */
    private calculateEDD;
    /**
     * SLACK: Due - Now - Processing Time
     */
    private calculateSlack;
    /**
     * WSPT: Weighted Shortest Processing Time
     */
    private calculateWSPT;
    /**
     * ATC: Apparent Tardiness Cost
     */
    private calculateATC;
    /**
     * Gibt Statistiken zurück
     */
    getStatistics(): ReprioritizationStatistics;
    /**
     * Reset Statistiken
     */
    resetStatistics(): void;
}
export { ReprioritizationPolicy, ReprioritizationAlgorithm, ReprioritizationTrigger, ReprioritizationTriggerType, ReprioritizationStatistics, PriorityChangeReason };
//# sourceMappingURL=ReprioritizationManager.d.ts.map