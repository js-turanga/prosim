/**
 * Factory für Wahrscheinlichkeitsverteilungen
 * 
 * Erstellt Distribution-Objekte aus Konfiguration.
 */

import { TimeDistribution, DistributionType, DeterministicParameters, UniformParameters, NormalParameters, ExponentialParameters, TriangularParameters, LogNormalParameters, DiscreteParameters } from '../types/distribution.types';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
import { DistributionSampler } from './DistributionSampler';
import { DeterministicDistribution } from './DeterministicDistribution';
import { UniformDistribution } from './UniformDistribution';
import { NormalDistribution } from './NormalDistribution';
import { ExponentialDistribution } from './ExponentialDistribution';
import { TriangularDistribution } from './TriangularDistribution';
import { LogNormalDistribution } from './LogNormalDistribution';
import { DiscreteDistribution } from './DiscreteDistribution';

export class DistributionFactory {
  /**
   * Erstellt eine Distribution aus Konfiguration
   * @param config TimeDistribution-Konfiguration
   * @param rng Random Number Generator
   * @returns DistributionSampler-Instanz
   */
  static create(
    config: TimeDistribution,
    rng: RandomNumberGenerator
  ): DistributionSampler {
    switch (config.distributionType) {
      case DistributionType.DETERMINISTIC: {
        const params = config.parameters as DeterministicParameters;
        return new DeterministicDistribution(rng, params.value);
      }
      
      case DistributionType.UNIFORM: {
        const params = config.parameters as UniformParameters;
        return new UniformDistribution(rng, params.min, params.max);
      }
      
      case DistributionType.NORMAL: {
        const params = config.parameters as NormalParameters;
        return new NormalDistribution(rng, params.mean, params.stddev);
      }
      
      case DistributionType.EXPONENTIAL: {
        const params = config.parameters as ExponentialParameters;
        return new ExponentialDistribution(rng, params.lambda);
      }
      
      case DistributionType.TRIANGULAR: {
        const params = config.parameters as TriangularParameters;
        return new TriangularDistribution(rng, params.min, params.mode, params.max);
      }
      
      case DistributionType.LOGNORMAL: {
        const params = config.parameters as LogNormalParameters;
        return new LogNormalDistribution(rng, params.mean, params.stddev);
      }
      
      case DistributionType.DISCRETE: {
        const params = config.parameters as DiscreteParameters;
        return new DiscreteDistribution(rng, params.values, params.probabilities);
      }
      
      default:
        throw new Error(`Unknown distribution type: ${config.distributionType}`);
    }
  }
  
  /**
   * Erstellt mehrere Distributions
   * @param configs Array von Konfigurationen
   * @param rng Random Number Generator
   * @returns Array von DistributionSampler-Instanzen
   */
  static createMultiple(
    configs: TimeDistribution[],
    rng: RandomNumberGenerator
  ): DistributionSampler[] {
    return configs.map(config => this.create(config, rng));
  }
  
  /**
   * Validiert eine Distribution-Konfiguration
   * @param config TimeDistribution-Konfiguration
   * @returns true wenn valide
   * @throws Error wenn invalide
   */
  static validate(config: TimeDistribution): boolean {
    try {
      // Erstelle temporären RNG nur für Validierung
      const tempRng = new RandomNumberGenerator(42);
      this.create(config, tempRng);
      return true;
    } catch (error) {
      throw new Error(`Invalid distribution configuration: ${error}`);
    }
  }
}
