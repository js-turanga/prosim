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
export declare class AdvancedAnalytics {
    /**
     * Statistical Process Control (SPC) Analyse
     */
    static calculateSPC(dataPoints: number[], targetValue?: number): SPCResult;
    /**
     * Detectiert Trends nach Western Electric Rules
     */
    private static detectTrends;
    /**
     * Interpretiert Cpk-Wert
     */
    private static interpretCpk;
    /**
     * Lineare Regression
     */
    static linearRegression(x: number[], y: number[]): RegressionResult;
    /**
     * Confidence Interval berechnen
     */
    static confidenceInterval(data: number[], confidenceLevel?: number): ConfidenceInterval;
    private static getTValue;
    /**
     * Variance Analysis für Simulation Results
     */
    static analyzeVariance(results: SimulationResults[]): VarianceAnalysis;
    private static calculateVarianceStats;
}
export interface SPCResult {
    mean: number;
    stdDev: number;
    variance: number;
    upperControlLimit: number;
    lowerControlLimit: number;
    upperWarningLimit: number;
    lowerWarningLimit: number;
    outOfControlPoints: Array<{
        index: number;
        value: number;
    }>;
    warningPoints: Array<{
        index: number;
        value: number;
    }>;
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
//# sourceMappingURL=AdvancedAnalytics.d.ts.map