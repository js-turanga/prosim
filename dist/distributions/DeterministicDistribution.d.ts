/**
 * Deterministische Verteilung - konstanter Wert
 *
 * Gibt immer denselben Wert zurück.
 * Verwendung: Feste Processing-Zeiten, Setup-Zeiten, etc.
 */
import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class DeterministicDistribution extends DistributionSampler {
    private readonly value;
    constructor(rng: RandomNumberGenerator, value: number);
    sample(): number;
    getMean(): number;
    getVariance(): number;
    getStdDev(): number;
    getCV(): number;
}
//# sourceMappingURL=DeterministicDistribution.d.ts.map