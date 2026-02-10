"use strict";
/**
 * Exponentialverteilung
 *
 * Memoryless-Eigenschaft: P(X > s+t | X > s) = P(X > t)
 *
 * Eigenschaften:
 * - E[X] = 1/λ
 * - Var[X] = 1/λ²
 * - Verwendet Inverse Transform Method
 *
 * Verwendung:
 * - Inter-Arrival Times (Poisson Process)
 * - Service Times in M/M/c Queues
 * - Failure Times
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExponentialDistribution = void 0;
const DistributionSampler_1 = require("./DistributionSampler");
class ExponentialDistribution extends DistributionSampler_1.DistributionSampler {
    lambda;
    constructor(rng, lambda) {
        super(rng);
        this.lambda = lambda;
        if (lambda <= 0) {
            throw new Error('Exponential lambda (rate) must be positive');
        }
    }
    sample() {
        // Inverse Transform Method: X = -ln(1-U) / λ
        const u = this.rng.random();
        return -Math.log(1 - u) / this.lambda;
    }
    getMean() {
        return 1 / this.lambda;
    }
    getVariance() {
        return 1 / (this.lambda * this.lambda);
    }
    /**
     * Hilfsmethode: Konvertiert Arrivals pro Stunde zu Lambda (per ms)
     * @param arrivalsPerHour Anzahl Arrivals pro Stunde
     * @returns Lambda (Rate pro Millisekunde)
     */
    static fromArrivalsPerHour(arrivalsPerHour) {
        return arrivalsPerHour / 3600000; // 1 Stunde = 3,600,000 ms
    }
}
exports.ExponentialDistribution = ExponentialDistribution;
//# sourceMappingURL=ExponentialDistribution.js.map