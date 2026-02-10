/**
 * Stage Factory
 * 
 * Erstellt Stage-Instanzen basierend auf Konfiguration.
 */

import { Stage as IStage, StageType } from '../types/stage.types';
import { Stage } from './Stage';
import { AtomicStage } from './AtomicStage';
import { CompositeStage } from './CompositeStage';
import { QueueFactory } from '../queues/QueueFactory';
import { DistributionFactory } from '../distributions/DistributionFactory';
import { RandomNumberGenerator } from '../utils/RandomNumberGenerator';

export class StageFactory {
  constructor(private rng: RandomNumberGenerator) {}
  
  /**
   * Erstellt eine Stage basierend auf Konfiguration
   */
  create(config: IStage, childStages?: Stage[]): Stage {
    // Queues erstellen falls nicht vorhanden
    if (!config.inputQueue.entities) {
      config.inputQueue = QueueFactory.create(config.inputQueue);
    }
    if (!config.outputQueue.entities) {
      config.outputQueue = QueueFactory.create(config.outputQueue);
    }
    if (config.suspendedQueue && !config.suspendedQueue.entities) {
      config.suspendedQueue = QueueFactory.create(config.suspendedQueue);
    }
    
    // Je nach Typ erstellen
    if (config.isComposite) {
      return this.createComposite(config, childStages || []);
    } else {
      return this.createAtomic(config);
    }
  }
  
  /**
   * Erstellt eine Atomic Stage
   */
  private createAtomic(config: IStage): AtomicStage {
    if (!config.processingTime) {
      throw new Error(`Atomic stage ${config.id} must have processingTime`);
    }
    
    // Processing-Time Distribution erstellen
    const processingTimeDist = DistributionFactory.create(
      config.processingTime,
      this.rng
    );
    
    // Setup-Time Distribution (optional)
    let setupTimeDist;
    if (config.setupTime) {
      setupTimeDist = DistributionFactory.create(
        config.setupTime,
        this.rng
      );
    }
    
    return new AtomicStage(config, processingTimeDist, setupTimeDist);
  }
  
  /**
   * Erstellt eine Composite Stage
   */
  private createComposite(config: IStage, childStages: Stage[]): CompositeStage {
    if (childStages.length === 0 && config.childStages.length > 0) {
      throw new Error(`Composite stage ${config.id} requires child stage instances`);
    }
    
    return new CompositeStage(config, childStages);
  }
  
  /**
   * Erstellt eine Stage-Hierarchie
   * 
   * Erstellt rekursiv alle Stages inklusive Children
   */
  createHierarchy(configs: IStage[]): Map<string, Stage> {
    const stageMap = new Map<string, Stage>();
    const configMap = new Map<string, IStage>();
    
    // Configs indexieren
    for (const config of configs) {
      configMap.set(config.id, config);
    }
    
    // Stages erstellen (bottom-up)
    const createStageRecursive = (config: IStage): Stage => {
      // Bereits erstellt?
      if (stageMap.has(config.id)) {
        return stageMap.get(config.id)!;
      }
      
      // Children erstellen (falls Composite)
      let childStageInstances: Stage[] = [];
      if (config.isComposite && config.childStages.length > 0) {
        for (const childId of config.childStages) {
          const childConfig = configMap.get(childId);
          if (!childConfig) {
            throw new Error(`Child stage ${childId} not found for parent ${config.id}`);
          }
          
          const childStage = createStageRecursive(childConfig);
          childStageInstances.push(childStage);
        }
      }
      
      // Stage erstellen
      const stage = this.create(config, childStageInstances);
      stageMap.set(config.id, stage);
      
      return stage;
    };
    
    // Alle Root-Stages erstellen (ohne Parent)
    for (const config of configs) {
      if (!config.parentStage) {
        createStageRecursive(config);
      }
    }
    
    return stageMap;
  }
  
  /**
   * Validiert eine Stage-Konfiguration
   */
  static validate(config: IStage): boolean {
    // ID und Name erforderlich
    if (!config.id || !config.name) {
      throw new Error('Stage must have id and name');
    }
    
    // Type erforderlich
    if (!config.type) {
      throw new Error(`Stage ${config.id} must have type`);
    }
    
    // Atomic muss Processing-Time haben
    if (!config.isComposite && !config.processingTime) {
      throw new Error(`Atomic stage ${config.id} must have processingTime`);
    }
    
    // Composite muss Children haben
    if (config.isComposite && config.childStages.length === 0) {
      throw new Error(`Composite stage ${config.id} must have child stages`);
    }
    
    // Capacity > 0
    if (config.capacity <= 0) {
      throw new Error(`Stage ${config.id} capacity must be > 0`);
    }
    
    // WIP Limit prüfen
    if (config.wipLimit !== undefined && config.wipLimit <= 0) {
      throw new Error(`Stage ${config.id} wipLimit must be > 0`);
    }
    
    // Queues vorhanden
    if (!config.inputQueue || !config.outputQueue) {
      throw new Error(`Stage ${config.id} must have inputQueue and outputQueue`);
    }
    
    return true;
  }
  
  /**
   * Erstellt eine einfache Atomic Stage
   */
  createSimpleAtomic(
    id: string,
    name: string,
    processingTimeMean: number,
    capacity: number = 1
  ): AtomicStage {
    const config: IStage = {
      id,
      name,
      type: StageType.ATOMIC,
      isComposite: false,
      childStages: [],
      inputQueue: QueueFactory.createFIFO(`${id}-input`, `${name} Input`),
      outputQueue: QueueFactory.createFIFO(`${id}-output`, `${name} Output`),
      processingTime: {
        distributionType: 'EXPONENTIAL' as any,
        parameters: { lambda: 1 / processingTimeMean } as any
      },
      requiredResources: [],
      capacity,
      queueDiscipline: 'FIFO' as any,
      interruptTriggers: [],
      reprioritizationTriggers: [],
      internalFlows: [],
      processingEntities: [],
      preemptedEntities: [],
      blocked: false,
      metrics: {} as any
    };
    
    return this.createAtomic(config);
  }
}
