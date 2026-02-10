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

export class TriangularDistribution extends DistributionSampler {
  private readonly fc: number; // Cumulative probability at mode
  
  constructor(
    rng: RandomNumberGenerator,
    private readonly min: number,
    private readonly mode: number,
    private readonly max: number
  ) {
    super(rng);
    
    if (min < 0) {
      throw new Error('Triangular min must be non-negative');
    }
    if (mode < min || mode > max) {
      throw new Error('Triangular mode must be between min and max');
    }
    if (max <= min) {
      throw new Error('Triangular max must be greater than min');
    }
    
    // Vorberechnung für Effizienz
    this.fc = (mode - min) / (max - min);
  }
  
  sample(): number {
    const u = this.rng.random();
    
    if (u < this.fc) {
      // Aufsteigender Teil der Verteilung
      return this.min + Math.sqrt(u * (this.max - this.min) * (this.mode - this.min));
    } else {
      // Absteigender Teil der Verteilung
      return this.max - Math.sqrt((1 - u) * (this.max - this.min) * (this.max - this.mode));
    }
  }
  
  getMean(): number {
    return (this.min + this.mode + this.max) / 3;
  }
  
  getVariance(): number {
    const a = this.min;
    const b = this.mode;
    const c = this.max;
    
    return (a*a + b*b + c*c - a*b - a*c - b*c) / 18;
  }
}
