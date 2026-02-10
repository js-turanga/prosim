/**
 * Random Number Generator mit Seeding für reproduzierbare Simulationen
 * 
 * Verwendet einen einfachen Linear Congruential Generator (LCG)
 * für deterministische Zufallszahlen-Generierung.
 */

export class RandomNumberGenerator {
  private seed: number;
  private readonly a = 1664525;
  private readonly c = 1013904223;
  private readonly m = Math.pow(2, 32);
  
  /**
   * Erstellt einen neuen RNG
   * @param seed Seed-Wert (optional, default: Date.now())
   */
  constructor(seed?: number) {
    this.seed = seed !== undefined ? seed : Date.now();
  }
  
  /**
   * Generiert eine Zufallszahl zwischen 0 (inkl.) und 1 (exkl.)
   * @returns Zufallszahl [0, 1)
   */
  random(): number {
    this.seed = (this.a * this.seed + this.c) % this.m;
    return this.seed / this.m;
  }
  
  /**
   * Generiert eine Zufallszahl zwischen min und max
   * @param min Minimum (inklusiv)
   * @param max Maximum (exklusiv)
   * @returns Zufallszahl [min, max)
   */
  randomRange(min: number, max: number): number {
    return min + this.random() * (max - min);
  }
  
  /**
   * Generiert eine Ganzzahl zwischen min und max
   * @param min Minimum (inklusiv)
   * @param max Maximum (inklusiv)
   * @returns Ganzzahl [min, max]
   */
  randomInt(min: number, max: number): number {
    return Math.floor(this.randomRange(min, max + 1));
  }
  
  /**
   * Generiert eine normalverteilte Zufallszahl (Box-Muller Transform)
   * @param mean Mittelwert
   * @param stddev Standardabweichung
   * @returns Normalverteilte Zufallszahl
   */
  randomNormal(mean: number = 0, stddev: number = 1): number {
    const u1 = this.random();
    const u2 = this.random();
    
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return mean + z0 * stddev;
  }
  
  /**
   * Generiert eine exponentialverteilte Zufallszahl
   * @param lambda Rate-Parameter
   * @returns Exponentialverteilte Zufallszahl
   */
  randomExponential(lambda: number): number {
    const u = this.random();
    return -Math.log(1 - u) / lambda;
  }
  
  /**
   * Setzt den Seed zurück
   * @param seed Neuer Seed-Wert
   */
  setSeed(seed: number): void {
    this.seed = seed;
  }
  
  /**
   * Gibt den aktuellen Seed zurück
   */
  getSeed(): number {
    return this.seed;
  }
}
