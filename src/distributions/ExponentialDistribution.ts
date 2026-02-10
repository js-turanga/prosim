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

export class ExponentialDistribution extends DistributionSampler {
  constructor(
    rng: RandomNumberGenerator,
    private readonly lambda: number
  ) {
    super(rng);
    
    if (lambda <= 0) {
      throw new Error('Exponential lambda (rate) must be positive');
    }
  }
  
  sample(): number {
    // Inverse Transform Method: X = -ln(1-U) / λ
    const u = this.rng.random();
    return -Math.log(1 - u) / this.lambda;
  }
  
  getMean(): number {
    return 1 / this.lambda;
  }
  
  getVariance(): number {
    return 1 / (this.lambda * this.lambda);
  }
  
  /**
   * Hilfsmethode: Konvertiert Arrivals pro Stunde zu Lambda (per ms)
   * @param arrivalsPerHour Anzahl Arrivals pro Stunde
   * @returns Lambda (Rate pro Millisekunde)
   */
  static fromArrivalsPerHour(arrivalsPerHour: number): number {
    return arrivalsPerHour / 3600000; // 1 Stunde = 3,600,000 ms
  }
}
