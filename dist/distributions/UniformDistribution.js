"use strict";
/**
 * Gleichverteilung (Uniform Distribution)
 *
 * Jeder Wert zwischen min und max ist gleich wahrscheinlich.
 *
 * Eigenschaften:
 * - E[X] = (min + max) / 2
 * - Var[X] = (max - min)² / 12
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.UniformDistribution = void 0;
const DistributionSampler_1 = require("./DistributionSampler");
class UniformDistribution extends DistributionSampler_1.DistributionSampler {
    min;
    max;
    constructor(rng, min, max) {
        super(rng);
        this.min = min;
        this.max = max;
        if (min < 0) {
            throw new Error('Uniform min must be non-negative');
        }
        if (max <= min) {
            throw new Error('Uniform max must be greater than min');
        }
    }
    sample() {
        return this.min + this.rng.random() * (this.max - this.min);
    }
    getMean() {
        return (this.min + this.max) / 2;
    }
    getVariance() {
        const range = this.max - this.min;
        return (range * range) / 12;
    }
}
exports.UniformDistribution = UniformDistribution;
//# sourceMappingURL=UniformDistribution.js.map