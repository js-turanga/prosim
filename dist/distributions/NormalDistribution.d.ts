/**
 * Normalverteilung (Gauß-Verteilung)
 *
 * Symmetrische Glockenkurve um den Mittelwert.
 *
 * Eigenschaften:
 * - E[X] = μ (mean)
 * - Var[X] = σ² (stddev²)
 * - Verwendet Box-Muller Transform
 *
 * Hinweis: Negative Werte werden auf 0 geklemmt (für Zeitverteilungen)
 */
import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class NormalDistribution extends DistributionSampler {
    private readonly mean;
    private readonly stddev;
    constructor(rng: RandomNumberGenerator, mean: number, stddev: number);
    sample(): number;
    getMean(): number;
    getVariance(): number;
}
//# sourceMappingURL=NormalDistribution.d.ts.map