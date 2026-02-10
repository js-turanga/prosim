"use strict";
/**
 * Wahrscheinlichkeitsverteilungen für Simulation
 *
 * Unterstützt verschiedene statistische Verteilungen für:
 * - Processing Times
 * - Inter-Arrival Times
 * - Setup Times
 * - Context Switch Times
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DistributionType = void 0;
/**
 * Verfügbare Verteilungstypen
 */
var DistributionType;
(function (DistributionType) {
    /** Fester, konstanter Wert */
    DistributionType["DETERMINISTIC"] = "DETERMINISTIC";
    /** Gleichverteilung zwischen min und max */
    DistributionType["UNIFORM"] = "UNIFORM";
    /** Normalverteilung (Gauß) */
    DistributionType["NORMAL"] = "NORMAL";
    /** Exponentialverteilung (memoryless) */
    DistributionType["EXPONENTIAL"] = "EXPONENTIAL";
    /** Dreiecksverteilung (3-Punkt-Schätzung) */
    DistributionType["TRIANGULAR"] = "TRIANGULAR";
    /** Log-Normalverteilung (rechtssteil) */
    DistributionType["LOGNORMAL"] = "LOGNORMAL";
    /** Diskrete Verteilung mit Wahrscheinlichkeiten */
    DistributionType["DISCRETE"] = "DISCRETE";
    /** Bedingte Verteilung basierend auf Attributen */
    DistributionType["CONDITIONAL"] = "CONDITIONAL";
})(DistributionType || (exports.DistributionType = DistributionType = {}));
//# sourceMappingURL=distribution.types.js.map