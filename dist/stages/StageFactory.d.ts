/**
 * Stage Factory
 *
 * Erstellt Stage-Instanzen basierend auf Konfiguration.
 */
import { Stage as IStage } from '../types/stage.types';
import { Stage } from './Stage';
import { AtomicStage } from './AtomicStage';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';
export declare class StageFactory {
    private rng;
    constructor(rng: RandomNumberGenerator);
    /**
     * Erstellt eine Stage basierend auf Konfiguration
     */
    create(config: IStage, childStages?: Stage[]): Stage;
    /**
     * Erstellt eine Atomic Stage
     */
    private createAtomic;
    /**
     * Erstellt eine Composite Stage
     */
    private createComposite;
    /**
     * Erstellt eine Stage-Hierarchie
     *
     * Erstellt rekursiv alle Stages inklusive Children
     */
    createHierarchy(configs: IStage[]): Map<string, Stage>;
    /**
     * Validiert eine Stage-Konfiguration
     */
    static validate(config: IStage): boolean;
    /**
     * Erstellt eine einfache Atomic Stage
     */
    createSimpleAtomic(id: string, name: string, processingTimeMean: number, capacity?: number): AtomicStage;
}
//# sourceMappingURL=StageFactory.d.ts.map