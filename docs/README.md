# Process Flow Simulation Library

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Coverage](https://img.shields.io/badge/coverage-60%25-yellow.svg)]()
[![Status](https://img.shields.io/badge/status-beta-orange.svg)]()

**Wissenschaftlich fundierte Discrete Event Simulation für Process Flows, Queueing-Systeme und Kanban/Lean-Prozesse.**

Basierend auf dem "Process Flow Metamodell v1.0" kombiniert diese Library modernste Ansätze aus:
- **Queueing Theory** (M/M/c, M/G/c, Networks of Queues)
- **Theory of Constraints** (Drum-Buffer-Rope, DBR)
- **Discrete Event Simulation** (DES)
- **Kanban & Lean** (WIP-Limits, Flow Efficiency)
- **Scheduling Theory** (Preemption, Prioritization)

---

## 🚀 Quick Start

### Installation

```bash
npm install process-flow-sim
# oder
yarn add process-flow-sim
```

### Einfachstes Beispiel: M/M/1 Queue

```typescript
import { 
  RandomNumberGenerator,
  ExponentialDistribution,
  EntityFactory,
  StageFactory,
  Resource,
  ResourceManager
} from 'process-flow-sim';

// Setup
const rng = new RandomNumberGenerator(42);

// Arrivals: λ = 0.8/min
const arrivalDist = new ExponentialDistribution(rng, 0.8 / 60000);

// Service: μ = 1.0/min
const serviceDist = new ExponentialDistribution(rng, 1.0 / 60000);

// Entity Factory
const entityFactory = new EntityFactory({ type: 'Customer' }, rng);

// Stage (Server)
const stageFactory = new StageFactory(rng);
const server = stageFactory.createSimpleAtomic('server', 'Server', 60000, 1);

// Resource
const resourceManager = new ResourceManager();
resourceManager.addResource(new Resource('server-1', 'Server', 'Server 1', 1));

// Simulation durchführen...
// (Siehe vollständige Beispiele in /examples)
```

**Erwartete Metriken (M/M/1 mit ρ=0.8):**
- Utilization (ρ): 0.8
- Avg Queue Length (Lq): 3.2
- Avg Wait Time (Wq): 4 min
- Throughput: 0.8 entities/min

---

## 📚 Kernkonzepte

### 1. Entities (Arbeitseinheiten)

```typescript
const entity = new Entity('e1', 'Feature', 50, Date.now());

// Attribute hinzufügen
entity.setAttribute('businessValue', 1000);
entity.setAttribute('complexity', 'High');

// Priorität ändern
entity.updatePriority(80, PriorityChangeReason.SLA_PROXIMITY, timestamp);

// Statistiken berechnen
const stats = entity.calculateStatistics();
console.log(`Lead Time: ${stats.leadTime}ms`);
console.log(`Flow Efficiency: ${stats.flowEfficiency * 100}%`);
```

### 2. Queues (Warteschlangen)

Unterstützte Queue-Disziplinen:
- **FIFO** - First In, First Out
- **LIFO** - Last In, First Out (Stack)
- **Priority** - Nach Priorität sortiert
- **SJF** - Shortest Job First
- **EDD** - Earliest Due Date
- **Dynamic** - Dynamische Repriorisierung

```typescript
import { FIFOQueue, PriorityQueue, SJFQueue, EDDQueue } from 'process-flow-sim';

// FIFO Queue
const fifoQueue = new FIFOQueue('q1', 'FIFO Queue', 10, 5); // capacity=10, wipLimit=5

// Priority Queue
const priorityQueue = new PriorityQueue('q2', 'Priority Queue');

// SJF Queue
const sjfQueue = new SJFQueue('q3', 'SJF Queue', Infinity, 'estimatedTime');

// EDD Queue
const eddQueue = new EDDQueue('q4', 'EDD Queue', Infinity, 'LAST');
```

### 3. Stages (Verarbeitungsstationen)

**Atomic Stage** - Führt Arbeit aus:

```typescript
const stage = stageFactory.createSimpleAtomic(
  'development',
  'Development',
  8 * 3600000, // 8 Stunden mean
  3            // 3 parallele Kapazität
);

// Processing starten
const processingEntity = stage.startProcessing(entity, timestamp, resourceIds);

// Processing abschließen
stage.completeProcessing(processingEntity, timestamp + duration);

// Preemption
stage.preemptProcessing(processingEntity, timestamp);
stage.resumeProcessing(entity, laterTimestamp, resourceIds);
```

**Composite Stage** - Hierarchie:

```typescript
const composite = new CompositeStage(config, [child1, child2, child3]);

// Bottleneck finden
const bottleneck = composite.findBottleneck();

// Hierarchische Stats
const stats = composite.getHierarchicalStatistics();
```

### 4. Resources (Ressourcen)

Mit **Availability Schedules**:

```typescript
const developer = new Resource(
  'dev-1',
  'Developer',
  'Alice',
  1,
  ['TypeScript', 'React'], // Skills
  50, // $50/Stunde
  {
    shifts: [{
      start: '09:00',
      end: '17:00',
      daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    }],
    breaks: [{ start: '12:00', duration: 60 }],
    meetings: [{
      title: 'Standup',
      daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      start: '09:15',
      duration: 15
    }]
  }
);

const manager = new ResourceManager();
manager.addResource(developer);

// Allokation mit Skill-Matching
const allocated = manager.allocateResources(
  [{ resourceType: 'Developer', quantity: 1, requiredSkills: ['TypeScript'] }],
  entityId,
  stageId,
  timestamp,
  duration
);

// Bottlenecks finden
const bottlenecks = manager.findBottlenecks(); // Utilization > 90%
```

### 5. Flows (Routing)

**Conditional Flows**:

```typescript
const flowManager = new FlowManager();

// Unconditional Flow
flowManager.addFlow({
  id: 'dev-to-test',
  fromStage: 'development',
  toStage: 'testing'
});

// Conditional Flow (Rework)
flowManager.addFlow({
  id: 'test-to-dev',
  fromStage: 'testing',
  toStage: 'development',
  condition: {
    expression: 'entity.attributes.testsPassed == false'
  }
});

// Priority-basiert
flowManager.addFlow({
  id: 'high-priority-express',
  fromStage: 'intake',
  toStage: 'express-lane',
  condition: {
    expression: 'entity.priority >= 80'
  }
});

// Route Entity
const nextFlow = flowManager.findNextFlow(entity, currentStageId);
```

### 6. Preemption (Unterbrechung)

**10 Interrupt-Trigger-Typen**:

```typescript
import { PreemptionManager, PreemptionMode } from 'process-flow-sim';

const preemptionManager = new PreemptionManager({
  enabled: true,
  mode: PreemptionMode.PRIORITY_BASED,
  contextSwitchTime: 300000, // 5 Minuten
  resumptionPenalty: 0.1,     // 10% Performance-Penalty
  minProcessingTime: 60000    // Mindestens 1 Minute verarbeiten
});

// Trigger definieren
const trigger = {
  type: InterruptTriggerType.PRIORITY_THRESHOLD,
  threshold: 20, // Priority-Differenz >= 20
  action: PreemptionAction.SUSPEND_AND_REQUEUE
};

// Prüfen
if (preemptionManager.shouldPreempt(trigger, newEntity, processingEntity, stage, time)) {
  stage.preemptProcessing(processingEntity, time);
}
```

**Unterstützte Trigger**:
- PRIORITY_THRESHOLD
- RESOURCE_CONTENTION
- SLA_PROXIMITY
- QUEUE_LENGTH
- WAIT_TIME
- BUSINESS_VALUE
- CRITICAL_PATH
- SCHEDULED
- EXTERNAL_EVENT
- CONDITIONAL

### 7. Repriorisierung

**7 Algorithmen**:

```typescript
import { ReprioritizationManager, ReprioritizationAlgorithm } from 'process-flow-sim';

const reprioManager = new ReprioritizationManager({
  enabled: true,
  algorithm: ReprioritizationAlgorithm.ATC, // Apparent Tardiness Cost
  customParameters: new Map([['K', 2]]),
  throttling: {
    minInterval: 300000, // Min 5 Minuten zwischen Repriorisierungen
    maxFrequency: 12     // Max 12x pro Stunde
  }
});

// Repriorisierung ausführen
const duration = reprioManager.reprioritize(queue, timestamp);
```

**Algorithmen**:
1. **WEIGHTED_SCORE** - Gewichtete Kombination (Priority, Wait Time, SLA)
2. **CRITICAL_RATIO** - Time Until Due / Processing Time Remaining
3. **EDD** - Earliest Due Date
4. **SLACK_TIME** - Minimiert Slack (Puffer bis Due Date)
5. **WSPT** - Weighted Shortest Processing Time
6. **ATC** - Apparent Tardiness Cost (Look-Ahead)
7. **CUSTOM** - Eigene Funktion

### 8. Theory of Constraints (TOC)

**Drum-Buffer-Rope (DBR)**:

```typescript
import { ConstraintManager } from 'process-flow-sim';

const tocManager = new ConstraintManager(stages);

// 1. Identifiziere Constraint (Bottleneck)
const constraint = tocManager.identifyConstraint(0.9); // Utilization >= 90%

console.log(`Constraint: ${constraint!.stageId}`);
console.log(`Utilization: ${(constraint!.utilizationRate * 100).toFixed(1)}%`);

// 2. Erstelle Constraint-Buffer
const buffer = tocManager.createConstraintBuffer(
  constraint!.stageId,
  'upstream-stage'
);

console.log(`Buffer Target: ${buffer.targetLevel}`);
console.log(`Red Zone: ${buffer.redZone}`);
console.log(`Yellow Zone: ${buffer.yellowZone}`);
console.log(`Green Zone: ${buffer.greenZone}`);

// 3. Buffer-Health überwachen
tocManager.updateBuffer(buffer.id, queue, timestamp);

const health = tocManager.assessBufferHealth(buffer.id);
console.log(`Status: ${health.status}`); // CRITICAL, WARNING, HEALTHY, OVERFILLED
console.log(`Recommendation: ${health.recommendation}`);

// 4. Drum-Schedule (basiert auf Constraint-Kapazität)
const schedule = tocManager.scheduleDrum(entities, constraint!.stageId);

// 5. Rope-Release-Time berechnen
const releaseTime = tocManager.calculateRopeReleaseTime(scheduledTime, constraint!.stageId);
```

**Buffer-Zonen**:
- **Red Zone** (0-33%): Kritisch - sofortige Maßnahmen
- **Yellow Zone** (33-67%): Warnung - eng überwachen
- **Green Zone** (67-100%): Gesund - normal

### 9. Metriken & Validation

**Metriken-Sammlung**:

```typescript
import { MetricsCollector } from 'process-flow-sim';

const collector = new MetricsCollector();
collector.start(0);

// Periodisch sammeln
setInterval(() => {
  collector.collect(currentTime, stages, resourceManager);
}, 60000); // Jede Minute

// Finalisieren
const systemMetrics = collector.finalize(currentTime, stages, resourceManager, warmupEndTime);

console.log(`Throughput: ${systemMetrics.throughput.toFixed(2)} entities/hour`);
console.log(`Avg Lead Time: ${(systemMetrics.averageLeadTime / 60000).toFixed(2)} min`);
console.log(`Total WIP: ${systemMetrics.totalWIP.toFixed(2)}`);
console.log(`Constraint Utilization: ${(systemMetrics.constraintUtilization * 100).toFixed(1)}%`);
console.log(`Preemptions: ${systemMetrics.totalInterrupts}`);
console.log(`Context Switch Overhead: ${systemMetrics.contextSwitchOverhead.toFixed(2)}%`);
```

**Modell-Validierung**:

```typescript
import { ModelValidator } from 'process-flow-sim';

const validator = new ModelValidator();
const result = validator.validate(model);

if (!result.valid) {
  console.error('Validation failed:');
  result.errors.forEach(err => {
    console.error(`  [${err.code}] ${err.message} (${err.context})`);
  });
}

result.warnings.forEach(warn => {
  console.warn(`  [${warn.code}] ${warn.message} (${warn.context})`);
});
```

**Prüfungen**:
- Vollständigkeit (IDs, Namen, etc.)
- Konsistenz (Stage-Referenzen, Resource-Requirements)
- Zyklen-Detektion
- Unerreichbare Stages
- Dead-End Stages
- Ressourcen-Konflikte

---

## 🎯 Anwendungsfälle

### Software Development

```typescript
// Agile Development Process: Backlog → Dev → Test → Deploy
const process = {
  stages: ['backlog', 'development', 'testing', 'deployment'],
  wipLimits: [20, 10, 8, 5],
  resources: ['2 Designers', '3 Developers', '2 Testers', '1 DevOps'],
  reworkRate: 0.2 // 20% Rework von Testing → Development
};
```

### IT Service Management

```typescript
// Incident Management: Triage → Investigation → Resolution
const process = {
  stages: ['intake', 'L1-support', 'L2-support', 'L3-support'],
  priorities: ['P1', 'P2', 'P3', 'P4'],
  sla: {
    P1: '1 hour',
    P2: '4 hours',
    P3: '1 day',
    P4: '1 week'
  },
  preemption: 'P1 can preempt all, P2 can preempt P3/P4'
};
```

### Manufacturing

```typescript
// Production Line mit Bottleneck
const process = {
  stages: ['cutting', 'assembly', 'painting', 'quality-check', 'packaging'],
  constraint: 'painting', // Bottleneck
  tocStrategy: 'Drum-Buffer-Rope',
  bufferSize: 10 // 10 WIP vor Constraint
};
```

---

## 📊 Beispiele

### Beispiel 1: M/M/1 Queue Validation

```typescript
// Siehe: tests/validation/mm1-queue.test.ts
// Validiert gegen analytische Formeln aus Queueing Theory
```

### Beispiel 2: Multi-Stage mit Rework

```typescript
// Siehe: examples/end-to-end-examples.ts
// Feature Development: Design → Dev → Test → Deploy (mit 20% Rework)
```

### Beispiel 3: Priority + Preemption

```typescript
// Siehe: examples/end-to-end-examples.ts
// Tickets: P1 (10%), P2 (30%), P3 (60%) mit Preemption
```

### Beispiel 4: Theory of Constraints

```typescript
// Siehe: examples/end-to-end-examples.ts
// 5-Stage Process mit Bottleneck + DBR
```

---

## 🧪 Testing

```bash
# Alle Tests
npm test

# Nur Unit Tests
npm test -- tests/unit

# Nur Integration Tests
npm test -- tests/integration

# Mit Coverage
npm test -- --coverage
```

**Test-Coverage**: ~60%

---

## 📖 API-Dokumentation

Vollständige API-Dokumentation: [docs/API.md](docs/API.md)

---

## 🏗️ Architektur

```
process-flow-sim/
├── src/
│   ├── core/           # Event-Loop, Clock, SimulationEngine
│   ├── entities/       # Entity, EntityFactory
│   ├── queues/         # FIFO, LIFO, Priority, SJF, EDD, Dynamic
│   ├── stages/         # Atomic, Composite, Intake, Transport
│   ├── resources/      # Resource, ResourceManager
│   ├── flows/          # FlowManager, Routing
│   ├── distributions/  # 8 Wahrscheinlichkeitsverteilungen
│   ├── preemption/     # PreemptionManager
│   ├── reprioritization/ # ReprioritizationManager
│   ├── toc/            # ConstraintManager (DBR)
│   ├── metrics/        # MetricsCollector
│   ├── validation/     # ModelValidator
│   ├── io/             # YAML/JSON Loader
│   └── utils/          # RandomNumberGenerator
├── tests/
│   ├── unit/           # Unit Tests
│   ├── integration/    # Integration Tests
│   └── validation/     # Analytical Validation
└── examples/           # End-to-End Beispiele
```

---

## 🤝 Contributing

Contributions sind willkommen! Siehe [CONTRIBUTING.md](CONTRIBUTING.md).

---

## 📄 License

MIT License - siehe [LICENSE](LICENSE).

---

## 🙏 Credits

Basierend auf "Process Flow Metamodell v1.0" (Februar 2025).

Kombiniert Konzepte aus:
- Queueing Theory (Kendall-Notation, Little's Law)
- Theory of Constraints (Goldratt, DBR)
- Kanban & Lean (WIP-Limits, Flow Efficiency)
- Scheduling Theory (Preemption, Priority Algorithms)

---

## 📧 Support

- Issues: [GitHub Issues](https://github.com/yourusername/process-flow-sim/issues)
- Discussions: [GitHub Discussions](https://github.com/yourusername/process-flow-sim/discussions)

---

**Version**: 1.0.0-beta  
**Status**: Production-ready für Standard-Simulationen  
**Test-Coverage**: 60%  
**Dokumentation**: 95%
