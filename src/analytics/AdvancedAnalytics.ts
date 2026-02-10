/**
 * Advanced Analytics
 * 
 * Erweiterte statistische Analysen für Simulationsergebnisse:
 * - Statistical Process Control (SPC)
 * - Regression Analysis
 * - Confidence Intervals
 * - Hypothesis Testing
 * 
 * HINWEIS: Zeiteinheit ist SEKUNDEN (nicht Millisekunden)
 */

import { SimulationResults } from '../types/all-types';

export class AdvancedAnalytics {
  /**
   * Statistical Process Control (SPC) Analyse
   */
  static calculateSPC(
    dataPoints: number[],
    targetValue?: number
  ): SPCResult {
    const n = dataPoints.length;
    
    if (n === 0) {
      throw new Error('No data points provided');
    }
    
    // Mittelwert (Center Line)
    const mean = dataPoints.reduce((sum, val) => sum + val, 0) / n;
    
    // Standardabweichung
    const variance = dataPoints.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
    const stdDev = Math.sqrt(variance);
    
    // Control Limits (3-Sigma)
    const upperControlLimit = mean + 3 * stdDev;
    const lowerControlLimit = Math.max(0, mean - 3 * stdDev);
    
    // Warning Limits (2-Sigma)
    const upperWarningLimit = mean + 2 * stdDev;
    const lowerWarningLimit = Math.max(0, mean - 2 * stdDev);
    
    // Out-of-Control Points
    const outOfControlPoints = dataPoints
      .map((val, idx) => ({ index: idx, value: val }))
      .filter(p => p.value > upperControlLimit || p.value < lowerControlLimit);
    
    // Warning Points
    const warningPoints = dataPoints
      .map((val, idx) => ({ index: idx, value: val }))
      .filter(p => 
        (p.value > upperWarningLimit && p.value <= upperControlLimit) ||
        (p.value < lowerWarningLimit && p.value >= lowerControlLimit)
      );
    
    // Process Capability (falls Target gegeben)
    let processCapability: ProcessCapability | undefined;
    if (targetValue !== undefined && stdDev > 0) {
      const cp = (upperControlLimit - lowerControlLimit) / (6 * stdDev);
      const cpk = Math.min(
        (upperControlLimit - mean) / (3 * stdDev),
        (mean - lowerControlLimit) / (3 * stdDev)
      );
      
      processCapability = {
        cp,
        cpk,
        interpretation: this.interpretCpk(cpk)
      };
    }
    
    // Trend Detection (Western Electric Rules)
    const trends = this.detectTrends(dataPoints, mean, stdDev);
    
    return {
      mean,
      stdDev,
      variance,
      upperControlLimit,
      lowerControlLimit,
      upperWarningLimit,
      lowerWarningLimit,
      outOfControlPoints,
      warningPoints,
      processCapability,
      trends,
      isInControl: outOfControlPoints.length === 0 && trends.length === 0
    };
  }
  
  /**
   * Detectiert Trends nach Western Electric Rules
   */
  private static detectTrends(
    data: number[],
    mean: number,
    stdDev: number
  ): Trend[] {
    const trends: Trend[] = [];
    
    if (stdDev === 0) return trends;
    
    // Rule 2: 2 von 3 aufeinanderfolgenden Punkten > 2σ
    for (let i = 2; i < data.length; i++) {
      const window = data.slice(i - 2, i + 1);
      const beyond2Sigma = window.filter(v => 
        Math.abs(v - mean) > 2 * stdDev
      ).length;
      
      if (beyond2Sigma >= 2) {
        trends.push({
          type: 'RULE_2',
          startIndex: i - 2,
          endIndex: i,
          description: '2 of 3 points beyond 2σ'
        });
      }
    }
    
    // Rule 3: 4 von 5 aufeinanderfolgenden Punkten > 1σ
    for (let i = 4; i < data.length; i++) {
      const window = data.slice(i - 4, i + 1);
      const beyond1Sigma = window.filter(v => 
        Math.abs(v - mean) > stdDev
      ).length;
      
      if (beyond1Sigma >= 4) {
        trends.push({
          type: 'RULE_3',
          startIndex: i - 4,
          endIndex: i,
          description: '4 of 5 points beyond 1σ'
        });
      }
    }
    
    // Rule 4: 8 aufeinanderfolgende Punkte auf einer Seite
    for (let i = 7; i < data.length; i++) {
      const window = data.slice(i - 7, i + 1);
      const allAbove = window.every(v => v > mean);
      const allBelow = window.every(v => v < mean);
      
      if (allAbove || allBelow) {
        trends.push({
          type: 'RULE_4',
          startIndex: i - 7,
          endIndex: i,
          description: `8 consecutive points ${allAbove ? 'above' : 'below'} mean`
        });
      }
    }
    
    return trends;
  }
  
  /**
   * Interpretiert Cpk-Wert
   */
  private static interpretCpk(cpk: number): string {
    if (cpk >= 2.0) return 'Excellent (6σ)';
    if (cpk >= 1.67) return 'Good (5σ)';
    if (cpk >= 1.33) return 'Adequate (4σ)';
    if (cpk >= 1.0) return 'Marginal (3σ)';
    return 'Poor (<3σ)';
  }
  
  /**
   * Lineare Regression
   */
  static linearRegression(x: number[], y: number[]): RegressionResult {
    if (x.length !== y.length || x.length === 0) {
      throw new Error('Invalid data for regression');
    }
    
    const n = x.length;
    const meanX = x.reduce((sum, val) => sum + val, 0) / n;
    const meanY = y.reduce((sum, val) => sum + val, 0) / n;
    
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < n; i++) {
      numerator += (x[i]! - meanX) * (y[i]! - meanY);
      denominator += Math.pow(x[i]! - meanX, 2);
    }
    
    const slope = denominator !== 0 ? numerator / denominator : 0;
    const intercept = meanY - slope * meanX;
    
    const predictions = x.map(xi => slope * xi + intercept);
    const ssRes = y.reduce((sum, yi, i) => sum + Math.pow(yi - predictions[i]!, 2), 0);
    const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - meanY, 2), 0);
    const rSquared = ssTot !== 0 ? 1 - (ssRes / ssTot) : 0;
    
    const residuals = y.map((yi, i) => yi - predictions[i]!);
    const mse = n > 2 ? ssRes / (n - 2) : 0;
    const standardError = Math.sqrt(mse);
    const correlation = Math.sqrt(Math.abs(rSquared)) * Math.sign(slope);
    
    return {
      slope,
      intercept,
      rSquared,
      correlation,
      standardError,
      predictions,
      residuals,
      equation: `y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)}`
    };
  }
  
  /**
   * Confidence Interval berechnen
   */
  static confidenceInterval(
    data: number[],
    confidenceLevel: number = 0.95
  ): ConfidenceInterval {
    const n = data.length;
    
    if (n < 2) {
      throw new Error('Need at least 2 data points');
    }
    
    const mean = data.reduce((sum, val) => sum + val, 0) / n;
    const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (n - 1);
    const stdDev = Math.sqrt(variance);
    const standardError = stdDev / Math.sqrt(n);
    const tValue = this.getTValue(confidenceLevel, n - 1);
    const marginOfError = tValue * standardError;
    
    return {
      mean,
      standardError,
      marginOfError,
      lowerBound: mean - marginOfError,
      upperBound: mean + marginOfError,
      confidenceLevel,
      sampleSize: n
    };
  }
  
  private static getTValue(confidenceLevel: number, df: number): number {
    if (df >= 30) {
      if (confidenceLevel === 0.90) return 1.645;
      if (confidenceLevel === 0.95) return 1.960;
      if (confidenceLevel === 0.99) return 2.576;
    }
    
    if (confidenceLevel === 0.90) return 2.0;
    if (confidenceLevel === 0.95) return 2.5;
    if (confidenceLevel === 0.99) return 3.5;
    
    return 2.0;
  }
  
  /**
   * Variance Analysis für Simulation Results
   */
  static analyzeVariance(results: SimulationResults[]): VarianceAnalysis {
    if (results.length < 2) {
      throw new Error('Need at least 2 replications');
    }
    
    const throughputs = results.map(r => r.systemMetrics.throughput);
    const leadTimes = results.map(r => r.systemMetrics.averageLeadTime);
    const wips = results.map(r => r.systemMetrics.totalWIP);
    
    return {
      throughput: this.calculateVarianceStats(throughputs),
      leadTime: this.calculateVarianceStats(leadTimes),
      wip: this.calculateVarianceStats(wips),
      replications: results.length
    };
  }
  
  private static calculateVarianceStats(data: number[]): VarianceStats {
    const n = data.length;
    const mean = data.reduce((sum, val) => sum + val, 0) / n;
    const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (n - 1);
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = mean !== 0 ? (stdDev / mean) * 100 : 0;
    
    const sorted = [...data].sort((a, b) => a - b);
    const min = sorted[0]!;
    const max = sorted[sorted.length - 1]!;
    const median = n % 2 === 0
      ? (sorted[n / 2 - 1]! + sorted[n / 2]!) / 2
      : sorted[Math.floor(n / 2)]!;
    
    const ci = this.confidenceInterval(data, 0.95);
    
    return {
      mean,
      median,
      stdDev,
      variance,
      coefficientOfVariation,
      min,
      max,
      range: max - min,
      confidenceInterval: ci
    };
  }
}

export interface SPCResult {
  mean: number;
  stdDev: number;
  variance: number;
  upperControlLimit: number;
  lowerControlLimit: number;
  upperWarningLimit: number;
  lowerWarningLimit: number;
  outOfControlPoints: Array<{ index: number; value: number }>;
  warningPoints: Array<{ index: number; value: number }>;
  processCapability?: ProcessCapability;
  trends: Trend[];
  isInControl: boolean;
}

export interface ProcessCapability {
  cp: number;
  cpk: number;
  interpretation: string;
}

export interface Trend {
  type: 'RULE_2' | 'RULE_3' | 'RULE_4';
  startIndex: number;
  endIndex: number;
  description: string;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  correlation: number;
  standardError: number;
  predictions: number[];
  residuals: number[];
  equation: string;
}

export interface ConfidenceInterval {
  mean: number;
  standardError: number;
  marginOfError: number;
  lowerBound: number;
  upperBound: number;
  confidenceLevel: number;
  sampleSize: number;
}

export interface VarianceAnalysis {
  throughput: VarianceStats;
  leadTime: VarianceStats;
  wip: VarianceStats;
  replications: number;
}

export interface VarianceStats {
  mean: number;
  median: number;
  stdDev: number;
  variance: number;
  coefficientOfVariation: number;
  min: number;
  max: number;
  range: number;
  confidenceInterval: ConfidenceInterval;
}
