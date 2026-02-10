/**
 * Gleichverteilung (Uniform Distribution)
 *
 * Jeder Wert zwischen min und max ist gleich wahrscheinlich.
 *
 * Eigenschaften:
 * - E[X] = (min + max) / 2
 * - Var[X] = (max - min)² / 12
 */
import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class UniformDistribution extends DistributionSampler {
    private readonly min;
    private readonly max;
    constructor(rng: RandomNumberGenerator, min: number, max: number);
    sample(): number;
    getMean(): number;
    getVariance(): number;
}
//# sourceMappingURL=UniformDistribution.d.ts.map