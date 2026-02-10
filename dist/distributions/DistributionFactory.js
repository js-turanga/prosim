"use strict";
/**
 * Factory für Wahrscheinlichkeitsverteilungen
 *
 * Erstellt Distribution-Objekte aus Konfiguration.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DistributionFactory = void 0;
const distribution_types_1 = require("../types/distribution.types");
const RandomNumberGenerator_1 = require("../utils/RandomNumberGenerator");
const DeterministicDistribution_1 = require("./DeterministicDistribution");
const UniformDistribution_1 = require("./UniformDistribution");
const NormalDistribution_1 = require("./NormalDistribution");
const ExponentialDistribution_1 = require("./ExponentialDistribution");
const TriangularDistribution_1 = require("./TriangularDistribution");
const LogNormalDistribution_1 = require("./LogNormalDistribution");
const DiscreteDistribution_1 = require("./DiscreteDistribution");
class DistributionFactory {
    /**
     * Erstellt eine Distribution aus Konfiguration
     * @param config TimeDistribution-Konfiguration
     * @param rng Random Number Generator
     * @returns DistributionSampler-Instanz
     */
    static create(config, rng) {
        switch (config.distributionType) {
            case distribution_types_1.DistributionType.DETERMINISTIC: {
                const params = config.parameters;
                return new DeterministicDistribution_1.DeterministicDistribution(rng, params.value);
            }
            case distribution_types_1.DistributionType.UNIFORM: {
                const params = config.parameters;
                return new UniformDistribution_1.UniformDistribution(rng, params.min, params.max);
            }
            case distribution_types_1.DistributionType.NORMAL: {
                const params = config.parameters;
                return new NormalDistribution_1.NormalDistribution(rng, params.mean, params.stddev);
            }
            case distribution_types_1.DistributionType.EXPONENTIAL: {
                const params = config.parameters;
                return new ExponentialDistribution_1.ExponentialDistribution(rng, params.lambda);
            }
            case distribution_types_1.DistributionType.TRIANGULAR: {
                const params = config.parameters;
                return new TriangularDistribution_1.TriangularDistribution(rng, params.min, params.mode, params.max);
            }
            case distribution_types_1.DistributionType.LOGNORMAL: {
                const params = config.parameters;
                return new LogNormalDistribution_1.LogNormalDistribution(rng, params.mean, params.stddev);
            }
            case distribution_types_1.DistributionType.DISCRETE: {
                const params = config.parameters;
                return new DiscreteDistribution_1.DiscreteDistribution(rng, params.values, params.probabilities);
            }
            default:
                throw new Error(`Unknown distribution type: ${config.distributionType}`);
        }
    }
    /**
     * Erstellt mehrere Distributions
     * @param configs Array von Konfigurationen
     * @param rng Random Number Generator
     * @returns Array von DistributionSampler-Instanzen
     */
    static createMultiple(configs, rng) {
        return configs.map(config => this.create(config, rng));
    }
    /**
     * Validiert eine Distribution-Konfiguration
     * @param config TimeDistribution-Konfiguration
     * @returns true wenn valide
     * @throws Error wenn invalide
     */
    static validate(config) {
        try {
            // Erstelle temporären RNG nur für Validierung
            const tempRng = new RandomNumberGenerator_1.RandomNumberGenerator(42);
            this.create(config, tempRng);
            return true;
        }
        catch (error) {
            throw new Error(`Invalid distribution configuration: ${error}`);
        }
    }
}
exports.DistributionFactory = DistributionFactory;
//# sourceMappingURL=DistributionFactory.js.map