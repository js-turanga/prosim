/**
 * Diskrete Verteilung
 *
 * Erlaubt nur bestimmte diskrete Werte mit zugehörigen Wahrscheinlichkeiten.
 *
 * Eigenschaften:
 * - E[X] = Σ(value[i] * probability[i])
 * - Var[X] = Σ(value[i]² * probability[i]) - E[X]²
 *
 * Verwendung:
 * - Kategorische Auswahlen
 * - Size Estimates (S/M/L)
 * - Priority Levels
 */
import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class DiscreteDistribution extends DistributionSampler {
    private readonly values;
    private readonly probabilities;
    private readonly cumulativeProbabilities;
    private readonly cachedMean;
    private readonly cachedVariance;
    constructor(rng: RandomNumberGenerator, values: number[], probabilities: number[]);
    sample(): number;
    private calculateMean;
    private calculateVariance;
    getMean(): number;
    getVariance(): number;
    /**
     * Gibt die Wahrscheinlichkeit eines bestimmten Wertes zurück
     */
    getProbability(value: number): number;
    /**
     * Gibt alle möglichen Werte zurück
     */
    getValues(): number[];
}
//# sourceMappingURL=DiscreteDistribution.d.ts.map