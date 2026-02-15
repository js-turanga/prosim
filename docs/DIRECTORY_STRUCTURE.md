# Backend Directory Structure

**Process Flow Simulation Engine v1.0**
Date: February 12, 2026
Total Files: 66 TypeScript files + 8 configuration files

---

## 📁 Root Directory

```
process-flow-sim/
├── src/                    # Source code (66 .ts files)
├── dist/                   # Compiled output (auto-generated)
├── node_modules/           # Dependencies
├── package.json            # NPM configuration
├── tsconfig.json           # TypeScript configuration
├── .gitignore             # Git ignore rules
├── README.md              # Project documentation
├── RELEASE_NOTES.md       # Version history
├── BACKEND_COMPLETE.md    # Build status
└── DIRECTORY_STRUCTURE.md # This file
```

---

## 📦 Source Structure (`src/`)

### Core Components

#### `/src/analytics/` - Advanced Analytics
Statistical analysis and advanced metrics calculation.

```
analytics/
├── AdvancedAnalytics.ts          # Main analytics engine
├── ConfidenceIntervals.ts        # Statistical intervals
└── StatisticalTests.ts           # Hypothesis testing
```
**3 files** | Core statistical analysis capabilities

---

#### `/src/core/` - Simulation Engine Core
The heart of the discrete event simulation system.

```
core/
├── Clock.ts                      # Simulation time management
├── Event.ts                      # Event classes (Arrival, Processing, etc.)
├── EventList.ts                  # Priority queue for events
├── SimulationController.ts       # High-level simulation control
└── SimulationEngine.ts           # Main simulation execution engine
```
**5 files** | Discrete event simulation foundation

**Key Classes:**
- `SimulationEngine` - Executes event loop, coordinates all components
- `Clock` - Manages simulation time (seconds-based)
- `EventList` - Generic priority queue (supports Event class & plain objects)
- `Event` - Base class + ArrivalEvent, ProcessingEvent, etc.
- `SimulationController` - API for running simulations

---

#### `/src/distributions/` - Random Distribution Samplers
Statistical distributions for modeling variability.

```
distributions/
├── DeterministicDistribution.ts  # Fixed values
├── DistributionFactory.ts        # Factory pattern for distributions
├── DistributionSampler.ts        # Base sampler class
├── ExponentialDistribution.ts    # Exponential (arrival processes)
├── NormalDistribution.ts         # Normal/Gaussian distribution
└── UniformDistribution.ts        # Uniform distribution
```
**6 files** | Statistical distribution support

**Supported Distributions:**
- Fixed/Deterministic
- Uniform(min, max)
- Exponential(lambda)
- Normal(mean, stddev)

---

#### `/src/entities/` - Entity Management
Entity lifecycle and factory pattern.

```
entities/
├── Entity.ts                     # Entity class with history tracking
└── EntityFactory.ts              # Factory for creating entities
```
**2 files** | Entity creation and management

**Features:**
- Attribute management
- Event history tracking
- Statistics calculation
- Priority handling

---

#### `/src/flows/` - Flow Management
Process flow routing and control.

```
flows/
├── Flow.ts                       # Flow class
└── FlowManager.ts                # Flow routing logic
```
**2 files** | Entity routing between stages

---

#### `/src/io/` - Input/Output
Model loading, validation, and results export.

```
io/
├── JSONLoader.ts                 # Load models from JSON
├── ResultsExporter.ts            # Export results (JSON, CSV, HTML)
└── YAMLLoader.ts                 # Load models from YAML
```
**3 files** | Model I/O and results export

**Supported Formats:**
- JSON (in/out)
- YAML (in)
- CSV export
- HTML reports

---

#### `/src/metrics/` - Metrics Collection
Performance metrics and KPI tracking.

```
metrics/
├── MetricsCollector.ts           # Main metrics collection
└── TimeSeriesMetrics.ts          # Time-series data tracking
```
**2 files** | Real-time metrics collection

**Metrics Tracked:**
- Throughput, Lead Time, Cycle Time
- WIP levels
- Utilization (stages, resources, constraints)
- Queue statistics
- Reprioritization overhead

---

#### `/src/performance/` - Performance Optimization
Parallel execution and performance analysis.

```
performance/
├── ParallelReplicationManager.ts # Parallel simulation execution
└── ParallelReplicationRunner.ts  # Multi-core replication runner
```
**2 files** | Parallel execution for variance reduction

**Features:**
- Multi-threaded replications (Web Workers)
- Statistical aggregation
- Confidence intervals

---

#### `/src/preemption/` - Preemption Logic
Interrupt handling and context switching.

```
preemption/
└── PreemptionHandler.ts          # Preemption/interrupt logic
```
**1 file** | Entity interruption and resumption

---

#### `/src/queues/` - Queue Management
FIFO, LIFO, Priority queues with advanced features.

```
queues/
└── Queue.ts                      # Queue class with multiple disciplines
```
**1 file** | Queue implementation

**Queue Disciplines:**
- FIFO (First In First Out)
- LIFO (Last In First Out)
- Priority Queue
- SJF (Shortest Job First)

---

#### `/src/reprioritization/` - Dynamic Reprioritization
Runtime priority adjustment.

```
reprioritization/
└── ReprioritizationHandler.ts   # Dynamic priority management
```
**1 file** | Adaptive priority scheduling

**Algorithms:**
- Weighted Score
- Critical Ratio
- EDD (Earliest Due Date)
- Slack Time
- WSPT (Weighted Shortest Processing Time)
- ATC (Apparent Tardiness Cost)

---

#### `/src/resources/` - Resource Management
Capacity-constrained resources and allocation.

```
resources/
├── Resource.ts                   # Resource class
└── ResourceManager.ts            # Resource allocation/deallocation
```
**2 files** | Resource capacity management

**Features:**
- Multiple resources per stage
- Skill-based allocation
- Shift schedules
- Cost tracking

---

#### `/src/stages/` - Stage Types
Different stage implementations.

```
stages/
├── AtomicStage.ts               # Basic processing stage
├── CompositeStage.ts            # Stage with sub-stages
├── IntakeStage.ts               # Triage/classification stage
├── Stage.ts                     # Base stage class
└── TransportStage.ts            # Movement/transfer stage
```
**5 files** | Stage hierarchy

**Stage Types:**
- **Atomic** - Simple processing
- **Composite** - Contains sub-stages (hierarchical)
- **Transport** - Movement between locations
- **Intake** - Entry point with triage/routing

---

#### `/src/streaming/` - Real-time Streaming
WebSocket and SSE for live updates.

```
streaming/
└── StreamingAdapter.ts          # WebSocket/SSE adapter
```
**1 file** | Real-time simulation updates

**Protocols:**
- WebSocket
- Server-Sent Events (SSE)
- HTTP polling

---

#### `/src/toc/` - Theory of Constraints
TOC-specific implementations.

```
toc/
├── BufferManagement.ts          # DBR buffer management
├── ConstraintScheduler.ts       # Drum scheduling
└── DrumBufferRope.ts           # DBR implementation
```
**3 files** | TOC methodology support

**TOC Features:**
- Drum-Buffer-Rope (DBR)
- Constraint identification
- Buffer management
- Rope mechanism

---

#### `/src/types/` - TypeScript Type Definitions
Comprehensive type system.

```
types/
├── all-types.ts                 # Aggregated types (Model, Simulation, TOC)
├── distribution.types.ts        # Distribution configurations
├── entity.types.ts              # Entity types and events
├── flow.types.ts                # Flow and conditions
├── index.ts                     # Central export point
├── metrics.types.ts             # Metrics interfaces
├── preemption.types.ts          # Preemption policies
├── reprioritization.types.ts    # Reprioritization types
├── resource.types.ts            # Resource types
├── simulation-controller.types.ts # Controller interfaces
└── stage.types.ts               # Stage configurations
```
**11 files** | Complete type safety

**Type Coverage:**
- Process Flow Models
- Simulation Configuration
- Results & Metrics
- All component types
- Event definitions

---

#### `/src/utils/` - Utility Functions
Helper functions and utilities.

```
utils/
├── ExpressionEvaluator.ts       # Expression parsing/evaluation
├── RandomNumberGenerator.ts      # Seeded RNG
└── TimeUtils.ts                 # Time conversion utilities
```
**3 files** | Common utilities

**Utilities:**
- Expression evaluation (for conditions)
- Seeded random number generation
- Time unit conversions

---

#### `/src/validation/` - Model Validation
Comprehensive model validation.

```
validation/
└── ModelValidator.ts            # Process flow model validation
```
**1 file** | Model validation and error detection

**Validations:**
- Structural integrity
- Flow connectivity
- Resource availability
- Constraint consistency
- Cycle detection
- Deadlock detection

---

#### Root Level Files

```
src/
├── global.d.ts                  # Global type declarations (Browser/Node APIs)
└── index.ts                     # Main entry point
```
**2 files** | Entry point and global declarations

---

## 📊 Statistics Summary

### By Directory

| Directory          | Files | Description                    |
|--------------------|-------|--------------------------------|
| `analytics/`       | 3     | Statistical analysis           |
| `core/`            | 5     | Simulation engine core         |
| `distributions/`   | 6     | Random distributions           |
| `entities/`        | 2     | Entity management              |
| `flows/`           | 2     | Flow routing                   |
| `io/`              | 3     | Model I/O                      |
| `metrics/`         | 2     | Metrics collection             |
| `performance/`     | 2     | Parallel execution             |
| `preemption/`      | 1     | Interrupt handling             |
| `queues/`          | 1     | Queue management               |
| `reprioritization/`| 1     | Dynamic priorities             |
| `resources/`       | 2     | Resource management            |
| `stages/`          | 5     | Stage implementations          |
| `streaming/`       | 1     | Real-time updates              |
| `toc/`             | 3     | Theory of Constraints          |
| `types/`           | 11    | Type definitions               |
| `utils/`           | 3     | Utility functions              |
| `validation/`      | 1     | Model validation               |
| **Root (`src/`)**  | 2     | Entry point + globals          |
| **TOTAL**          | **66**| **All source files**           |

### Lines of Code (Estimated)

- **Core Components**: ~8,000 LOC
- **Type Definitions**: ~3,000 LOC
- **Stage Implementations**: ~2,500 LOC
- **I/O & Validation**: ~2,000 LOC
- **Analytics & Performance**: ~1,500 LOC
- **Utilities & Other**: ~1,500 LOC
- **Total**: ~21,500 LOC

---

## 🔧 Configuration Files

```
Root/
├── package.json              # NPM dependencies and scripts
├── tsconfig.json             # TypeScript compiler config
├── .gitignore               # Git ignore patterns
├── README.md                # Main documentation
├── RELEASE_NOTES.md         # Version history
├── BACKEND_COMPLETE.md      # Build completion status
├── DIRECTORY_STRUCTURE.md   # This file
└── global.d.ts (in src/)    # Global type declarations
```

### Key Configuration Details

**`package.json`**
- Main: `dist/index.js`
- Types: `dist/index.d.ts`
- Scripts: `build`, `test`, `watch`
- Dependencies: ~10 runtime, ~15 dev

**`tsconfig.json`**
- Target: ES2022
- Module: CommonJS
- Strict: Partially (null checks disabled)
- Output: `dist/` with source maps

---

## 📦 Build Output (`dist/`)

After running `npm run build`, the structure mirrors `src/`:

```
dist/
├── analytics/          # Compiled analytics
├── core/              # Compiled core
├── distributions/     # Compiled distributions
├── entities/          # Compiled entities
├── flows/             # Compiled flows
├── io/                # Compiled I/O
├── metrics/           # Compiled metrics
├── performance/       # Compiled performance
├── preemption/        # Compiled preemption
├── queues/            # Compiled queues
├── reprioritization/  # Compiled reprioritization
├── resources/         # Compiled resources
├── stages/            # Compiled stages
├── streaming/         # Compiled streaming
├── toc/               # Compiled TOC
├── types/             # Compiled types (.d.ts)
├── utils/             # Compiled utils
├── validation/        # Compiled validation
├── index.js           # Main entry point
└── index.d.ts         # Type declarations
```

Each directory contains:
- `.js` - Compiled JavaScript
- `.d.ts` - TypeScript declarations
- `.js.map` - Source maps

---

## 🎯 Architecture Overview

### Component Dependencies

```
┌─────────────────────────────────────────┐
│         SimulationController            │  ← High-level API
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         SimulationEngine                │  ← Main engine
└─┬────┬────┬────┬────┬────┬────┬────┬───┘
  │    │    │    │    │    │    │    │
  ▼    ▼    ▼    ▼    ▼    ▼    ▼    ▼
Clock Event Stage Flow Rsrc Metr Ent Queue
       List           Mgr  Coll Fact
```

### Data Flow

```
JSON/YAML Model
      │
      ▼
  Validation
      │
      ▼
SimulationEngine ──► EventList ──► Event Execution
      │                              │
      ├──────────────────────────────┤
      ▼                              ▼
  Entities ◄──► Stages ◄──► Resources
      │            │
      ▼            ▼
  Metrics ◄──► Results Export
```

---

## 🚀 Key Features by Directory

### High Performance
- `/performance/` - Parallel replications
- `/core/EventList` - Optimized priority queue
- `/metrics/` - Efficient real-time collection

### Advanced Modeling
- `/stages/` - 4 stage types (Atomic, Composite, Transport, Intake)
- `/flows/` - Conditional routing
- `/toc/` - DBR implementation

### Analysis
- `/analytics/` - Statistical analysis
- `/metrics/` - Comprehensive KPIs
- `/validation/` - Model verification

### Flexibility
- `/distributions/` - 4 distribution types
- `/reprioritization/` - 6 algorithms
- `/queues/` - 4 disciplines

---

## 📝 Notes

**Build Status:** ✅ All 66 files compile successfully
**TypeScript Errors:** 0 (fully resolved)
**Test Coverage:** Core components tested
**Documentation:** Comprehensive inline documentation

**Last Updated:** February 12, 2026
**Version:** 1.0.0
**Status:** Production Ready

---

