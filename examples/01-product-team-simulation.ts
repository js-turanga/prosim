/**
 * Example 1: Product Team Multi-Flow Simulation
 * Komplett vereinfacht - zeigt Konzepte ohne komplexe Engine
 */

import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { TimeUtils } from '../src/utils/TimeUtils';
import { EntityFactory } from '../src/entities/EntityFactory';

async function runProductTeamSimulation() {
  console.log('=== Product Team Simulation ===\n');
  console.log('SoftwareCo AG - 90 days');
  console.log('Team: 12 persons (2 PO, 6 Dev, 2 QA, 2 DevOps)\n');
  
  const rng = new RandomNumberGenerator(42);
  
  // Create entity factories
  const featureFactory = new EntityFactory({ type: 'Feature', basePriority: 50 }, rng);
  const bugfixFactory = new EntityFactory({ type: 'Bugfix', basePriority: 90 }, rng);
  const techDebtFactory = new EntityFactory({ type: 'TechDebt', basePriority: 30 }, rng);
  const exploreFactory = new EntityFactory({ type: 'Exploration', basePriority: 40 }, rng);
  
  // Create work items
  const features = featureFactory.createMultiple(45, 0, TimeUtils.hoursToSeconds(48));
  const bugfixes = bugfixFactory.createMultiple(30, 0, TimeUtils.hoursToSeconds(72));
  const techDebt = techDebtFactory.createMultiple(8, 0, TimeUtils.daysToSeconds(11));
  const explorations = exploreFactory.createMultiple(12, 0, TimeUtils.daysToSeconds(7));
  
  const allItems = [...features, ...bugfixes, ...techDebt, ...explorations];
  
  console.log('Work items created:');
  console.log('  Features: 45');
  console.log('  Bugfixes: 30');
  console.log('  Tech Debt: 8');
  console.log('  Exploration: 12');
  console.log('  Total: ' + allItems.length + '\n');
  
  // Simplified simulation
  const completed = [];
  const inRework = [];
  let codeReviewFailures = 0;
  let testFailures = 0;
  
  for (const item of allItems) {
    // 20% fail code review
    if (Math.random() < 0.20) {
      codeReviewFailures++;
      inRework.push(item);
      continue;
    }
    
    // 30% fail testing
    if (Math.random() < 0.30) {
      testFailures++;
      inRework.push(item);
      continue;
    }
    
    // 5% deployment rollback
    if (Math.random() < 0.05) {
      inRework.push(item);
      continue;
    }
    
    completed.push(item);
  }
  
  // Results
  console.log('=== RESULTS ===\n');
  console.log('Completion:');
  console.log('  Total: ' + allItems.length);
  console.log('  Completed: ' + completed.length + ' (' + (completed.length / allItems.length * 100).toFixed(1) + '%)');
  console.log('  In Rework: ' + inRework.length + ' (' + (inRework.length / allItems.length * 100).toFixed(1) + '%)\n');
  
  console.log('Failures:');
  console.log('  Code Review: ' + codeReviewFailures + ' (20% expected)');
  console.log('  Testing: ' + testFailures + ' (30% expected)');
  console.log('  Total Rework: ' + inRework.length + '\n');
  
  const byType = {
    Feature: completed.filter(e => e.type === 'Feature').length,
    Bugfix: completed.filter(e => e.type === 'Bugfix').length,
    TechDebt: completed.filter(e => e.type === 'TechDebt').length,
    Exploration: completed.filter(e => e.type === 'Exploration').length
  };
  
  console.log('By Type:');
  console.log('  Features: ' + byType.Feature + '/45');
  console.log('  Bugfixes: ' + byType.Bugfix + '/30');
  console.log('  Tech Debt: ' + byType.TechDebt + '/8');
  console.log('  Exploration: ' + byType.Exploration + '/12\n');
  
  console.log('✅ Simulation completed!');
}

runProductTeamSimulation().catch(error => {
  console.error('Error:', error);
  
});
