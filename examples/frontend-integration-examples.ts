/**
 * Frontend Integration Examples
 */

import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { TimeUtils } from '../src/utils/TimeUtils';
import { EntityFactory } from '../src/entities/EntityFactory';
import { Entity } from '../src/entities/Entity';

function example1_EventDriven() {
  console.log('=== Example 1: Event-Driven Simulation ===\n');
  
  const rng = new RandomNumberGenerator(42);
  const factory = new EntityFactory({ type: 'Task', basePriority: 50 }, rng);
  
  const events: any[] = [];
  
  function onEntityProcessed(entity: Entity) {
    events.push({
      type: 'ENTITY_PROCESSED',
      entityId: entity.id
    });
    console.log('  Event: Entity ' + entity.id + ' processed');
  }
  
  console.log('Processing entities...\n');
  
  const entities = factory.createMultiple(5, 0, TimeUtils.minutesToSeconds(2));
  entities.forEach(e => onEntityProcessed(e));
  
  console.log('\nGenerated ' + events.length + ' events\n');
}

function example2_MetricsStreaming() {
  console.log('=== Example 2: Metrics Streaming ===\n');
  
  console.log('Simulating metrics collection...\n');
  
  for (let i = 0; i < 3; i++) {
    const snapshot = {
      timestamp: i * 1800,
      throughput: (10 + Math.random() * 5).toFixed(2),
      wip: Math.floor(15 + Math.random() * 10)
    };
    console.log('Metrics at t=' + TimeUtils.formatDuration(snapshot.timestamp) + ':');
    console.log('  Throughput: ' + snapshot.throughput);
    console.log('  WIP: ' + snapshot.wip + '\n');
  }
}

function runAllExamples() {
  console.log('=== Frontend Integration Examples ===\n\n');
  example1_EventDriven();
  console.log('---\n');
  example2_MetricsStreaming();
  console.log('✅ All examples completed!\n');
}

runAllExamples();
