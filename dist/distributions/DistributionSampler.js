"use strict";
/**
 * Basis-Klasse für alle Wahrscheinlichkeitsverteilungen
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DistributionSampler = void 0;
class DistributionSampler {
    rng;
    constructor(rng) {
        this.rng = rng;
    }
    /**
     * Berechnet die Standardabweichung
     * @returns Standardabweichung σ
     */
    getStdDev() {
        return Math.sqrt(this.getVariance());
    }
    /**
     * Berechnet den Variationskoeffizienten
     * @returns CV = σ/μ
     */
    getCV() {
        const mean = this.getMean();
        return mean !== 0 ? this.getStdDev() / mean : 0;
    }
    /**
     * Gibt alle statistischen Momente zurück
     * @returns Statistische Momente
     */
    getMoments() {
        const mean = this.getMean();
        const variance = this.getVariance();
        const stddev = Math.sqrt(variance);
        const cv = mean !== 0 ? stddev / mean : 0;
        return {
            mean,
            variance,
            stddev,
            cv
        };
    }
    /**
     * Generiert mehrere Samples
     * @param count Anzahl der Samples
     * @returns Array von Samples
     */
    sampleMultiple(count) {
        const samples = [];
        for (let i = 0; i < count; i++) {
            samples.push(this.sample());
        }
        return samples;
    }
}
exports.DistributionSampler = DistributionSampler;
//# sourceMappingURL=DistributionSampler.js.map