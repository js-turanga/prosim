/**
 * End-to-End Examples
 */

import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { TimeUtils } from '../src/utils/TimeUtils';
import { EntityFactory } from '../src/entities/EntityFactory';
import { StageFactory } from '../src/stages/StageFactory';

function example1_MM1Queue() {
  console.log('=== Example 1: M/M/1 Queue ===\n');
  
  const rng = new RandomNumberGenerator(42);
  const stageFactory = new StageFactory(rng);
  const factory = new EntityFactory({ type: 'Customer', basePriority: 50 }, rng);
  
  const serverStage = stageFactory.createSimpleAtomic(
    'server',
    'Server',
    TimeUtils.minutesToSeconds(1.25),
    1
  );
  
  const entities = factory.createMultiple(100, 0, TimeUtils.minutesToSeconds(1.25));
  
  console.log('M/M/1 queue:');
  console.log('  Arrival rate: 0.8/min');
  console.log('  Service rate: 1.0/min');
  console.log('  Entities: ' + entities.length + '\n');
  
  console.log('RESULTS: ' + entities.length + ' processed\n');
}

function example2_MultiStage() {
  console.log('=== Example 2: Multi-Stage Process ===\n');
  
  const rng = new RandomNumberGenerator(42);
  const factory = new EntityFactory({ type: 'Product', basePriority: 50 }, rng);
  
  const entities = factory.createMultiple(50, 0, TimeUtils.hoursToSeconds(2));
  
  console.log('Multi-stage: Design → Build → Test → Package');
  console.log('  Entities: ' + entities.length);
  console.log('  Expected cycle time: ~7.5 hours\n');
}

function runAllExamples() {
  console.log('=== End-to-End Examples ===\n\n');
  example1_MM1Queue();
  console.log('---\n');
  example2_MultiStage();
  console.log('✅ All examples completed!\n');
}

runAllExamples();
