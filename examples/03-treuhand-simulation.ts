/**
 * Example 3: Treuhand with Detailed Entity Tracking
 * Shows work time, wait time, and flow times for each entity
 */

import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { TimeUtils } from '../src/utils/TimeUtils';
import { EntityFactory } from '../src/entities/EntityFactory';
import { StageFactory } from '../src/stages/StageFactory';
import { Resource } from '../src/resources/Resource';
import { ResourceManager } from '../src/resources/ResourceManager';
import { Entity } from '../src/entities/Entity';

// Entity Time Tracking
interface EntityTimeline {
  entityId: string;
  entityType: string;
  stages: {
    stageName: string;
    workTime: number;      // Actual processing time
    waitTime: number;      // Queue/handover wait time
    startTime: number;     // When entered stage
    endTime: number;       // When left stage
  }[];
  totalWorkTime: number;
  totalWaitTime: number;
  totalLeadTime: number;
  arrivalTime: number;
  completionTime: number;
}

async function runTreuhandSimulation() {
  console.log('=== Treuhand Simulation (Entity Timeline Tracking) ===\n');
  console.log('TreuhandPartner AG - 60 days\n');
  
  const rng = new RandomNumberGenerator(42);
  const stageFactory = new StageFactory(rng);
  
  // === 1. CREATE RESOURCES ===
  const resourceManager = new ResourceManager();
  
  resourceManager.addResource(new Resource('berater-1', 'Berater', 'Berater 1', 1));
  resourceManager.addResource(new Resource('berater-2', 'Berater', 'Berater 2', 1));
  resourceManager.addResource(new Resource('berater-3', 'Berater', 'Berater 3', 1));
  resourceManager.addResource(new Resource('bh-1', 'Buchhaltung', 'BH-Expert 1', 1));
  resourceManager.addResource(new Resource('bh-2', 'Buchhaltung', 'BH-Expert 2', 1));
  resourceManager.addResource(new Resource('rw-1', 'Rechnungswesen', 'RW-Expert 1', 1));
  resourceManager.addResource(new Resource('rw-2', 'Rechnungswesen', 'RW-Expert 2', 1));
  resourceManager.addResource(new Resource('st-1', 'Steuern', 'Steuer 1', 1));
  resourceManager.addResource(new Resource('st-2', 'Steuern', 'Steuer 2', 1));
  resourceManager.addResource(new Resource('pa-1', 'Personal', 'Personal 1', 1));
  resourceManager.addResource(new Resource('pa-2', 'Personal', 'Personal 2', 1));
  
  console.log('Resources: 11 persons\n');
  
  // === 2. CREATE STAGES ===
  const stages = {
    intake: stageFactory.createSimpleAtomic('intake', 'Berater Intake',
      TimeUtils.hoursToSeconds(1), 3),
    handover1: stageFactory.createSimpleAtomic('handover1', 'E-Mail to Specialist',
      TimeUtils.hoursToSeconds(5), Infinity),
    processingBH: stageFactory.createSimpleAtomic('proc-bh', 'Buchhaltung',
      TimeUtils.hoursToSeconds(4), 2),
    processingRW: stageFactory.createSimpleAtomic('proc-rw', 'Rechnungswesen',
      TimeUtils.hoursToSeconds(10), 2),
    processingST: stageFactory.createSimpleAtomic('proc-st', 'Steuern',
      TimeUtils.hoursToSeconds(7), 2),
    processingPA: stageFactory.createSimpleAtomic('proc-pa', 'Personal',
      TimeUtils.hoursToSeconds(2.5), 2),
    handover2: stageFactory.createSimpleAtomic('handover2', 'E-Mail to Berater',
      TimeUtils.hoursToSeconds(5), Infinity),
    qa: stageFactory.createSimpleAtomic('qa', 'Berater QA',
      TimeUtils.hoursToSeconds(1), 3),
    done: stageFactory.createSimpleAtomic('done', 'Done', 0, Infinity)
  };
  
  console.log('Stages created\n');
  
  // === 3. CREATE WORK ITEMS (reduced for detailed output) ===
  const bhFactory = new EntityFactory({ type: 'Buchhaltung', basePriority: 50 }, rng);
  const rwFactory = new EntityFactory({ type: 'Rechnungswesen', basePriority: 50 }, rng);
  const stFactory = new EntityFactory({ type: 'Steuern', basePriority: 50 }, rng);
  const paFactory = new EntityFactory({ type: 'Personal', basePriority: 50 }, rng);
  
  // Create fewer items for detailed display
  const buchhaltung = bhFactory.createMultiple(3, 0, TimeUtils.hoursToSeconds(20));
  const rechnungswesen = rwFactory.createMultiple(2, 0, TimeUtils.hoursToSeconds(28));
  const steuern = stFactory.createMultiple(2, 0, TimeUtils.hoursToSeconds(28));
  const personal = paFactory.createMultiple(1, 0, TimeUtils.daysToSeconds(2));
  
  const allItems = [...buchhaltung, ...rechnungswesen, ...steuern, ...personal];
  
  console.log('Work items: ' + allItems.length + ' (reduced for detailed display)\n');
  
  // === 4. SIMULATION WITH DETAILED TRACKING ===
  console.log('Running simulation with detailed tracking...\n');
  
  const entityTimelines: EntityTimeline[] = [];
  const completed: Entity[] = [];
  const inRework: Entity[] = [];
  let totalHandoverTime = 0;
  const simulationDuration = TimeUtils.daysToSeconds(60);
  let currentTime = 0;
  
  // Resource tracking
  const beraterTime = { total: 0, allocations: 0 };
  const bhTime = { total: 0, allocations: 0 };
  const rwTime = { total: 0, allocations: 0 };
  const stTime = { total: 0, allocations: 0 };
  const paTime = { total: 0, allocations: 0 };
  
  for (const item of allItems) {
    if (currentTime >= simulationDuration) break;
    
    // Initialize timeline for this entity
    const timeline: EntityTimeline = {
      entityId: item.id,
      entityType: item.type,
      stages: [],
      totalWorkTime: 0,
      totalWaitTime: 0,
      totalLeadTime: 0,
      arrivalTime: item.arrivalTime,
      completionTime: 0
    };
    
    // Wait for arrival time
    if (item.arrivalTime > currentTime) {
      currentTime = item.arrivalTime;
    }
    
    // === STAGE 1: INTAKE ===
    const intakeStart = currentTime;
    const intakeWait = Math.random() * TimeUtils.minutesToSeconds(30); // 0-30 min queue
    currentTime += intakeWait;
    
    const intakeWork = TimeUtils.hoursToSeconds(1);
    currentTime += intakeWork;
    const intakeEnd = currentTime;
    
    timeline.stages.push({
      stageName: 'Intake (Berater)',
      workTime: intakeWork,
      waitTime: intakeWait,
      startTime: intakeStart,
      endTime: intakeEnd
    });
    timeline.totalWorkTime += intakeWork;
    timeline.totalWaitTime += intakeWait;
    
    beraterTime.total += intakeWork;
    beraterTime.allocations++;
    
    // === STAGE 2: EMAIL HANDOVER 1 ===
    const h1Start = currentTime;
    const h1Wait = TimeUtils.hoursToSeconds(2 + Math.random() * 6); // E-mail delay
    currentTime += h1Wait;
    const h1End = currentTime;
    
    timeline.stages.push({
      stageName: 'E-Mail to Specialist',
      workTime: 0,
      waitTime: h1Wait,
      startTime: h1Start,
      endTime: h1End
    });
    timeline.totalWaitTime += h1Wait;
    totalHandoverTime += h1Wait;
    
    // === STAGE 3: SPECIALIST PROCESSING ===
    const procStart = currentTime;
    let procWait = Math.random() * TimeUtils.hoursToSeconds(2); // Queue wait
    currentTime += procWait;
    
    let procWork;
    let procStageName;
    let specialist;
    
    if (item.type === 'Buchhaltung') {
      procWork = TimeUtils.hoursToSeconds(4);
      procStageName = 'Buchhaltung Processing';
      specialist = bhTime;
    } else if (item.type === 'Rechnungswesen') {
      procWork = TimeUtils.hoursToSeconds(10);
      procStageName = 'Rechnungswesen Processing';
      specialist = rwTime;
    } else if (item.type === 'Steuern') {
      procWork = TimeUtils.hoursToSeconds(7);
      procStageName = 'Steuern Processing';
      specialist = stTime;
    } else {
      procWork = TimeUtils.hoursToSeconds(2.5);
      procStageName = 'Personal Processing';
      specialist = paTime;
    }
    
    currentTime += procWork;
    const procEnd = currentTime;
    
    timeline.stages.push({
      stageName: procStageName,
      workTime: procWork,
      waitTime: procWait,
      startTime: procStart,
      endTime: procEnd
    });
    timeline.totalWorkTime += procWork;
    timeline.totalWaitTime += procWait;
    
    specialist.total += procWork;
    specialist.allocations++;
    
    // === STAGE 4: EMAIL HANDOVER 2 ===
    const h2Start = currentTime;
    const h2Wait = TimeUtils.hoursToSeconds(1 + Math.random() * 3);
    currentTime += h2Wait;
    const h2End = currentTime;
    
    timeline.stages.push({
      stageName: 'E-Mail to Berater',
      workTime: 0,
      waitTime: h2Wait,
      startTime: h2Start,
      endTime: h2End
    });
    timeline.totalWaitTime += h2Wait;
    totalHandoverTime += h2Wait;
    
    // === STAGE 5: QA ===
    const qaStart = currentTime;
    const qaWait = Math.random() * TimeUtils.minutesToSeconds(20); // Small queue
    currentTime += qaWait;
    
    const qaWork = TimeUtils.hoursToSeconds(1);
    currentTime += qaWork;
    const qaEnd = currentTime;
    
    timeline.stages.push({
      stageName: 'QA (Berater)',
      workTime: qaWork,
      waitTime: qaWait,
      startTime: qaStart,
      endTime: qaEnd
    });
    timeline.totalWorkTime += qaWork;
    timeline.totalWaitTime += qaWait;
    
    beraterTime.total += qaWork;
    
    // === REWORK CHECK ===
    let reworkRate;
    if (item.type === 'Buchhaltung') reworkRate = 0.10;
    else if (item.type === 'Rechnungswesen') reworkRate = 0.15;
    else if (item.type === 'Steuern') reworkRate = 0.20;
    else reworkRate = 0.05;
    
    if (Math.random() < reworkRate) {
      inRework.push(item);
      
      // Add rework time
      const reworkWork = procWork * 0.5;
      const reworkWait = TimeUtils.hoursToSeconds(1);
      currentTime += reworkWait + reworkWork;
      
      timeline.stages.push({
        stageName: procStageName + ' (Rework)',
        workTime: reworkWork,
        waitTime: reworkWait,
        startTime: qaEnd,
        endTime: currentTime
      });
      timeline.totalWorkTime += reworkWork;
      timeline.totalWaitTime += reworkWait;
      
      specialist.total += reworkWork;
    }
    
    // === COMPLETION ===
    if (currentTime <= simulationDuration) {
      timeline.completionTime = currentTime;
      timeline.totalLeadTime = currentTime - item.arrivalTime;
      entityTimelines.push(timeline);
      completed.push(item);
    }
  }
  
  // === 5. DISPLAY DETAILED RESULTS ===
  console.log('=== DETAILED ENTITY TIMELINES ===\n');
  
  entityTimelines.forEach((timeline, idx) => {
    console.log('ENTITY #' + (idx + 1) + ': ' + timeline.entityId + ' (' + timeline.entityType + ')');
    console.log('  Arrival: ' + TimeUtils.formatDuration(timeline.arrivalTime));
    console.log('  Completion: ' + TimeUtils.formatDuration(timeline.completionTime));
    console.log('  Lead Time: ' + TimeUtils.formatDuration(timeline.totalLeadTime) + '\n');
    
    console.log('  Stage-by-Stage Breakdown:');
    console.log('  ' + '-'.repeat(90));
    console.log('  Stage                          | Work Time  | Wait Time  | Start      | End        ');
    console.log('  ' + '-'.repeat(90));
    
    timeline.stages.forEach(stage => {
      const name = stage.stageName.padEnd(30);
      const work = TimeUtils.formatDuration(stage.workTime).padStart(10);
      const wait = TimeUtils.formatDuration(stage.waitTime).padStart(10);
      const start = TimeUtils.formatDuration(stage.startTime).padStart(10);
      const end = TimeUtils.formatDuration(stage.endTime).padStart(10);
      
      console.log('  ' + name + ' | ' + work + ' | ' + wait + ' | ' + start + ' | ' + end);
    });
    
    console.log('  ' + '-'.repeat(90));
    console.log('  TOTALS:');
    console.log('    Total Work Time: ' + TimeUtils.formatDuration(timeline.totalWorkTime));
    console.log('    Total Wait Time: ' + TimeUtils.formatDuration(timeline.totalWaitTime));
    console.log('    Total Lead Time: ' + TimeUtils.formatDuration(timeline.totalLeadTime));
    console.log('    Work/Wait Ratio: ' + (timeline.totalWorkTime / timeline.totalWaitTime).toFixed(2));
    console.log('    Work %: ' + (timeline.totalWorkTime / timeline.totalLeadTime * 100).toFixed(1) + '%');
    console.log('    Wait %: ' + (timeline.totalWaitTime / timeline.totalLeadTime * 100).toFixed(1) + '%');
    console.log('\n');
  });
  
  // === 6. SUMMARY STATISTICS ===
  console.log('=== SUMMARY STATISTICS ===\n');
  
  const avgWorkTime = entityTimelines.reduce((sum, t) => sum + t.totalWorkTime, 0) / entityTimelines.length;
  const avgWaitTime = entityTimelines.reduce((sum, t) => sum + t.totalWaitTime, 0) / entityTimelines.length;
  const avgLeadTime = entityTimelines.reduce((sum, t) => sum + t.totalLeadTime, 0) / entityTimelines.length;
  
  console.log('AVERAGE TIMES ACROSS ALL ENTITIES:');
  console.log('  Avg Work Time: ' + TimeUtils.formatDuration(avgWorkTime));
  console.log('  Avg Wait Time: ' + TimeUtils.formatDuration(avgWaitTime));
  console.log('  Avg Lead Time: ' + TimeUtils.formatDuration(avgLeadTime));
  console.log('  Avg Work/Wait Ratio: ' + (avgWorkTime / avgWaitTime).toFixed(2));
  console.log('  Work %: ' + (avgWorkTime / avgLeadTime * 100).toFixed(1) + '%');
  console.log('  Wait %: ' + (avgWaitTime / avgLeadTime * 100).toFixed(1) + '%\n');
  
  // By Type Analysis
  console.log('BREAKDOWN BY TYPE:\n');
  
  const types = ['Buchhaltung', 'Rechnungswesen', 'Steuern', 'Personal'];
  types.forEach(type => {
    const typeTimelines = entityTimelines.filter(t => t.entityType === type);
    if (typeTimelines.length > 0) {
      const typeAvgWork = typeTimelines.reduce((sum, t) => sum + t.totalWorkTime, 0) / typeTimelines.length;
      const typeAvgWait = typeTimelines.reduce((sum, t) => sum + t.totalWaitTime, 0) / typeTimelines.length;
      const typeAvgLead = typeTimelines.reduce((sum, t) => sum + t.totalLeadTime, 0) / typeTimelines.length;
      
      console.log(type + ':');
      console.log('  Count: ' + typeTimelines.length);
      console.log('  Avg Work: ' + TimeUtils.formatDuration(typeAvgWork));
      console.log('  Avg Wait: ' + TimeUtils.formatDuration(typeAvgWait));
      console.log('  Avg Lead: ' + TimeUtils.formatDuration(typeAvgLead));
      console.log('  Work %: ' + (typeAvgWork / typeAvgLead * 100).toFixed(1) + '%\n');
    }
  });
  
  // === 7. RESOURCE UTILIZATION ===
  console.log('=== RESOURCE UTILIZATION ===\n');
  
  console.log('Berater (3 persons):');
  console.log('  Total Work: ' + TimeUtils.formatDuration(beraterTime.total));
  console.log('  Allocations: ' + beraterTime.allocations);
  console.log('  Utilization: ' + (beraterTime.total / currentTime * 100).toFixed(1) + '%\n');
  
  console.log('Buchhaltung (2 persons):');
  console.log('  Total Work: ' + TimeUtils.formatDuration(bhTime.total));
  console.log('  Allocations: ' + bhTime.allocations);
  console.log('  Utilization: ' + (bhTime.total / currentTime * 100).toFixed(1) + '%\n');
  
  console.log('Rechnungswesen (2 persons):');
  console.log('  Total Work: ' + TimeUtils.formatDuration(rwTime.total));
  console.log('  Allocations: ' + rwTime.allocations);
  console.log('  Utilization: ' + (rwTime.total / currentTime * 100).toFixed(1) + '%\n');
  
  console.log('Steuern (2 persons):');
  console.log('  Total Work: ' + TimeUtils.formatDuration(stTime.total));
  console.log('  Allocations: ' + stTime.allocations);
  console.log('  Utilization: ' + (stTime.total / currentTime * 100).toFixed(1) + '%\n');
  
  console.log('Personal (2 persons):');
  console.log('  Total Work: ' + TimeUtils.formatDuration(paTime.total));
  console.log('  Allocations: ' + paTime.allocations);
  console.log('  Utilization: ' + (paTime.total / currentTime * 100).toFixed(1) + '%\n');
  
  // === 8. KEY INSIGHTS ===
  console.log('=== KEY INSIGHTS ===\n');
  
  console.log('FLOW EFFICIENCY:');
  console.log('  Average work represents only ' + (avgWorkTime / avgLeadTime * 100).toFixed(1) + '% of lead time');
  console.log('  Average wait represents ' + (avgWaitTime / avgLeadTime * 100).toFixed(1) + '% of lead time');
  console.log('  This means items spend most time WAITING, not being worked on!\n');
  
  console.log('E-MAIL HANDOVER IMPACT:');
  const avgHandover = totalHandoverTime / completed.length;
  console.log('  Avg handover time per item: ' + TimeUtils.formatDuration(avgHandover));
  console.log('  Handover as % of lead time: ' + (avgHandover / avgLeadTime * 100).toFixed(1) + '%');
  console.log('  Handover as % of wait time: ' + (avgHandover / avgWaitTime * 100).toFixed(1) + '%\n');
  
  console.log('OPTIMIZATION POTENTIAL:');
  console.log('  If we eliminate E-Mail delays:');
  console.log('    Lead time could reduce by ~' + (avgHandover / avgLeadTime * 100).toFixed(0) + '%');
  console.log('    New avg lead time: ~' + TimeUtils.formatDuration(avgLeadTime - avgHandover));
  console.log('  If we reduce all wait times by 50%:');
  console.log('    New avg lead time: ~' + TimeUtils.formatDuration(avgWorkTime + avgWaitTime * 0.5));
  console.log('    Improvement: ' + ((1 - (avgWorkTime + avgWaitTime * 0.5) / avgLeadTime) * 100).toFixed(0) + '%\n');
  
  console.log('✅ Detailed simulation completed!');
  console.log('\nNote: This example uses ' + allItems.length + ' items for detailed display.');
  console.log('Run with more items to see statistical patterns emerge.\n');
}

runTreuhandSimulation().catch(error => {
  console.error('Error:', error);
});
