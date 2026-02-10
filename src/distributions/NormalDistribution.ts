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

export class NormalDistribution extends DistributionSampler {
  constructor(
    rng: RandomNumberGenerator,
    private readonly mean: number,
    private readonly stddev: number
  ) {
    super(rng);
    
    if (mean < 0) {
      throw new Error('Normal mean must be non-negative for time distributions');
    }
    if (stddev <= 0) {
      throw new Error('Normal stddev must be positive');
    }
  }
  
  sample(): number {
    // Box-Muller Transform
    const u1 = this.rng.random();
    const u2 = this.rng.random();
    
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    const value = this.mean + z0 * this.stddev;
    
    // Klemme negative Werte auf 0 (für Zeitverteilungen)
    return Math.max(0, value);
  }
  
  getMean(): number {
    return this.mean;
  }
  
  getVariance(): number {
    return this.stddev * this.stddev;
  }
}
