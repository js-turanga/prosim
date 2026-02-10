/**
 * Basis-Klasse für alle Wahrscheinlichkeitsverteilungen
 */
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
import { DistributionMoments } from '../types/distribution.types';
export declare abstract class DistributionSampler {
    protected rng: RandomNumberGenerator;
    constructor(rng: RandomNumberGenerator);
    /**
     * Generiert eine Zufallsstichprobe aus der Verteilung
     * @returns Sample-Wert
     */
    abstract sample(): number;
    /**
     * Berechnet den Erwartungswert der Verteilung
     * @returns Erwartungswert E[X]
     */
    abstract getMean(): number;
    /**
     * Berechnet die Varianz der Verteilung
     * @returns Varianz Var[X]
     */
    abstract getVariance(): number;
    /**
     * Berechnet die Standardabweichung
     * @returns Standardabweichung σ
     */
    getStdDev(): number;
    /**
     * Berechnet den Variationskoeffizienten
     * @returns CV = σ/μ
     */
    getCV(): number;
    /**
     * Gibt alle statistischen Momente zurück
     * @returns Statistische Momente
     */
    getMoments(): DistributionMoments;
    /**
     * Generiert mehrere Samples
     * @param count Anzahl der Samples
     * @returns Array von Samples
     */
    sampleMultiple(count: number): number[];
}
//# sourceMappingURL=DistributionSampler.d.ts.map