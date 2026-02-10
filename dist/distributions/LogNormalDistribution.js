"use strict";
/**
 * Log-Normalverteilung
 *
 * Rechtsschiefe Verteilung (long tail).
 * Wenn ln(X) normalverteilt ist, dann ist X log-normalverteilt.
 *
 * Eigenschaften:
 * - E[X] = exp(μ + σ²/2)
 * - Var[X] = [exp(σ²) - 1] * exp(2μ + σ²)
 * - Nur positive Werte
 *
 * Verwendung:
 * - Software Development Times
 * - Prozesse mit multiplikativen Effekten
 * - Hohe Variabilität mit long tail
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogNormalDistribution = void 0;
const DistributionSampler_1 = require("./DistributionSampler");
class LogNormalDistribution extends DistributionSampler_1.DistributionSampler {
    mu;
    sigma;
    constructor(rng, mu, // μ - mean des zugrunde liegenden Normal
    sigma // σ - stddev des zugrunde liegenden Normal
    ) {
        super(rng);
        this.mu = mu;
        this.sigma = sigma;
        if (sigma <= 0) {
            throw new Error('LogNormal sigma must be positive');
        }
    }
    sample() {
        // Generiere normalverteilten Wert
        const u1 = this.rng.random();
        const u2 = this.rng.random();
        // Box-Muller Transform
        const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        const normalValue = this.mu + z0 * this.sigma;
        // Exponenziere für LogNormal
        return Math.exp(normalValue);
    }
    getMean() {
        return Math.exp(this.mu + (this.sigma * this.sigma) / 2);
    }
    getVariance() {
        const sigmaSq = this.sigma * this.sigma;
        return (Math.exp(sigmaSq) - 1) * Math.exp(2 * this.mu + sigmaSq);
    }
    /**
     * Hilfsmethode: Erstellt LogNormal aus gewünschtem Mittelwert und Varianz
     * @param desiredMean Gewünschter Mittelwert
     * @param desiredVariance Gewünschte Varianz
     * @returns [μ, σ] Parameter für LogNormal
     */
    static fromMeanAndVariance(desiredMean, desiredVariance) {
        if (desiredMean <= 0) {
            throw new Error('Mean must be positive for LogNormal');
        }
        if (desiredVariance <= 0) {
            throw new Error('Variance must be positive');
        }
        const m = desiredMean;
        const v = desiredVariance;
        const mu = Math.log(m * m / Math.sqrt(m * m + v));
        const sigma = Math.sqrt(Math.log(1 + v / (m * m)));
        return [mu, sigma];
    }
}
exports.LogNormalDistribution = LogNormalDistribution;
//# sourceMappingURL=LogNormalDistribution.js.map