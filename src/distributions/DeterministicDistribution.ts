/**
 * Deterministische Verteilung - konstanter Wert
 * 
 * Gibt immer denselben Wert zurück.
 * Verwendung: Feste Processing-Zeiten, Setup-Zeiten, etc.
 */

import { DistributionSampler } from './DistributionSampler';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';

export class DeterministicDistribution extends DistributionSampler {
  constructor(
    rng: RandomNumberGenerator,
    private readonly value: number
  ) {
    super(rng);
    
    if (value < 0) {
      throw new Error('Deterministic value must be non-negative');
    }
  }
  
  sample(): number {
    return this.value;
  }
  
  getMean(): number {
    return this.value;
  }
  
  override getVariance(): number {
    return 0;
  }
  
  override getStdDev(): number {
    return 0;
  }
  
  override getCV(): number {
    return 0;
  }
}
