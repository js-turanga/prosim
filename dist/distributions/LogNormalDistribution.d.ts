/**
 * Log-Normalverteilung
 *
 * Rechtsschiefe Verteilung (long tail).
 * Wenn ln(X) normalverteilt ist, dann ist X log-normalverteilt.
 *
 * Eigenschaften:
 * - E[X] = exp(μ + σ²/2)
 * - Var[X] = [exp(σ²) - 1] * exp(2μ + σ²)
 * - Nur positive Werte
 *
 * Verwendung:
 * - Software Development Times
 * - Prozesse mit multiplikativen Effekten
 * - Hohe Variabilität mit long tail
 */
import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class LogNormalDistribution extends DistributionSampler {
    private readonly mu;
    private readonly sigma;
    constructor(rng: RandomNumberGenerator, mu: number, // μ - mean des zugrunde liegenden Normal
    sigma: number);
    sample(): number;
    getMean(): number;
    getVariance(): number;
    /**
     * Hilfsmethode: Erstellt LogNormal aus gewünschtem Mittelwert und Varianz
     * @param desiredMean Gewünschter Mittelwert
     * @param desiredVariance Gewünschte Varianz
     * @returns [μ, σ] Parameter für LogNormal
     */
    static fromMeanAndVariance(desiredMean: number, desiredVariance: number): [number, number];
}
//# sourceMappingURL=LogNormalDistribution.d.ts.map