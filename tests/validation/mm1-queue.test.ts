/**
 * M/M/1 Queue Validation Test
 * 
 * Validiert die Simulation gegen analytische Queueing Theory Formeln.
 * 
 * M/M/1 System:
 * - M: Markovian (Exponential) Arrivals
 * - M: Markovian (Exponential) Service Times
 * - 1: Single Server
 * 
 * Analytische Formeln:
 * ρ = λ/μ (Utilization)
 * Lq = ρ²/(1-ρ) (Average Queue Length)
 * Wq = Lq/λ (Average Wait Time in Queue)
 * L = λ/(μ-λ) (Average System Length)
 * W = 1/(μ-λ) (Average System Time)
 */

import { ProcessFlowModel } from '../../src/types/model.types';
import { DistributionType } from '../../src/types/distribution.types';
import { QueueDiscipline, StageType } from '../../src/types/stage.types';

describe('M/M/1 Queue Validation', () => {
  /**
   * Erstellt ein einfaches M/M/1 Queue Modell
   * @param arrivalRate λ (arrivals per millisecond)
   * @param serviceRate μ (service per millisecond)
   */
  function createMM1Model(arrivalRate: number, serviceRate: number): ProcessFlowModel {
    return {
      name: "M/M/1 Queue System",
      description: "Simple single-server queue for validation",
      
      processes: [{
        id: "mm1-process",
        name: "M/M/1 Process",
        type: "queueing-system",
        
        stages: [{
          id: "service",
          name: "Service Stage",
          type: StageType.ATOMIC,
          isComposite: false,
          childStages: [],
          
          // Exponential service time (1/μ mean)
          processingTime: {
            distributionType: DistributionType.EXPONENTIAL,
            parameters: { lambda: serviceRate }
          },
          
          requiredResources: [],
          capacity: 1,  // Single server
          queueDiscipline: QueueDiscipline.FIFO,
          
          inputQueue: {
            id: "mm1-queue",
            name: "M/M/1 Queue",
            capacity: Infinity,
            discipline: QueueDiscipline.FIFO,
            entities: [],
            isBeingReprioritized: false,
            reprioritizationInProgress: false,
            metrics: {
              averageWaitTime: 0,
              averageLength: 0,
              maxLength: 0,
              totalEntries: 0,
              totalExits: 0,
              reprioritizationCount: 0,
              currentLength: 0,
              wipLimitHits: 0
            }
          },
          
          outputQueue: {
            id: "mm1-output",
            name: "Output",
            capacity: Infinity,
            discipline: QueueDiscipline.FIFO,
            entities: [],
            isBeingReprioritized: false,
            reprioritizationInProgress: false,
            metrics: {
              averageWaitTime: 0,
              averageLength: 0,
              maxLength: 0,
              totalEntries: 0,
              totalExits: 0,
              reprioritizationCount: 0,
              currentLength: 0,
              wipLimitHits: 0
            }
          },
          
          interruptTriggers: [],
          reprioritizationTriggers: [],
          internalFlows: [],
          processingEntities: [],
          preemptedEntities: [],
          blocked: false,
          
          metrics: {
            throughput: 0,
            averageQueueTime: 0,
            averageProcessingTime: 0,
            utilization: 0,
            wipLevel: 0,
            blockingFrequency: 0,
            bottleneckIndicator: false,
            reprioritizationCount: 0,
            averageReprioritizationTime: 0,
            reprioritizationBlockingTime: 0,
            priorityChangeFrequency: 0,
            preemptionCount: 0,
            totalContextSwitchTime: 0,
            productivityLoss: 0,
            entitiesProcessed: 0,
            reworkCount: 0,
            averageSetupTime: 0
          }
        }],
        
        flows: []
      }],
      
      resources: [],
      
      arrivals: [{
        flow: "mm1-process",
        distributionType: DistributionType.EXPONENTIAL,
        parameters: { lambda: arrivalRate }
      }],
      
      simulation: {
        warmupPeriod: 8 * 3600000,      // 8 hours warmup
        runDuration: 30 * 24 * 3600000, // 30 days
        replications: 100,
        randomSeed: 42,
        timeUnit: 'milliseconds'
      }
    };
  }
  
  /**
   * Berechnet analytische M/M/1 Metriken
   */
  function calculateAnalyticalMetrics(lambda: number, mu: number) {
    const rho = lambda / mu;
    
    if (rho >= 1) {
      throw new Error('System is unstable (ρ >= 1)');
    }
    
    return {
      utilization: rho,
      avgQueueLength: (rho * rho) / (1 - rho),
      avgWaitTime: rho / (mu * (1 - rho)),
      avgSystemLength: lambda / (mu - lambda),
      avgSystemTime: 1 / (mu - lambda)
    };
  }
  
  it('should match analytical M/M/1 results (λ=10/hour, μ=12/hour)', () => {
    // Arrival rate: 10 per hour = 10/3600000 per ms
    const lambda = 10 / 3600000;
    
    // Service rate: 12 per hour = 12/3600000 per ms
    const mu = 12 / 3600000;
    
    // Analytische Metriken
    const analytical = calculateAnalyticalMetrics(lambda, mu);
    
    console.log('Analytical Metrics:');
    console.log(`  ρ (utilization) = ${analytical.utilization.toFixed(3)}`);
    console.log(`  Lq (avg queue length) = ${analytical.avgQueueLength.toFixed(2)}`);
    console.log(`  Wq (avg wait time) = ${(analytical.avgWaitTime * 3600000).toFixed(2)} minutes`);
    console.log(`  L (avg system length) = ${analytical.avgSystemLength.toFixed(2)}`);
    console.log(`  W (avg system time) = ${(analytical.avgSystemTime * 3600000).toFixed(2)} minutes`);
    
    // TODO: Simulation ausführen
    // const model = createMM1Model(lambda, mu);
    // const engine = new SimulationEngine(model);
    // const results = engine.run();
    
    // Erwartete Werte
    expect(analytical.utilization).toBeCloseTo(0.833, 2);
    expect(analytical.avgQueueLength).toBeCloseTo(4.17, 1);
    
    // TODO: Simulation vs. Analytical vergleichen
    // expect(results.queueMetrics.get('mm1-queue')!.averageLength)
    //   .toBeCloseTo(analytical.avgQueueLength, 0.5);
    // expect(results.stageMetrics.get('service')!.utilization)
    //   .toBeCloseTo(analytical.utilization, 0.05);
  });
  
  it('should validate Little\'s Law (L = λW)', () => {
    const lambda = 10 / 3600000;
    const mu = 12 / 3600000;
    
    const analytical = calculateAnalyticalMetrics(lambda, mu);
    
    // Little's Law: L = λ * W
    const L_calculated = lambda * analytical.avgSystemTime;
    
    expect(L_calculated).toBeCloseTo(analytical.avgSystemLength, 5);
  });
  
  it('should validate Queue vs. System metrics', () => {
    const lambda = 10 / 3600000;
    const mu = 12 / 3600000;
    
    const analytical = calculateAnalyticalMetrics(lambda, mu);
    
    // L = Lq + ρ
    const L_fromLq = analytical.avgQueueLength + analytical.utilization;
    expect(L_fromLq).toBeCloseTo(analytical.avgSystemLength, 5);
    
    // W = Wq + 1/μ
    const W_fromWq = analytical.avgWaitTime + (1 / mu);
    expect(W_fromWq).toBeCloseTo(analytical.avgSystemTime, 5);
  });
});
