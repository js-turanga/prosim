"use strict";
/**
 * Deterministische Verteilung - konstanter Wert
 *
 * Gibt immer denselben Wert zurück.
 * Verwendung: Feste Processing-Zeiten, Setup-Zeiten, etc.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeterministicDistribution = void 0;
const DistributionSampler_1 = require("./DistributionSampler");
class DeterministicDistribution extends DistributionSampler_1.DistributionSampler {
    value;
    constructor(rng, value) {
        super(rng);
        this.value = value;
        if (value < 0) {
            throw new Error('Deterministic value must be non-negative');
        }
    }
    sample() {
        return this.value;
    }
    getMean() {
        return this.value;
    }
    getVariance() {
        return 0;
    }
    getStdDev() {
        return 0;
    }
    getCV() {
        return 0;
    }
}
exports.DeterministicDistribution = DeterministicDistribution;
//# sourceMappingURL=DeterministicDistribution.js.map