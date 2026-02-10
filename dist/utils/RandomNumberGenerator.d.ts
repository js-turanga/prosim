/**
 * Random Number Generator mit Seeding für reproduzierbare Simulationen
 *
 * Verwendet einen einfachen Linear Congruential Generator (LCG)
 * für deterministische Zufallszahlen-Generierung.
 */
export declare class RandomNumberGenerator {
    private seed;
    private readonly a;
    private readonly c;
    private readonly m;
    /**
     * Erstellt einen neuen RNG
     * @param seed Seed-Wert (optional, default: Date.now())
     */
    constructor(seed?: number);
    /**
     * Generiert eine Zufallszahl zwischen 0 (inkl.) und 1 (exkl.)
     * @returns Zufallszahl [0, 1)
     */
    random(): number;
    /**
     * Generiert eine Zufallszahl zwischen min und max
     * @param min Minimum (inklusiv)
     * @param max Maximum (exklusiv)
     * @returns Zufallszahl [min, max)
     */
    randomRange(min: number, max: number): number;
    /**
     * Generiert eine Ganzzahl zwischen min und max
     * @param min Minimum (inklusiv)
     * @param max Maximum (inklusiv)
     * @returns Ganzzahl [min, max]
     */
    randomInt(min: number, max: number): number;
    /**
     * Generiert eine normalverteilte Zufallszahl (Box-Muller Transform)
     * @param mean Mittelwert
     * @param stddev Standardabweichung
     * @returns Normalverteilte Zufallszahl
     */
    randomNormal(mean?: number, stddev?: number): number;
    /**
     * Generiert eine exponentialverteilte Zufallszahl
     * @param lambda Rate-Parameter
     * @returns Exponentialverteilte Zufallszahl
     */
    randomExponential(lambda: number): number;
    /**
     * Setzt den Seed zurück
     * @param seed Neuer Seed-Wert
     */
    setSeed(seed: number): void;
    /**
     * Gibt den aktuellen Seed zurück
     */
    getSeed(): number;
}
//# sourceMappingURL=RandomNumberGenerator.d.ts.map