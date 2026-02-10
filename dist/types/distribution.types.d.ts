/**
 * Wahrscheinlichkeitsverteilungen für Simulation
 *
 * Unterstützt verschiedene statistische Verteilungen für:
 * - Processing Times
 * - Inter-Arrival Times
 * - Setup Times
 * - Context Switch Times
 */
/**
 * Verfügbare Verteilungstypen
 */
export declare enum DistributionType {
    /** Fester, konstanter Wert */
    DETERMINISTIC = "DETERMINISTIC",
    /** Gleichverteilung zwischen min und max */
    UNIFORM = "UNIFORM",
    /** Normalverteilung (Gauß) */
    NORMAL = "NORMAL",
    /** Exponentialverteilung (memoryless) */
    EXPONENTIAL = "EXPONENTIAL",
    /** Dreiecksverteilung (3-Punkt-Schätzung) */
    TRIANGULAR = "TRIANGULAR",
    /** Log-Normalverteilung (rechtssteil) */
    LOGNORMAL = "LOGNORMAL",
    /** Diskrete Verteilung mit Wahrscheinlichkeiten */
    DISCRETE = "DISCRETE",
    /** Bedingte Verteilung basierend auf Attributen */
    CONDITIONAL = "CONDITIONAL"
}
/**
 * Basis-Interface für alle Verteilungen
 */
export interface TimeDistribution {
    distributionType: DistributionType;
    parameters: DistributionParameters;
}
/**
 * Union-Type für Verteilungs-Parameter
 */
export type DistributionParameters = DeterministicParameters | UniformParameters | NormalParameters | ExponentialParameters | TriangularParameters | LogNormalParameters | DiscreteParameters | ConditionalParameters;
/**
 * Deterministische Verteilung - konstanter Wert
 */
export interface DeterministicParameters {
    /** Fester Wert in Millisekunden */
    value: number;
}
/**
 * Gleichverteilung
 */
export interface UniformParameters {
    /** Minimaler Wert in Millisekunden */
    min: number;
    /** Maximaler Wert in Millisekunden */
    max: number;
}
/**
 * Normalverteilung
 */
export interface NormalParameters {
    /** Mittelwert (μ) in Millisekunden */
    mean: number;
    /** Standardabweichung (σ) in Millisekunden */
    stddev: number;
}
/**
 * Exponentialverteilung
 */
export interface ExponentialParameters {
    /** Rate-Parameter (λ) - Ereignisse pro Millisekunde
     *
     * Erwartungswert = 1/λ
     *
     * Beispiel: λ = 0.0001667 entspricht 10 Ereignissen/Stunde
     */
    lambda: number;
}
/**
 * Dreiecksverteilung
 */
export interface TriangularParameters {
    /** Minimaler Wert in Millisekunden */
    min: number;
    /** Wahrscheinlichster Wert (Mode) in Millisekunden */
    mode: number;
    /** Maximaler Wert in Millisekunden */
    max: number;
}
/**
 * Log-Normalverteilung
 */
export interface LogNormalParameters {
    /** μ - Mean des zugrunde liegenden Normalverteilung */
    mean: number;
    /** σ - Standardabweichung des zugrunde liegenden Normalverteilung */
    stddev: number;
}
/**
 * Diskrete Verteilung
 */
export interface DiscreteParameters {
    /** Mögliche Werte in Millisekunden */
    values: number[];
    /** Zugehörige Wahrscheinlichkeiten (Summe muss 1.0 sein) */
    probabilities: number[];
}
/**
 * Bedingte Verteilung
 */
export interface ConditionalParameters {
    /** Bedingungen mit zugehörigen Verteilungen */
    conditions: ConditionalDistribution[];
}
/**
 * Einzelne bedingte Verteilung
 */
export interface ConditionalDistribution {
    /** Bedingung als Expression (z.B. "entity.severity == 'P1'") */
    condition?: string;
    /** Kennzeichnet die Else-Bedingung */
    isElse?: boolean;
    /** Verteilung die verwendet wird wenn Bedingung wahr ist */
    distribution: TimeDistribution;
}
/**
 * Attribute-Verteilung für Entity-Attribute
 */
export interface AttributeDistribution {
    distributionType: DistributionType;
    parameters: AttributeDistributionParameters;
}
/**
 * Parameter für Attribut-Verteilungen
 */
export type AttributeDistributionParameters = DiscreteAttributeParameters | UniformAttributeParameters | ConditionalAttributeParameters;
/**
 * Diskrete Attribut-Verteilung
 */
export interface DiscreteAttributeParameters {
    /** Mögliche Werte (any type) */
    values: any[];
    /** Wahrscheinlichkeiten */
    probabilities: number[];
}
/**
 * Gleichverteilte Attribut-Werte
 */
export interface UniformAttributeParameters {
    /** Minimaler Wert */
    min: number;
    /** Maximaler Wert */
    max: number;
}
/**
 * Bedingte Attribut-Verteilung
 */
export interface ConditionalAttributeParameters {
    conditions: {
        condition?: string;
        isElse?: boolean;
        value: any;
    }[];
}
/**
 * Statistische Momente einer Verteilung
 */
export interface DistributionMoments {
    /** Erwartungswert E[X] */
    mean: number;
    /** Varianz Var[X] */
    variance: number;
    /** Standardabweichung σ */
    stddev: number;
    /** Variationskoeffizient CV = σ/μ */
    cv: number;
}
//# sourceMappingURL=distribution.types.d.ts.map