"use strict";
/**
 * Diskrete Verteilung
 *
 * Erlaubt nur bestimmte diskrete Werte mit zugehörigen Wahrscheinlichkeiten.
 *
 * Eigenschaften:
 * - E[X] = Σ(value[i] * probability[i])
 * - Var[X] = Σ(value[i]² * probability[i]) - E[X]²
 *
 * Verwendung:
 * - Kategorische Auswahlen
 * - Size Estimates (S/M/L)
 * - Priority Levels
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscreteDistribution = void 0;
const DistributionSampler_1 = require("./DistributionSampler");
class DiscreteDistribution extends DistributionSampler_1.DistributionSampler {
    values;
    probabilities;
    cumulativeProbabilities;
    cachedMean;
    cachedVariance;
    constructor(rng, values, probabilities) {
        super(rng);
        this.values = values;
        this.probabilities = probabilities;
        if (values.length === 0) {
            throw new Error('Discrete distribution must have at least one value');
        }
        if (values.length !== probabilities.length) {
            throw new Error('Values and probabilities arrays must have same length');
        }
        if (values.some(v => v < 0)) {
            throw new Error('All values must be non-negative');
        }
        if (probabilities.some(p => p < 0 || p > 1)) {
            throw new Error('All probabilities must be between 0 and 1');
        }
        // Prüfe dass Summe der Wahrscheinlichkeiten = 1.0
        const sum = probabilities.reduce((a, b) => a + b, 0);
        if (Math.abs(sum - 1.0) > 1e-6) {
            throw new Error(`Probabilities must sum to 1.0 (got ${sum})`);
        }
        // Vorberechne kumulative Wahrscheinlichkeiten
        this.cumulativeProbabilities = [];
        let cumulative = 0;
        for (const p of probabilities) {
            cumulative += p;
            this.cumulativeProbabilities.push(cumulative);
        }
        // Vorberechne Mittelwert und Varianz
        this.cachedMean = this.calculateMean();
        this.cachedVariance = this.calculateVariance();
    }
    sample() {
        const u = this.rng.random();
        // Binäre Suche in kumulativen Wahrscheinlichkeiten
        for (let i = 0; i < this.cumulativeProbabilities.length; i++) {
            if (u <= this.cumulativeProbabilities[i]) {
                return this.values[i];
            }
        }
        // Fallback (sollte nicht erreicht werden)
        return this.values[this.values.length - 1];
    }
    calculateMean() {
        let mean = 0;
        for (let i = 0; i < this.values.length; i++) {
            mean += this.values[i] * this.probabilities[i];
        }
        return mean;
    }
    calculateVariance() {
        let secondMoment = 0;
        for (let i = 0; i < this.values.length; i++) {
            const value = this.values[i];
            secondMoment += value * value * this.probabilities[i];
        }
        return secondMoment - this.cachedMean * this.cachedMean;
    }
    getMean() {
        return this.cachedMean;
    }
    getVariance() {
        return this.cachedVariance;
    }
    /**
     * Gibt die Wahrscheinlichkeit eines bestimmten Wertes zurück
     */
    getProbability(value) {
        const index = this.values.indexOf(value);
        return index >= 0 ? this.probabilities[index] : 0;
    }
    /**
     * Gibt alle möglichen Werte zurück
     */
    getValues() {
        return [...this.values];
    }
}
exports.DiscreteDistribution = DiscreteDistribution;
//# sourceMappingURL=DiscreteDistribution.js.map