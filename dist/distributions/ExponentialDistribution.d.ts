/**
 * Exponentialverteilung
 *
 * Memoryless-Eigenschaft: P(X > s+t | X > s) = P(X > t)
 *
 * Eigenschaften:
 * - E[X] = 1/λ
 * - Var[X] = 1/λ²
 * - Verwendet Inverse Transform Method
 *
 * Verwendung:
 * - Inter-Arrival Times (Poisson Process)
 * - Service Times in M/M/c Queues
 * - Failure Times
 */
import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class ExponentialDistribution extends DistributionSampler {
    private readonly lambda;
    constructor(rng: RandomNumberGenerator, lambda: number);
    sample(): number;
    getMean(): number;
    getVariance(): number;
    /**
     * Hilfsmethode: Konvertiert Arrivals pro Stunde zu Lambda (per ms)
     * @param arrivalsPerHour Anzahl Arrivals pro Stunde
     * @returns Lambda (Rate pro Millisekunde)
     */
    static fromArrivalsPerHour(arrivalsPerHour: number): number;
}
//# sourceMappingURL=ExponentialDistribution.d.ts.map