/**
 * Example 2: KANBAN Board with Complexity Classes
 */

import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { TimeUtils } from '../src/utils/TimeUtils';
import { EntityFactory } from '../src/entities/EntityFactory';

async function runKanbanSimulation() {
  console.log('=== KANBAN Board Simulation ===\n');
  console.log('AgileWorks GmbH - 60 days\n');
  
  const rng = new RandomNumberGenerator(42);
  
  // Create work items by complexity
  const smallFactory = new EntityFactory({ type: 'Small', basePriority: 50 }, rng);
  const mediumFactory = new EntityFactory({ type: 'Medium', basePriority: 50 }, rng);
  const largeFactory = new EntityFactory({ type: 'Large', basePriority: 50 }, rng);
  const xlFactory = new EntityFactory({ type: 'XL', basePriority: 50 }, rng);
  
  const small = smallFactory.createMultiple(30, 0, TimeUtils.hoursToSeconds(12));
  const medium = mediumFactory.createMultiple(50, 0, TimeUtils.hoursToSeconds(18));
  const large = largeFactory.createMultiple(15, 0, TimeUtils.daysToSeconds(2));
  const xl = xlFactory.createMultiple(5, 0, TimeUtils.daysToSeconds(5));
  
  const allItems = [...small, ...medium, ...large, ...xl];
  
  console.log('Work items by complexity:');
  console.log('  Small (1-2 SP): 30');
  console.log('  Medium (3-5 SP): 50');
  console.log('  Large (8-13 SP): 15');
  console.log('  XL (13-21 SP): 5');
  console.log('  Total: ' + allItems.length + '\n');
  
  // Simplified simulation
  const completed = [];
  const inProgress = [];
  const simulationDuration = TimeUtils.daysToSeconds(60);
  let currentTime = 0;
  
  for (const item of allItems) {
    if (currentTime >= simulationDuration) {
      inProgress.push(item);
      continue;
    }
    
    // 15% rework in review
    if (Math.random() < 0.15) {
      currentTime += TimeUtils.daysToSeconds(2);
    }
    
    // Processing time based on complexity
    let processingTime;
    if (item.type === 'Small') processingTime = TimeUtils.hoursToSeconds(6);
    else if (item.type === 'Medium') processingTime = TimeUtils.daysToSeconds(3);
    else if (item.type === 'Large') processingTime = TimeUtils.daysToSeconds(7);
    else processingTime = TimeUtils.daysToSeconds(15);
    
    currentTime += processingTime;
    
    if (currentTime <= simulationDuration) {
      completed.push(item);
    } else {
      inProgress.push(item);
    }
  }
  
  // Results
  console.log('=== RESULTS ===\n');
  console.log('Overall:');
  console.log('  Total: ' + allItems.length);
  console.log('  Completed: ' + completed.length + ' (' + (completed.length / allItems.length * 100).toFixed(1) + '%)');
  console.log('  In Progress: ' + inProgress.length);
  console.log('  Throughput: ' + (completed.length / 60 * 7).toFixed(1) + ' items/week\n');
  
  const byComplexity = {
    Small: completed.filter(e => e.type === 'Small').length,
    Medium: completed.filter(e => e.type === 'Medium').length,
    Large: completed.filter(e => e.type === 'Large').length,
    XL: completed.filter(e => e.type === 'XL').length
  };
  
  console.log('By Complexity:');
  console.log('  Small: ' + byComplexity.Small + '/30 (' + (byComplexity.Small / 30 * 100).toFixed(1) + '%)');
  console.log('  Medium: ' + byComplexity.Medium + '/50 (' + (byComplexity.Medium / 50 * 100).toFixed(1) + '%)');
  console.log('  Large: ' + byComplexity.Large + '/15 (' + (byComplexity.Large / 15 * 100).toFixed(1) + '%)');
  console.log('  XL: ' + byComplexity.XL + '/5 (' + (byComplexity.XL / 5 * 100).toFixed(1) + '%)\n');
  
  console.log('Cycle Time Estimates:');
  console.log('  Small: 1-3 days');
  console.log('  Medium: 4-8 days');
  console.log('  Large: 10-18 days');
  console.log('  XL: 18-30 days\n');
  
  console.log('✅ Simulation completed!');
}

runKanbanSimulation().catch(error => {
  console.error('Error:', error);
});
