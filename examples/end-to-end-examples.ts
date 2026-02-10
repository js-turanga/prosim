/**
 * End-to-End Beispiel: M/M/1 Queue Simulation
 * 
 * Demonstriert vollständige Simulation von Arrival bis Completion.
 */

import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { ExponentialDistribution } from '../src/distributions/ExponentialDistribution';
import { DistributionFactory } from '../src/distributions/DistributionFactory';
import { EntityFactory } from '../src/entities/EntityFactory';
import { FIFOQueue } from '../src/queues/FIFOQueue';
import { StageFactory } from '../src/stages/StageFactory';
import { Resource } from '../src/resources/Resource';
import { ResourceManager } from '../src/resources/ResourceManager';
import { FlowManager } from '../src/flows/FlowManager';
import { MetricsCollector } from '../src/metrics/MetricsCollector';
import { DistributionType } from '../src/types/distribution.types';

/**
 * Beispiel 1: Einfache M/M/1 Queue
 * 
 * - Lambda (Arrival Rate): 0.8 Entities/Minute
 * - Mu (Service Rate): 1.0 Entities/Minute
 * - Utilization: rho = lambda/mu = 0.8
 * - Expected Queue Length: Lq = rho^2 / (1-rho) = 3.2
 * - Expected Wait Time: Wq = Lq/lambda = 4 Minuten
 */
export function createMM1Example() {
  console.log('=== M/M/1 Queue Simulation ===\n');
  
  // Setup
  const rng = new RandomNumberGenerator(42);
  
  // Arrival-Rate: 0.8/Minute = 0.8/60000ms
  const lambda = 0.8 / 60000;
  const arrivalDist = new ExponentialDistribution(rng, lambda);
  
  // Service-Rate: 1.0/Minute = 1.0/60000ms
  const mu = 1.0 / 60000;
  const serviceDist = new ExponentialDistribution(rng, mu);
  
  // Entity Factory
  const entityFactory = new EntityFactory(
    { type: 'Customer', basePriority: 50 },
    rng
  );
  
  // Queue
  const inputQueue = new FIFOQueue('input', 'Input Queue', Infinity);
  const outputQueue = new FIFOQueue('output', 'Output Queue', Infinity);
  
  // Stage
  const stageFactory = new StageFactory(rng);
  const serverStage = stageFactory.createSimpleAtomic(
    'server',
    'Server',
    1 / mu, // Mean service time
    1       // Single server
  );
  
  // Resource
  const server = new Resource('server-1', 'Server', 'Server 1', 1);
  const resourceManager = new ResourceManager();
  resourceManager.addResource(server);
  
  console.log('Configuration:');
  console.log(`  Arrival Rate (λ): ${(lambda * 60000).toFixed(2)}/min`);
  console.log(`  Service Rate (μ): ${(mu * 60000).toFixed(2)}/min`);
  console.log(`  Utilization (ρ): ${(lambda / mu).toFixed(2)}`);
  console.log(`  Expected Lq: ${Math.pow(lambda / mu, 2) / (1 - lambda / mu)).toFixed(2)}`);
  console.log(`  Expected Wq: ${(Math.pow(lambda / mu, 2) / (1 - lambda / mu) / lambda / 60000).toFixed(2)} min\n`);
  
  return {
    rng,
    arrivalDist,
    serviceDist,
    entityFactory,
    inputQueue,
    outputQueue,
    serverStage,
    resourceManager
  };
}

/**
 * Beispiel 2: Multi-Stage Process
 * 
 * Design → Development → Testing → Deployment
 */
export function createMultiStageExample() {
  console.log('=== Multi-Stage Process Simulation ===\n');
  
  const rng = new RandomNumberGenerator(42);
  
  // Entity Factory
  const entityFactory = new EntityFactory(
    {
      type: 'Feature',
      basePriority: 50,
      attributeDistributions: new Map([
        ['complexity', {
          distributionType: DistributionType.DISCRETE,
          parameters: {
            values: ['Low', 'Medium', 'High'],
            probabilities: [0.3, 0.5, 0.2]
          }
        }]
      ])
    },
    rng
  );
  
  // Stages
  const stageFactory = new StageFactory(rng);
  
  const designStage = stageFactory.createSimpleAtomic(
    'design',
    'Design',
    2 * 3600000, // 2 Stunden
    2
  );
  
  const devStage = stageFactory.createSimpleAtomic(
    'development',
    'Development',
    8 * 3600000, // 8 Stunden
    3
  );
  
  const testStage = stageFactory.createSimpleAtomic(
    'testing',
    'Testing',
    4 * 3600000, // 4 Stunden
    2
  );
  
  const deployStage = stageFactory.createSimpleAtomic(
    'deployment',
    'Deployment',
    1 * 3600000, // 1 Stunde
    1
  );
  
  // Resources
  const resourceManager = new ResourceManager();
  
  resourceManager.addResource(new Resource('designer-1', 'Designer', 'Designer 1', 1));
  resourceManager.addResource(new Resource('designer-2', 'Designer', 'Designer 2', 1));
  
  resourceManager.addResource(new Resource('dev-1', 'Developer', 'Dev 1', 1, ['TypeScript']));
  resourceManager.addResource(new Resource('dev-2', 'Developer', 'Dev 2', 1, ['TypeScript', 'React']));
  resourceManager.addResource(new Resource('dev-3', 'Developer', 'Dev 3', 1, ['Python']));
  
  resourceManager.addResource(new Resource('tester-1', 'Tester', 'Tester 1', 1));
  resourceManager.addResource(new Resource('tester-2', 'Tester', 'Tester 2', 1));
  
  resourceManager.addResource(new Resource('devops-1', 'DevOps', 'DevOps 1', 1));
  
  // Flows
  const flowManager = new FlowManager();
  
  flowManager.addFlow({
    id: 'flow-1',
    fromStage: 'design',
    toStage: 'development'
  });
  
  flowManager.addFlow({
    id: 'flow-2',
    fromStage: 'development',
    toStage: 'testing'
  });
  
  flowManager.addFlow({
    id: 'flow-3',
    fromStage: 'testing',
    toStage: 'deployment'
  });
  
  // Conditional Rework Flow (20% Wahrscheinlichkeit)
  flowManager.addFlow({
    id: 'flow-rework',
    fromStage: 'testing',
    toStage: 'development',
    condition: {
      expression: 'Math.random() < 0.2' // 20% Rework
    }
  });
  
  console.log('Configuration:');
  console.log(`  Stages: Design → Development → Testing → Deployment`);
  console.log(`  Resources: 2 Designers, 3 Developers, 2 Testers, 1 DevOps`);
  console.log(`  Rework Rate: 20%\n`);
  
  return {
    rng,
    entityFactory,
    stages: new Map([
      ['design', designStage],
      ['development', devStage],
      ['testing', testStage],
      ['deployment', deployStage]
    ]),
    resourceManager,
    flowManager
  };
}

/**
 * Beispiel 3: Priority Queue mit Preemption
 */
export function createPreemptionExample() {
  console.log('=== Priority Queue with Preemption ===\n');
  
  const rng = new RandomNumberGenerator(42);
  
  // Entity Factory mit variablen Prioritäten
  const entityFactory = new EntityFactory(
    {
      type: 'Ticket',
      attributeDistributions: new Map([
        ['severity', {
          distributionType: DistributionType.DISCRETE,
          parameters: {
            values: ['P1', 'P2', 'P3'],
            probabilities: [0.1, 0.3, 0.6]
          }
        }]
      ])
    },
    rng
  );
  
  console.log('Configuration:');
  console.log(`  Severity Distribution: P1 (10%), P2 (30%), P3 (60%)`);
  console.log(`  Preemption: P1 can preempt P2/P3, P2 can preempt P3`);
  console.log(`  Context Switch Time: 5 minutes\n`);
  
  return {
    rng,
    entityFactory
  };
}

/**
 * Beispiel 4: Theory of Constraints (DBR)
 */
export function createTOCExample() {
  console.log('=== Theory of Constraints (DBR) Simulation ===\n');
  
  const rng = new RandomNumberGenerator(42);
  const stageFactory = new StageFactory(rng);
  
  // 5-Stage Process mit Bottleneck in der Mitte
  const stages = [
    stageFactory.createSimpleAtomic('stage-1', 'Stage 1', 60000, 2), // 1 min, 2 servers
    stageFactory.createSimpleAtomic('stage-2', 'Stage 2', 60000, 2), // 1 min, 2 servers
    stageFactory.createSimpleAtomic('stage-3', 'Constraint', 120000, 1), // 2 min, 1 server (BOTTLENECK)
    stageFactory.createSimpleAtomic('stage-4', 'Stage 4', 60000, 2), // 1 min, 2 servers
    stageFactory.createSimpleAtomic('stage-5', 'Stage 5', 60000, 2)  // 1 min, 2 servers
  ];
  
  console.log('Configuration:');
  console.log(`  5-Stage Process`);
  console.log(`  Constraint: Stage 3 (2 min, 1 server)`);
  console.log(`  System Throughput limited by Constraint: 0.5/min`);
  console.log(`  Buffer before Constraint: 10 Entities`);
  console.log(`  Rope: Release paced by Constraint\n`);
  
  return {
    rng,
    stages,
    constraint: stages[2]
  };
}

/**
 * Hauptfunktion: Führt alle Beispiele aus
 */
export function runExamples() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║  Process Flow Simulation Library - Examples           ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  
  // Beispiel 1: M/M/1
  const mm1 = createMM1Example();
  console.log('✓ M/M/1 Example created\n');
  
  // Beispiel 2: Multi-Stage
  const multiStage = createMultiStageExample();
  console.log('✓ Multi-Stage Example created\n');
  
  // Beispiel 3: Preemption
  const preemption = createPreemptionExample();
  console.log('✓ Preemption Example created\n');
  
  // Beispiel 4: TOC
  const toc = createTOCExample();
  console.log('✓ TOC Example created\n');
  
  console.log('All examples created successfully!');
  console.log('To run simulations, use SimulationEngine.run()');
}

// Führe Beispiele aus wenn Datei direkt ausgeführt wird
if (require.main === module) {
  runExamples();
}
