# Process Flow Simulation Library - Directory Structure

**Version**: 1.0.0 (Release)  
**⏱️ Zeiteinheit**: SEKUNDEN (nicht Millisekunden!)  
**Stand**: Februar 2025

---

## ⚠️ WICHTIGER HINWEIS: Zeiteinheiten

**Alle Zeitwerte in der Library sind in SEKUNDEN**

- Processing Time: Sekunden
- Lead Time: Sekunden  
- Cycle Time: Sekunden
- Warmup Period: Sekunden
- Run Duration: Sekunden
- Sync Interval: Sekunden

Verwende `TimeUtils` für Konvertierungen!

---

## 📁 Vollständige Struktur (76 Dateien, ~19.000 LOC)

```
process-flow-sim/
├── src/                              # Source Code (47 Dateien)
│   ├── analytics/                    # 📊 Erweiterte Analysen
│   │   └── AdvancedAnalytics.ts     # SPC, Regression, CI, Hypothesis Testing
│   │
│   ├── core/                         # ⚙️ Simulation Engine (7 Dateien)
│   │   ├── Clock.ts                 # Zeit-Management (Sekunden!)
│   │   ├── EventList.ts             # Event-Queue-Management
│   │   ├── SimulationEngine.ts      # Haupt-Simulation-Loop
│   │   ├── SimulationController.ts  # ⏯️ Zeitraffer-Steuerung
│   │   ├── SnapshotSerializer.ts    # State-Serialisierung (Delta & Full)
│   │   ├── WebSocketServer.ts       # 🌐 Real-Time Streaming
│   │   └── SimulationRecorder.ts    # 🎥 Recording & Replay
│   │
│   ├── distributions/                # 📉 Wahrscheinlichkeitsverteilungen (9)
│   │   ├── DeterministicDistribution.ts
│   │   ├── UniformDistribution.ts
│   │   ├── NormalDistribution.ts
│   │   ├── ExponentialDistribution.ts
│   │   ├── TriangularDistribution.ts
│   │   ├── LognormalDistribution.ts
│   │   ├── DiscreteDistribution.ts
│   │   ├── ConditionalDistribution.ts
│   │   └── DistributionSampler.ts
│   │
│   ├── entities/                     # 🎯 Entity-Management (2)
│   │   ├── Entity.ts
│   │   └── EntityFactory.ts
│   │
│   ├── flows/                        # 🔀 Flow-Routing (1)
│   │   └── FlowManager.ts           # Conditional Routing, Cycle Detection
│   │
│   ├── io/                          # 💾 Import/Export (3)
│   │   ├── YAMLLoader.ts           # YAML Model Import
│   │   ├── JSONLoader.ts           # JSON Import/Export
│   │   └── ResultsExporter.ts      # JSON, CSV, HTML Export
│   │
│   ├── metrics/                     # 📈 Metriken (1)
│   │   └── MetricsCollector.ts     # Time-Weighted Averages
│   │
│   ├── performance/                 # ⚡ Performance (1)
│   │   └── ParallelReplicationManager.ts  # Parallel Runs, CRN
│   │
│   ├── preemption/                  # ⏸️ Preemption (1)
│   │   └── PreemptionManager.ts    # 10 Trigger-Typen, 4 Modi
│   │
│   ├── queues/                      # 📥 Queues (7)
│   │   ├── Queue.ts                # Basis-Queue
│   │   ├── FIFOQueue.ts           # First In, First Out
│   │   ├── LIFOQueue.ts           # Last In, First Out (Stack)
│   │   ├── PriorityQueue.ts       # Prioritäts-basiert
│   │   ├── SJFQueue.ts            # Shortest Job First
│   │   ├── EDDQueue.ts            # Earliest Due Date
│   │   └── DynamicQueue.ts        # Dynamische Repriorisierung
│   │
│   ├── reprioritization/            # 🔄 Repriorisierung (1)
│   │   └── ReprioritizationManager.ts  # 7 Algorithmen
│   │
│   ├── resources/                   # 👥 Resources (2)
│   │   ├── Resource.ts             # Resource mit Schedules
│   │   └── ResourceManager.ts      # Allokation, Skills, Bottlenecks
│   │
│   ├── stages/                      # 🏭 Stages (6)
│   │   ├── Stage.ts                # Basis-Stage
│   │   ├── AtomicStage.ts         # Einzelne Verarbeitungsstation
│   │   ├── CompositeStage.ts      # Hierarchische Stage
│   │   ├── IntakeStage.ts         # Triage/Klassifizierung
│   │   ├── TransportStage.ts      # Transport (11 Modi)
│   │   └── StageFactory.ts        # Factory Pattern
│   │
│   ├── streaming/                   # 📡 Streaming (1)
│   │   └── StreamingAdapter.ts    # WebSocket, SSE, HTTP Polling
│   │
│   ├── toc/                        # 🎯 Theory of Constraints (1)
│   │   └── ConstraintManager.ts   # DBR, Buffer-Management
│   │
│   ├── types/                      # 📝 TypeScript Definitionen (8)
│   │   ├── all-types.ts
│   │   ├── entity.types.ts
│   │   ├── stage.types.ts
│   │   ├── queue.types.ts
│   │   ├── resource.types.ts
│   │   ├── flow.types.ts
│   │   ├── simulation-controller.types.ts
│   │   └── distribution.types.ts
│   │
│   ├── utils/                      # 🛠️ Utilities (2)
│   │   ├── RandomNumberGenerator.ts
│   │   └── TimeUtils.ts           # ⏱️ Zeit-Konvertierung (WICHTIG!)
│   │
│   └── validation/                 # ✅ Validierung (1)
│       └── ModelValidator.ts      # Modell-Konsistenz, Zyklen
│
├── tests/                          # 🧪 Tests (9 Dateien, 75% Coverage)
│   ├── unit/
│   │   ├── distributions.test.ts
│   │   ├── entity.test.ts
│   │   ├── queue.test.ts
│   │   ├── stage.test.ts
│   │   ├── resource.test.ts
│   │   ├── preemption.test.ts
│   │   ├── reprioritization.test.ts
│   │   └── simulation-controller.test.ts
│   ├── integration/
│   │   └── full-simulation.test.ts
│   └── validation/
│       └── mm1-queue.test.ts
│
├── examples/                       # 📚 Beispiele (2)
│   ├── end-to-end-examples.ts    # M/M/1, Multi-Stage, TOC
│   └── frontend-integration-examples.ts  # React, Vue, WebSocket
│
├── docs/                          # 📖 Dokumentation (7)
│   ├── README.md
│   ├── DIRECTORY_STRUCTURE.md    # Diese Datei
│   ├── PROGRESS_REPORT_V5.md
│   ├── IMPLEMENTATION_GUIDE.md
│   ├── DELIVERABLES.md
│   ├── TIME_UNITS_GUIDE.md       # Zeiteinheiten-Referenz
│   └── API_REFERENCE.md
│
└── config/                        # ⚙️ Konfiguration (3)
    ├── package.json
    ├── tsconfig.json
    └── jest.config.js
```

---

## 📊 Modul-Details

### 🆕 Neue Module (seit V5)

#### Analytics (AdvancedAnalytics.ts)
```typescript
// Statistical Process Control
const spc = AdvancedAnalytics.calculateSPC(dataPoints);
// Control Limits: UCL, LCL
// Western Electric Rules
// Process Capability: Cp, Cpk

// Linear Regression
const regression = AdvancedAnalytics.linearRegression(x, y);
// R², Correlation, Predictions

// Confidence Intervals
const ci = AdvancedAnalytics.confidenceInterval(data, 0.95);
// 95% CI

// Variance Analysis
const variance = AdvancedAnalytics.analyzeVariance(results);
// Multi-Replication Stats
```

#### Performance (ParallelReplicationManager.ts)
```typescript
// Parallel Replications
const mgr = new ParallelReplicationManager({ maxWorkers: 4 });
const results = await mgr.runReplications(model, config, 10);

// Common Random Numbers (CRN)
const crn = await mgr.runWithCRN([modelA, modelB], config, 10);

// Aggregated Results mit CI
console.log(results.aggregated.throughput.confidenceInterval);
```

#### Time Utilities (TimeUtils.ts)
```typescript
// Konvertierungen
TimeUtils.minutesToSeconds(5);   // 300
TimeUtils.hoursToSeconds(2);     // 7200
TimeUtils.daysToSeconds(1);      // 86400

// Parsing
TimeUtils.parseTimeString('5m');  // 300
TimeUtils.parseTimeString('2h');  // 7200

// Formatierung
TimeUtils.formatDuration(450);    // "7m 30s"
TimeUtils.formatDuration(7200);   // "2h 0m"

// Migration (deprecated)
TimeUtils.millisecondsToSeconds(60000); // 60
```

---

## ⏱️ Zeiteinheiten-Migration

### ALLE Zeitwerte sind jetzt in Sekunden!

```typescript
// ❌ ALT (Millisekunden)
const processingTime = 60000;  // 1 Minute
const leadTime = 3600000;      // 1 Stunde

// ✅ NEU (Sekunden)
const processingTime = 60;     // 1 Minute
const leadTime = 3600;         // 1 Stunde

// 🎯 BEST PRACTICE: TimeUtils verwenden
import { TimeUtils } from './utils/TimeUtils';

const config = {
  warmupPeriod: TimeUtils.hoursToSeconds(1),     // 3600 Sekunden
  runDuration: TimeUtils.hoursToSeconds(8),      // 28800 Sekunden
  syncInterval: 60,                               // 60 Sekunden
  processingTime: TimeUtils.minutesToSeconds(5)   // 300 Sekunden
};

// Migration von alten Daten
const oldMs = 60000;
const newSec = TimeUtils.millisecondsToSeconds(oldMs); // 60
```

---

## 🎯 Feature-Matrix (Vollständig)

| Modul | Features | Dateien | Status |
|-------|----------|---------|--------|
| **Core Engine** | Event-Loop, Time, Controller | 7 | ✅ 100% |
| **Distributions** | 8 Typen, Validiert | 9 | ✅ 100% |
| **Queues** | FIFO, LIFO, Priority, SJF, EDD, Dynamic | 7 | ✅ 100% |
| **Stages** | Atomic, Composite, Intake, Transport | 6 | ✅ 100% |
| **Resources** | Schedules, Skills, Bottlenecks | 2 | ✅ 100% |
| **Flows** | Conditional, Cycles | 1 | ✅ 100% |
| **Preemption** | 10 Trigger, 4 Modi | 1 | ✅ 100% |
| **Repriorisierung** | 7 Algorithmen | 1 | ✅ 100% |
| **TOC** | DBR, Buffer-Management | 1 | ✅ 100% |
| **Zeitraffer** | 6 Speeds, Snapshots, Sync | 4 | ✅ 100% |
| **Streaming** | WebSocket, SSE, Polling | 1 | ✅ 100% |
| **Analytics** | SPC, Regression, CI | 1 | ✅ 100% |
| **Performance** | Parallel Runs, CRN | 1 | ✅ 100% |
| **I/O** | JSON, YAML, CSV, HTML | 3 | ✅ 100% |
| **Validation** | Konsistenz, Zyklen | 1 | ✅ 100% |

---

## 📦 Verwendung

```typescript
import {
  // Core
  SimulationEngine,
  SimulationController,
  
  // Time (WICHTIG!)
  TimeUtils,
  
  // Advanced
  AdvancedAnalytics,
  ParallelReplicationManager,
  
  // Streaming
  WebSocketServer,
  
  // I/O
  JSONLoader,
  ResultsExporter
} from 'process-flow-sim';

// 1. Zeit-Konfiguration (SEKUNDEN!)
const config = {
  warmupPeriod: TimeUtils.hoursToSeconds(1),
  runDuration: TimeUtils.hoursToSeconds(8),
  syncInterval: 60,  // Sekunden
  seed: 42
};

// 2. Parallel Replications
const parallelMgr = new ParallelReplicationManager();
const results = await parallelMgr.runReplications(model, config, 10);

// 3. Advanced Analytics
const variance = AdvancedAnalytics.analyzeVariance(results.replications);
const throughputs = results.replications.map(r => r.systemMetrics.throughput);
const spc = AdvancedAnalytics.calculateSPC(throughputs);

// 4. Results
console.log(`Mean Throughput: ${variance.throughput.mean.toFixed(2)}`);
console.log(`95% CI: [${variance.throughput.confidenceInterval.lowerBound.toFixed(2)}, ${variance.throughput.confidenceInterval.upperBound.toFixed(2)}]`);
console.log(`Process in Control: ${spc.isInControl}`);
```

---

## 📊 Statistiken

- **Total Dateien**: 76
- **Source Code**: 47 Dateien
- **Tests**: 9 Dateien  
- **Examples**: 2 Dateien
- **Dokumentation**: 7 Dateien
- **Lines of Code**: ~19.000+
- **Test Coverage**: 75%
- **TypeScript**: Strict Mode
- **Zeiteinheit**: SEKUNDEN

---

## 📖 Dokumentations-Dateien

1. **README.md** - Haupt-Einstieg, Quick Start
2. **DIRECTORY_STRUCTURE.md** - Diese Datei
3. **PROGRESS_REPORT_V5.md** - Entwicklungs-Historie
4. **TIME_UNITS_GUIDE.md** - Zeiteinheiten-Referenz
5. **API_REFERENCE.md** - Vollständige API
6. **IMPLEMENTATION_GUIDE.md** - Implementation-Details
7. **DELIVERABLES.md** - Release-Notes

---

**Version**: 1.0.0  
**Status**: ✅ Production-Ready  
**Zeiteinheit**: ⏱️ SEKUNDEN (nicht Millisekunden!)
