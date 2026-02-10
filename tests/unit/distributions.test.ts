/**
 * Unit Tests für Wahrscheinlichkeitsverteilungen
 */

import { RandomNumberGenerator } from '../../src/utils/RandomNumberGenerator';
import { DeterministicDistribution } from '../../src/distributions/DeterministicDistribution';
import { UniformDistribution } from '../../src/distributions/UniformDistribution';
import { NormalDistribution } from '../../src/distributions/NormalDistribution';
import { ExponentialDistribution } from '../../src/distributions/ExponentialDistribution';
import { TriangularDistribution } from '../../src/distributions/TriangularDistribution';
import { LogNormalDistribution } from '../../src/distributions/LogNormalDistribution';
import { DiscreteDistribution } from '../../src/distributions/DiscreteDistribution';

describe('Distributions', () => {
  let rng: RandomNumberGenerator;
  
  beforeEach(() => {
    rng = new RandomNumberGenerator(42); // Fixed seed for reproducibility
  });
  
  describe('DeterministicDistribution', () => {
    it('should always return the same value', () => {
      const dist = new DeterministicDistribution(rng, 100);
      
      for (let i = 0; i < 10; i++) {
        expect(dist.sample()).toBe(100);
      }
    });
    
    it('should have zero variance', () => {
      const dist = new DeterministicDistribution(rng, 100);
      
      expect(dist.getMean()).toBe(100);
      expect(dist.getVariance()).toBe(0);
      expect(dist.getStdDev()).toBe(0);
      expect(dist.getCV()).toBe(0);
    });
    
    it('should throw error for negative value', () => {
      expect(() => new DeterministicDistribution(rng, -10)).toThrow();
    });
  });
  
  describe('UniformDistribution', () => {
    it('should generate values between min and max', () => {
      const dist = new UniformDistribution(rng, 10, 20);
      const samples = dist.sampleMultiple(1000);
      
      for (const sample of samples) {
        expect(sample).toBeGreaterThanOrEqual(10);
        expect(sample).toBeLessThan(20);
      }
    });
    
    it('should have correct mean', () => {
      const dist = new UniformDistribution(rng, 10, 20);
      const samples = dist.sampleMultiple(10000);
      const empiricalMean = samples.reduce((a, b) => a + b) / samples.length;
      
      expect(empiricalMean).toBeCloseTo(dist.getMean(), 0);
      expect(dist.getMean()).toBe(15); // (10 + 20) / 2
    });
    
    it('should have correct variance', () => {
      const dist = new UniformDistribution(rng, 10, 20);
      const expectedVariance = ((20 - 10) ** 2) / 12;
      
      expect(dist.getVariance()).toBeCloseTo(expectedVariance, 5);
    });
    
    it('should throw error for invalid range', () => {
      expect(() => new UniformDistribution(rng, 20, 10)).toThrow();
      expect(() => new UniformDistribution(rng, -5, 10)).toThrow();
    });
  });
  
  describe('NormalDistribution', () => {
    it('should generate values around mean', () => {
      const dist = new NormalDistribution(rng, 100, 10);
      const samples = dist.sampleMultiple(10000);
      const empiricalMean = samples.reduce((a, b) => a + b) / samples.length;
      
      expect(empiricalMean).toBeCloseTo(100, 0); // Within 1 unit
    });
    
    it('should have correct mean and variance', () => {
      const dist = new NormalDistribution(rng, 100, 10);
      
      expect(dist.getMean()).toBe(100);
      expect(dist.getVariance()).toBe(100); // 10^2
    });
    
    it('should clamp negative values to 0', () => {
      const dist = new NormalDistribution(rng, 5, 10); // Small mean, high variance
      const samples = dist.sampleMultiple(1000);
      
      for (const sample of samples) {
        expect(sample).toBeGreaterThanOrEqual(0);
      }
    });
    
    it('should throw error for invalid parameters', () => {
      expect(() => new NormalDistribution(rng, -10, 5)).toThrow();
      expect(() => new NormalDistribution(rng, 100, -5)).toThrow();
      expect(() => new NormalDistribution(rng, 100, 0)).toThrow();
    });
  });
  
  describe('ExponentialDistribution', () => {
    it('should generate non-negative values', () => {
      const lambda = 0.1;
      const dist = new ExponentialDistribution(rng, lambda);
      const samples = dist.sampleMultiple(1000);
      
      for (const sample of samples) {
        expect(sample).toBeGreaterThanOrEqual(0);
      }
    });
    
    it('should have correct mean', () => {
      const lambda = 0.1;
      const dist = new ExponentialDistribution(rng, lambda);
      const samples = dist.sampleMultiple(100000);
      const empiricalMean = samples.reduce((a, b) => a + b) / samples.length;
      
      expect(empiricalMean).toBeCloseTo(1 / lambda, 0);
      expect(dist.getMean()).toBe(1 / lambda);
    });
    
    it('should convert arrivals per hour correctly', () => {
      const arrivalsPerHour = 10;
      const lambda = ExponentialDistribution.fromArrivalsPerHour(arrivalsPerHour);
      
      expect(lambda).toBeCloseTo(10 / 3600000, 10);
    });
    
    it('should throw error for non-positive lambda', () => {
      expect(() => new ExponentialDistribution(rng, 0)).toThrow();
      expect(() => new ExponentialDistribution(rng, -0.1)).toThrow();
    });
  });
  
  describe('TriangularDistribution', () => {
    it('should generate values between min and max', () => {
      const dist = new TriangularDistribution(rng, 10, 20, 30);
      const samples = dist.sampleMultiple(1000);
      
      for (const sample of samples) {
        expect(sample).toBeGreaterThanOrEqual(10);
        expect(sample).toBeLessThanOrEqual(30);
      }
    });
    
    it('should have correct mean', () => {
      const dist = new TriangularDistribution(rng, 10, 20, 30);
      const expectedMean = (10 + 20 + 30) / 3;
      
      expect(dist.getMean()).toBeCloseTo(expectedMean, 5);
    });
    
    it('should throw error for invalid parameters', () => {
      expect(() => new TriangularDistribution(rng, -5, 10, 20)).toThrow();
      expect(() => new TriangularDistribution(rng, 10, 5, 20)).toThrow();
      expect(() => new TriangularDistribution(rng, 10, 25, 20)).toThrow();
    });
  });
  
  describe('LogNormalDistribution', () => {
    it('should generate only positive values', () => {
      const dist = new LogNormalDistribution(rng, 2, 0.5);
      const samples = dist.sampleMultiple(1000);
      
      for (const sample of samples) {
        expect(sample).toBeGreaterThan(0);
      }
    });
    
    it('should have right-skewed distribution', () => {
      const dist = new LogNormalDistribution(rng, 2, 1);
      const samples = dist.sampleMultiple(10000);
      
      const mean = samples.reduce((a, b) => a + b) / samples.length;
      const median = samples.sort((a, b) => a - b)[5000]!;
      
      // LogNormal is right-skewed: mean > median
      expect(mean).toBeGreaterThan(median);
    });
    
    it('should convert from mean and variance correctly', () => {
      const desiredMean = 100;
      const desiredVariance = 400;
      
      const [mu, sigma] = LogNormalDistribution.fromMeanAndVariance(desiredMean, desiredVariance);
      const dist = new LogNormalDistribution(rng, mu, sigma);
      
      expect(dist.getMean()).toBeCloseTo(desiredMean, 0);
      expect(dist.getVariance()).toBeCloseTo(desiredVariance, 0);
    });
    
    it('should throw error for invalid parameters', () => {
      expect(() => new LogNormalDistribution(rng, 2, -0.5)).toThrow();
      expect(() => new LogNormalDistribution(rng, 2, 0)).toThrow();
    });
  });
  
  describe('DiscreteDistribution', () => {
    it('should only return specified values', () => {
      const values = [10, 20, 30];
      const probabilities = [0.2, 0.5, 0.3];
      const dist = new DiscreteDistribution(rng, values, probabilities);
      
      const samples = dist.sampleMultiple(1000);
      
      for (const sample of samples) {
        expect(values).toContain(sample);
      }
    });
    
    it('should respect probabilities', () => {
      const values = [10, 20, 30];
      const probabilities = [0.2, 0.5, 0.3];
      const dist = new DiscreteDistribution(rng, values, probabilities);
      
      const samples = dist.sampleMultiple(10000);
      const counts = new Map<number, number>();
      
      for (const sample of samples) {
        counts.set(sample, (counts.get(sample) || 0) + 1);
      }
      
      // Check empirical probabilities are close to specified
      expect(counts.get(10)! / 10000).toBeCloseTo(0.2, 1);
      expect(counts.get(20)! / 10000).toBeCloseTo(0.5, 1);
      expect(counts.get(30)! / 10000).toBeCloseTo(0.3, 1);
    });
    
    it('should have correct mean', () => {
      const values = [10, 20, 30];
      const probabilities = [0.2, 0.5, 0.3];
      const dist = new DiscreteDistribution(rng, values, probabilities);
      
      const expectedMean = 10 * 0.2 + 20 * 0.5 + 30 * 0.3;
      expect(dist.getMean()).toBeCloseTo(expectedMean, 5);
    });
    
    it('should throw error for mismatched arrays', () => {
      expect(() => new DiscreteDistribution(rng, [10, 20], [0.3, 0.4, 0.3])).toThrow();
    });
    
    it('should throw error if probabilities do not sum to 1', () => {
      expect(() => new DiscreteDistribution(rng, [10, 20], [0.3, 0.4])).toThrow();
    });
    
    it('should throw error for negative values', () => {
      expect(() => new DiscreteDistribution(rng, [-10, 20], [0.5, 0.5])).toThrow();
    });
  });
});
