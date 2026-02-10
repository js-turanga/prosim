/**
 * Dreiecksverteilung (Triangular Distribution)
 *
 * Nützlich für 3-Punkt-Schätzungen (Best/Most Likely/Worst Case).
 *
 * Eigenschaften:
 * - E[X] = (min + mode + max) / 3
 * - Var[X] = (min² + mode² + max² - min*mode - min*max - mode*max) / 18
 * - Mode = wahrscheinlichster Wert
 *
 * Verwendung:
 * - Projektmanagement (PERT)
 * - Grobe Schätzungen mit Best/Likely/Worst Case
 */
import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class TriangularDistribution extends DistributionSampler {
    private readonly min;
    private readonly mode;
    private readonly max;
    private readonly fc;
    constructor(rng: RandomNumberGenerator, min: number, mode: number, max: number);
    sample(): number;
    getMean(): number;
    getVariance(): number;
}
//# sourceMappingURL=TriangularDistribution.d.ts.map