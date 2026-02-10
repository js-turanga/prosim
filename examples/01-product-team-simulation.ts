/**
 * Example 1: Product Team Multi-Flow Simulation mit Rework
 * 
 * Simuliert ein Software-Entwicklungs-Team über 90 Tage mit:
 * - 4 Flows: Exploration, Development, Integration, Operations
 * - Rework-Loops bei Test-Failures
 * - Realistic Resource Contention
 * - WIP Limits
 * - Source Tracking & Fair Scheduling
 */

import {
  ProcessFlowModel,
  SimulationConfig,
  SimulationEngine,
  TimeUtils,
  YAMLLoader,
  ResultsExporter,
  SourceTrackingMetrics,
  FairSchedulingManager,
  DEFAULT_FAIR_SCHEDULING_POLICY
} from '../src';

async function runProductTeamSimulation() {
  console.log('=== Product Team Multi-Flow Simulation ===\n');
  
  // === 1. LOAD MODEL FROM YAML ===
  console.log('Loading model from YAML...');
  const model = await YAMLLoader.loadModel('./examples/01-product-team-model.yaml');
  console.log(`✓ Loaded: ${model.name}`);
  console.log(`  Processes: ${model.processes.length}`);
  console.log(`  Resources: ${model.resources.length}`);
  console.log(`  Arrivals: ${model.arrivals.length}\n`);
  
  // === 2. CREATE SIMULATION ENGINE ===
  console.log('Initializing simulation engine...');
  const engine = new SimulationEngine(model);
  
  // === 3. SETUP SOURCE TRACKING ===
  const sourceMetrics = new SourceTrackingMetrics();
  sourceMetrics.start(0);
  
  // === 4. SETUP FAIR SCHEDULING ===
  const fairScheduling = new FairSchedulingManager({
    ...DEFAULT_FAIR_SCHEDULING_POLICY,
    agingInterval: TimeUtils.hoursToSeconds(12),
    agingIncrement: 5,
    starvationThreshold: TimeUtils.daysToSeconds(3),
    starvationBoost: 20
  });
  
  // === 5. REGISTER CALLBACKS ===
  
  // Track Rework Events
  let reworkCount = 0;
  let codeReviewRework = 0;
  let integrationRework = 0;
  
  engine.onEvent('PROCESSING_END', (event) => {
    const entity = event.entity;
    const stage = event.stage;
    
    // Code Review Failure
    if (stage.id === 'code-review' && Math.random() > 0.8) {
      entity.setAttribute('codeReviewPassed', false);
      codeReviewRework++;
      reworkCount++;
    } else if (stage.id === 'code-review') {
      entity.setAttribute('codeReviewPassed', true);
    }
    
    // Integration Test Failure (30%)
    if (stage.id === 'integration-testing' && Math.random() > 0.7) {
      entity.setAttribute('integrationTestPassed', false);
      entity.updatePriority(80, 'REPRIORITIZATION', event.timestamp, 'Integration failure - urgent fix');
      integrationRework++;
      reworkCount++;
    } else if (stage.id === 'integration-testing') {
      entity.setAttribute('integrationTestPassed', true);
    }
    
    // Exploration Decision (60% Go)
    if (stage.id === 'exploration-decision') {
      entity.setAttribute('approved', Math.random() < 0.6);
    }
    
    // Track source metrics
    sourceMetrics.recordDequeue(entity, event.timestamp);
  });
  
  engine.onEvent('QUEUE_ENTERED', (event) => {
    sourceMetrics.recordEnqueue(event.entity, event.timestamp);
    
    // Fair Scheduling
    if (fairScheduling.shouldAge(event.timestamp)) {
      fairScheduling.performAging(event.queue, event.timestamp);
    }
  });
  
  // === 6. RUN SIMULATION ===
  console.log('\nRunning simulation...');
  console.log(`Duration: ${TimeUtils.formatDuration(model.simulation.runDuration)}`);
  console.log(`Warmup: ${TimeUtils.formatDuration(model.simulation.warmupPeriod)}`);
  console.log(`Replications: ${model.simulation.replications}\n`);
  
  const startTime = Date.now();
  const results = await engine.run();
  const endTime = Date.now();
  
  console.log(`✓ Simulation completed in ${((endTime - startTime) / 1000).toFixed(2)}s\n`);
  
  // === 7. ANALYZE RESULTS ===
  
  console.log('=== SYSTEM METRICS ===');
  console.log(`Throughput: ${results.systemMetrics.throughput.toFixed(2)} items/second`);
  console.log(`  = ${(results.systemMetrics.throughput * 86400).toFixed(1)} items/day`);
  console.log(`Completed Entities: ${results.systemMetrics.completedEntities}`);
  console.log(`Average Lead Time: ${TimeUtils.formatDuration(results.systemMetrics.averageLeadTime)}`);
  console.log(`Average Cycle Time: ${TimeUtils.formatDuration(results.systemMetrics.averageCycleTime)}`);
  console.log(`Average WIP: ${results.systemMetrics.averageWIP.toFixed(2)}`);
  console.log(`Max WIP: ${results.systemMetrics.maxWIP}`);
  console.log(`Total Rework Events: ${reworkCount}`);
  console.log(`  Code Review Rework: ${codeReviewRework}`);
  console.log(`  Integration Rework: ${integrationRework}`);
  console.log('');
  
  // === 8. STAGE ANALYSIS ===
  
  console.log('=== STAGE METRICS (Top Bottlenecks) ===');
  const stageMetrics = Object.entries(results.stageMetrics)
    .map(([id, metrics]) => ({ id, ...metrics }))
    .sort((a, b) => b.averageQueueLength - a.averageQueueLength)
    .slice(0, 5);
  
  for (const stage of stageMetrics) {
    console.log(`\n${stage.id}:`);
    console.log(`  Utilization: ${(stage.utilizationRate * 100).toFixed(1)}%`);
    console.log(`  Avg Queue Length: ${stage.averageQueueLength.toFixed(2)}`);
    console.log(`  Max Queue Length: ${stage.maxQueueLength}`);
    console.log(`  Avg Wait Time: ${TimeUtils.formatDuration(stage.averageWaitTime)}`);
    console.log(`  Throughput: ${stage.throughput}`);
  }
  console.log('');
  
  // === 9. RESOURCE ANALYSIS ===
  
  console.log('=== RESOURCE UTILIZATION ===');
  for (const [resourceId, metrics] of Object.entries(results.resourceMetrics)) {
    console.log(`${resourceId}:`);
    console.log(`  Utilization: ${(metrics.utilizationRate * 100).toFixed(1)}%`);
    console.log(`  Total Allocations: ${metrics.totalAllocations}`);
    console.log(`  Avg Allocated: ${metrics.averageAllocated.toFixed(2)}`);
  }
  console.log('');
  
  // === 10. SOURCE TRACKING ANALYSIS ===
  
  console.log('=== SOURCE TRACKING ANALYSIS ===');
  const sourceAnalysis = sourceMetrics.getSourceAnalysis(
    model.simulation.runDuration
  );
  
  console.log('\nSources by Throughput:');
  for (const { source, metrics } of sourceAnalysis.sources.slice(0, 5)) {
    console.log(`\n${source}:`);
    console.log(`  Throughput: ${metrics.throughput.toFixed(4)} items/s`);
    console.log(`  Total Dequeued: ${metrics.totalDequeued}`);
    console.log(`  Avg Wait Time: ${TimeUtils.formatDuration(metrics.averageWaitTime)}`);
    console.log(`  Fairness Ratio: ${metrics.fairnessRatio.toFixed(2)}`);
    console.log(`  Starvation Time: ${TimeUtils.formatDuration(metrics.starvationTime)}`);
  }
  
  if (sourceAnalysis.problems.length > 0) {
    console.log('\n⚠️  Problems Detected:');
    for (const problem of sourceAnalysis.problems) {
      console.log(`  [${problem.severity}] ${problem.source}: ${problem.description}`);
    }
  }
  
  if (sourceAnalysis.recommendations.length > 0) {
    console.log('\n💡 Recommendations:');
    for (const rec of sourceAnalysis.recommendations) {
      console.log(`  - ${rec}`);
    }
  }
  console.log('');
  
  // === 11. FAIR SCHEDULING REPORT ===
  
  console.log('=== FAIR SCHEDULING REPORT ===');
  const fairnessReport = fairScheduling.getFairnessReport(
    model.simulation.runDuration
  );
  
  console.log(`Overall Fairness Index: ${fairnessReport.overallFairness.toFixed(3)}`);
  console.log(`  (1.0 = perfect, >0.8 = good, <0.7 = unfair)`);
  
  const agingStats = fairnessReport.agingStatistics;
  console.log(`\nAging Statistics:`);
  console.log(`  Total Operations: ${agingStats.totalAgingOperations}`);
  console.log(`  Entities Aged: ${agingStats.entitiesAged}`);
  console.log(`  Avg Priority Increase: ${agingStats.averagePriorityIncrease.toFixed(2)}`);
  console.log(`  Prevented Starvations: ${agingStats.preventedStarvations}`);
  
  if (fairnessReport.issues.length > 0) {
    console.log('\n⚠️  Fairness Issues:');
    for (const issue of fairnessReport.issues) {
      console.log(`  - ${issue}`);
    }
  }
  console.log('');
  
  // === 12. ENTITY TYPE BREAKDOWN ===
  
  console.log('=== ENTITY TYPE BREAKDOWN ===');
  const entityTypes = new Map<string, number>();
  const entityLeadTimes = new Map<string, number[]>();
  
  for (const entity of results.completedEntities) {
    const type = entity.type;
    entityTypes.set(type, (entityTypes.get(type) || 0) + 1);
    
    if (!entityLeadTimes.has(type)) {
      entityLeadTimes.set(type, []);
    }
    
    const leadTime = entity.calculateLeadTime(model.simulation.runDuration);
    entityLeadTimes.get(type)!.push(leadTime);
  }
  
  for (const [type, count] of entityTypes) {
    const leadTimes = entityLeadTimes.get(type)!;
    const avgLeadTime = leadTimes.reduce((a, b) => a + b, 0) / leadTimes.length;
    
    console.log(`\n${type}:`);
    console.log(`  Count: ${count}`);
    console.log(`  Avg Lead Time: ${TimeUtils.formatDuration(avgLeadTime)}`);
    console.log(`  Min Lead Time: ${TimeUtils.formatDuration(Math.min(...leadTimes))}`);
    console.log(`  Max Lead Time: ${TimeUtils.formatDuration(Math.max(...leadTimes))}`);
  }
  console.log('');
  
  // === 13. REWORK ANALYSIS ===
  
  console.log('=== REWORK ANALYSIS ===');
  console.log(`Total Rework Events: ${reworkCount}`);
  console.log(`  Code Review Failures: ${codeReviewRework} (${((codeReviewRework / reworkCount) * 100).toFixed(1)}%)`);
  console.log(`  Integration Test Failures: ${integrationRework} (${((integrationRework / reworkCount) * 100).toFixed(1)}%)`);
  
  const reworkRate = reworkCount / results.systemMetrics.completedEntities;
  console.log(`Rework Rate: ${(reworkRate * 100).toFixed(1)}%`);
  
  if (reworkRate > 0.3) {
    console.log('\n⚠️  High rework rate detected!');
    console.log('   Consider:');
    console.log('   - Improve code review process');
    console.log('   - Add more automated testing');
    console.log('   - Increase testing capacity');
  }
  console.log('');
  
  // === 14. BOTTLENECK IDENTIFICATION ===
  
  console.log('=== BOTTLENECK ANALYSIS ===');
  const bottlenecks = Object.entries(results.stageMetrics)
    .map(([id, metrics]) => ({
      id,
      score: metrics.utilizationRate * metrics.averageQueueLength
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  
  console.log('Top 3 Bottlenecks (Utilization × Queue Length):');
  for (let i = 0; i < bottlenecks.length; i++) {
    const stage = bottlenecks[i];
    const metrics = results.stageMetrics[stage.id];
    console.log(`\n${i + 1}. ${stage.id}`);
    console.log(`   Score: ${stage.score.toFixed(2)}`);
    console.log(`   Utilization: ${(metrics.utilizationRate * 100).toFixed(1)}%`);
    console.log(`   Avg Queue: ${metrics.averageQueueLength.toFixed(2)}`);
    console.log(`   Recommendation: ${getBottleneckRecommendation(metrics)}`);
  }
  console.log('');
  
  // === 15. EXPORT RESULTS ===
  
  console.log('=== EXPORTING RESULTS ===');
  const exporter = new ResultsExporter();
  
  await exporter.exportToJSON(results, './examples/01-product-team-results.json');
  console.log('✓ JSON exported to: ./examples/01-product-team-results.json');
  
  await exporter.exportToCSV(results, './examples/01-product-team-results.csv');
  console.log('✓ CSV exported to: ./examples/01-product-team-results.csv');
  
  await exporter.exportToHTML(results, './examples/01-product-team-report.html');
  console.log('✓ HTML report: ./examples/01-product-team-report.html');
  
  console.log('\n=== SIMULATION COMPLETE ===\n');
}

/**
 * Gibt Empfehlung für Bottleneck
 */
function getBottleneckRecommendation(metrics: any): string {
  if (metrics.utilizationRate > 0.9) {
    return 'Add more capacity (resources)';
  }
  if (metrics.averageQueueLength > 5) {
    return 'Implement WIP limits or increase parallelism';
  }
  if (metrics.averageWaitTime > TimeUtils.daysToSeconds(2)) {
    return 'Prioritize this stage or reduce upstream flow';
  }
  return 'Monitor closely';
}

// === RUN SIMULATION ===
runProductTeamSimulation().catch(console.error);
