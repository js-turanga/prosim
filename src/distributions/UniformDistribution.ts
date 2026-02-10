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

export class UniformDistribution extends DistributionSampler {
  constructor(
    rng: RandomNumberGenerator,
    private readonly min: number,
    private readonly max: number
  ) {
    super(rng);
    
    if (min < 0) {
      throw new Error('Uniform min must be non-negative');
    }
    if (max <= min) {
      throw new Error('Uniform max must be greater than min');
    }
  }
  
  sample(): number {
    return this.min + this.rng.random() * (this.max - this.min);
  }
  
  getMean(): number {
    return (this.min + this.max) / 2;
  }
  
  getVariance(): number {
    const range = this.max - this.min;
    return (range * range) / 12;
  }
}
