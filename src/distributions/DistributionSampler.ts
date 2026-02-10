/**
 * Basis-Klasse für alle Wahrscheinlichkeitsverteilungen
 */

import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
import { DistributionMoments } from '../types/distribution.types';

export abstract class DistributionSampler {
  constructor(protected rng: RandomNumberGenerator) {}
  
  /**
   * Generiert eine Zufallsstichprobe aus der Verteilung
   * @returns Sample-Wert
   */
  abstract sample(): number;
  
  /**
   * Berechnet den Erwartungswert der Verteilung
   * @returns Erwartungswert E[X]
   */
  abstract getMean(): number;
  
  /**
   * Berechnet die Varianz der Verteilung
   * @returns Varianz Var[X]
   */
  abstract getVariance(): number;
  
  /**
   * Berechnet die Standardabweichung
   * @returns Standardabweichung σ
   */
  getStdDev(): number {
    return Math.sqrt(this.getVariance());
  }
   
  /**
   * Berechnet den Variationskoeffizienten
   * @returns CV = σ/μ
   */
  getCV(): number {
    const mean = this.getMean();
    return mean !== 0 ? this.getStdDev() / mean : 0;
  }
  
  /**
   * Gibt alle statistischen Momente zurück
   * @returns Statistische Momente
   */
  getMoments(): DistributionMoments {
    const mean = this.getMean();
    const variance = this.getVariance();
    const stddev = Math.sqrt(variance);
    const cv = mean !== 0 ? stddev / mean : 0;
    
    return {
      mean,
      variance,
      stddev,
      cv
    };
  }
  
  /**
   * Generiert mehrere Samples
   * @param count Anzahl der Samples
   * @returns Array von Samples
   */
  sampleMultiple(count: number): number[] {
    const samples: number[] = [];
    for (let i = 0; i < count; i++) {
      samples.push(this.sample());
    }
    return samples;
  }
}
