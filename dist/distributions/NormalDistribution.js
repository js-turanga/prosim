"use strict";
/**
 * Normalverteilung (Gauß-Verteilung)
 *
 * Symmetrische Glockenkurve um den Mittelwert.
 *
 * Eigenschaften:
 * - E[X] = μ (mean)
 * - Var[X] = σ² (stddev²)
 * - Verwendet Box-Muller Transform
 *
 * Hinweis: Negative Werte werden auf 0 geklemmt (für Zeitverteilungen)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.NormalDistribution = void 0;
const DistributionSampler_1 = require("./DistributionSampler");
class NormalDistribution extends DistributionSampler_1.DistributionSampler {
    mean;
    stddev;
    constructor(rng, mean, stddev) {
        super(rng);
        this.mean = mean;
        this.stddev = stddev;
        if (mean < 0) {
            throw new Error('Normal mean must be non-negative for time distributions');
        }
        if (stddev <= 0) {
            throw new Error('Normal stddev must be positive');
        }
    }
    sample() {
        // Box-Muller Transform
        const u1 = this.rng.random();
        const u2 = this.rng.random();
        const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        const value = this.mean + z0 * this.stddev;
        // Klemme negative Werte auf 0 (für Zeitverteilungen)
        return Math.max(0, value);
    }
    getMean() {
        return this.mean;
    }
    getVariance() {
        return this.stddev * this.stddev;
    }
}
exports.NormalDistribution = NormalDistribution;
//# sourceMappingURL=NormalDistribution.js.map