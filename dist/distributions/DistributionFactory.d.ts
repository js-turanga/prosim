/**
 * Factory für Wahrscheinlichkeitsverteilungen
 *
 * Erstellt Distribution-Objekte aus Konfiguration.
 */
import { TimeDistribution } from '../types/distribution.types';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
import { DistributionSampler } from './DistributionSampler';
export declare class DistributionFactory {
    /**
     * Erstellt eine Distribution aus Konfiguration
     * @param config TimeDistribution-Konfiguration
     * @param rng Random Number Generator
     * @returns DistributionSampler-Instanz
     */
    static create(config: TimeDistribution, rng: RandomNumberGenerator): DistributionSampler;
    /**
     * Erstellt mehrere Distributions
     * @param configs Array von Konfigurationen
     * @param rng Random Number Generator
     * @returns Array von DistributionSampler-Instanzen
     */
    static createMultiple(configs: TimeDistribution[], rng: RandomNumberGenerator): DistributionSampler[];
    /**
     * Validiert eine Distribution-Konfiguration
     * @param config TimeDistribution-Konfiguration
     * @returns true wenn valide
     * @throws Error wenn invalide
     */
    static validate(config: TimeDistribution): boolean;
}
//# sourceMappingURL=DistributionFactory.d.ts.map