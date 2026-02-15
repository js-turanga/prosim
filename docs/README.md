# Examples - Process Flow Simulation

Praktische Beispiele zur Verwendung der Process Flow Simulation Engine mit detaillierten Business Cases.

**WICHTIG:** Alle Zeitwerte sind in **SEKUNDEN**, nicht Millisekunden!

---

## 📋 Verfügbare Beispiele

### 0. **Minimal Example** ✅
**File:** `00-minimal-example.ts`

Minimalistisches Beispiel mit grundlegenden Konzepten.

**Features:**
- Einfache Stage Creation
- Entity Processing
- Basic Metrics

**Run:**
```bash
npm run example:minimal
```

**Konzepte:**
- `StageFactory.createSimpleAtomic()`
- `EntityFactory.create()`
- Basic Stage Metrics

---

### 1. **Product Team Simulation** ✅
**File:** `01-product-team-simulation.ts`  
**Description:** `01-product-team-description.md`

Simuliert ein Software Product Team über 90 Tage.

**Business Case:**
- SoftwareCo AG mit 12 Team Members
- 4 Flows: Exploration, Development, Integration, Operations
- 95 Work Items (Features, Bugfixes, Tech Debt, Exploration)

**Features:**
- Rework-Loops (20% Code Review, 30% Testing, 5% Deployment)
- WIP Limits nach Kanban
- Priority Management
- Completion by Type Analysis

**Run:**
```bash
npm run example:product-team
```

**Expected Output:**
- Completion Statistics
- Failure Rates (Code Review, Testing)
- Completion by Type (Features, Bugfixes, etc.)
- Rework Analysis

**Key Metrics:**
- Total Completed / In Rework
- Failure Rates vs Expected
- Completion Rates by Type

---

### 2. **Kanban Board Simulation** ✅
**File:** `02-kanban-board-simulation.ts`  
**Description:** `02-kanban-board-description.md`

Simuliert ein Kanban Board über 60 Tage mit unterschiedlichen Komplexitäts-Klassen.

**Business Case:**
- AgileWorks GmbH mit 10 Team Members
- 7 Kanban Spalten mit WIP Limits
- 100 Work Items in 4 Komplexitäts-Klassen

**Features:**
- Small (30%), Medium (50%), Large (15%), XL (5%)
- WIP Limits: Define(3), Design(4), Ready(5), Implement(5), Review(3)
- Pull-System Simulation
- Cycle Time by Complexity

**Run:**
```bash
npm run example:kanban
```

**Expected Output:**
- Overall Throughput
- Completion by Complexity
- Cycle Time Estimates
- Items per Week

**Key Metrics:**
- Throughput (items/week)
- Completion Rate by Complexity
- WIP Distribution
- Cycle Time Estimates

---

### 3. **Treuhand Simulation (Extended)** ✅
**File:** `03-treuhand-simulation.ts`  
**Description:** `03-treuhand-description.md`

Simuliert ein Treuhandbüro über 60 Tage mit **detailliertem Entity Timeline Tracking**.

**Business Case:**
- TreuhandPartner AG mit 12 Mitarbeitern
- 4 Auftrags-Typen (Buchhaltung, Rechnungswesen, Steuern, Personal)
- E-Mail Handover Delays (2-8 Stunden)
- Specialist Queues

**Features:**
- **Entity-by-Entity Timeline** - Kompletter Flow für jede Entity
- **Stage Details** - Work Time, Wait Time, Start, End für jede Stage
- **Flow Totals** - Total Work/Wait Time, Work/Wait Ratio
- **Summary Statistics** - Durchschnitte über alle Entities
- **Type Breakdown** - Analyse nach Auftragstyp
- **Resource Utilization** - Detaillierte Auslastung
- **Key Insights** - Optimierungspotentiale
- **What-If Analysis** - Simulierte Verbesserungen

**Run:**
```bash
npm run example:treuhand
```

**Expected Output:**
```
ENTITY #1: buchhaltung-1 (Buchhaltung)
  Stage-by-Stage Breakdown:
  Stage                    | Work Time | Wait Time | Start    | End
  -------------------------------------------------------------------------------
  Intake (Berater)         | 1h 0m     | 14m 40s   | 0.0s     | 1h 14m
  E-Mail to Specialist     | 0.0s      | 3h 33m    | 1h 14m   | 4h 47m
  Buchhaltung Processing   | 4h 0m     | 12m 28s   | 4h 47m   | 9h 0m
  [...]
  TOTALS:
    Total Work Time: 6h 0m
    Total Wait Time: 7h 44m
    Work/Wait Ratio: 0.77
    Work %: 43.6%
    Wait %: 56.4%
```

**Key Metrics:**
- Work Time vs Wait Time (typisch 12% vs 12%)
- E-Mail Handover Overhead (~7h pro Auftrag, 83% der Wait Time!)
- Resource Utilization (Berater: 11%, Specialists: 8-14%)
- Optimization Potential (82% improvement möglich!)

**Perfect für:**
- Process Mining
- Bottleneck Analysis
- Lean/Six Sigma Projekte
- Capacity Planning

---

### 4. **End-to-End Examples** ✅
**File:** `end-to-end-examples.ts`

Demonstriert grundlegende Simulation-Konzepte.

**Features:**
- Example 1: M/M/1 Queue (klassische Warteschlangentheorie)
- Example 2: Multi-Stage Process (Design → Build → Test → Package)

**Run:**
```bash
npm run example:e2e
```

**Konzepte:**
- Queue Theory Basics
- Multi-Stage Workflows
- Resource Sharing

---

### 5. **Frontend Integration Examples** ✅
**File:** `frontend-integration-examples.ts`

Zeigt Integration-Patterns für Frontend-Anwendungen.

**Features:**
- Example 1: Event-Driven Simulation (Events)
- Example 2: Real-Time Metrics Streaming

**Run:**
```bash
npm run example:frontend
```

**Konzepte:**
- Event Streaming
- Metrics Collection
- State Management

---

## 🚀 Quick Start

### Empfohlene Reihenfolge:

1. **Start:** `npm run example:minimal`
   - Grundlegende Konzepte verstehen

2. **Business Cases:** 
   - `npm run example:product-team`
   - `npm run example:kanban`
   - `npm run example:treuhand`

3. **Advanced:**
   - `npm run example:e2e`
   - `npm run example:frontend`

### Alle Examples auflisten:

```bash
npm run | grep example
```

---

## 📊 API Usage Patterns

### Pattern 1: Entity Creation

```typescript
import { EntityFactory } from '../src/entities/EntityFactory';
import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';

const rng = new RandomNumberGenerator(42);
const factory = new EntityFactory({ type: 'Task', basePriority: 50 }, rng);

// Single entity
const entity = factory.create(arrivalTime);

// Multiple entities
const entities = factory.createMultiple(count, baseTime, interval);
```

### Pattern 2: Stage Creation

```typescript
import { StageFactory } from '../src/stages/StageFactory';
import { TimeUtils } from '../src/utils/TimeUtils';

const stageFactory = new StageFactory(rng);

const stage = stageFactory.createSimpleAtomic(
  'processing',               // id
  'Processing Stage',         // name
  TimeUtils.hoursToSeconds(2), // processing time in SECONDS
  3                           // capacity
);
```

### Pattern 3: Resource Management

```typescript
import { Resource } from '../src/resources/Resource';
import { ResourceManager } from '../src/resources/ResourceManager';

const resourceManager = new ResourceManager();

const developer = new Resource('dev-1', 'Developer', 'Alice', 1);
resourceManager.addResource(developer);
```

### Pattern 4: Time Utilities

```typescript
import { TimeUtils } from '../src/utils/TimeUtils';

// Convert to seconds
TimeUtils.daysToSeconds(30);      // 30 days
TimeUtils.hoursToSeconds(4);      // 4 hours
TimeUtils.minutesToSeconds(30);   // 30 minutes

// Format duration
TimeUtils.formatDuration(3600);   // "1h 0m"
```

---

## 🔧 Troubleshooting

### "Cannot find module '../src'"

**Problem:** Import path nicht gefunden

**Lösung:**
```bash
# Stelle sicher dass du im root directory bist
cd /path/to/process-flow-sim

# Führe example aus
npm run example:product-team
```

---

### "Property 'createEntity' does not exist"

**Problem:** Veraltete API verwendet

**Lösung:**
```typescript
// FALSCH (existiert nicht):
factory.createEntity('id', arrivalTime)

// RICHTIG:
factory.create(arrivalTime)
// oder
factory.createMultiple(count, baseTime, interval)
```

---

### Compilation Errors

**Problem:** TypeScript strict mode errors

**Lösung:**
- Alle Examples verwenden jetzt korrekte API
- Wenn Fehler auftreten: `npm run build` ausführen
- Prüfen ob neueste Version der Examples verwendet wird

---

## 📝 Eigene Examples erstellen

### Minimal Template:

```typescript
import { RandomNumberGenerator } from '../src/utils/RandomNumberGenerator';
import { TimeUtils } from '../src/utils/TimeUtils';
import { EntityFactory } from '../src/entities/EntityFactory';
import { StageFactory } from '../src/stages/StageFactory';

async function runMySimulation() {
  console.log('=== My Simulation ===\n');
  
  // Setup
  const rng = new RandomNumberGenerator(42);
  const stageFactory = new StageFactory(rng);
  const factory = new EntityFactory({ type: 'Task', basePriority: 50 }, rng);
  
  // Create stage
  const stage = stageFactory.createSimpleAtomic(
    'processing',
    'Processing',
    TimeUtils.hoursToSeconds(2),
    3
  );
  
  // Create entities
  const entities = factory.createMultiple(10, 0, TimeUtils.hoursToSeconds(1));
  
  console.log('Created ' + entities.length + ' entities');
  console.log('Stage: ' + stage.name);
  
  console.log('✅ Done!');
}

runMySimulation().catch(error => {
  console.error('Error:', error);
});
```

---

## 🎯 Best Practices

### 1. **Zeitwerte in Sekunden**
```typescript
// ✅ RICHTIG
TimeUtils.hoursToSeconds(2)

// ❌ FALSCH
2 * 60 * 60 * 1000  // Millisekunden!
```

### 2. **EntityFactory richtig verwenden**
```typescript
// ✅ RICHTIG
const entities = factory.createMultiple(100, 0, interval);

// ❌ FALSCH
const entities = [];
for (let i = 0; i < 100; i++) {
  entities.push(factory.createEntity(...));  // Existiert nicht!
}
```

### 3. **String concatenation für Output**
```typescript
// ✅ RICHTIG
console.log('Result: ' + value);
console.log(`Result: ${value}`);  // Mit Klammern!

// ❌ FALSCH
console.log`Result: ${value}`;  // Backticks ohne Klammern!
```

### 4. **Stage Metrics finalisieren**
```typescript
// ✅ RICHTIG
stage.finalizeMetrics(currentTime, currentTime);
console.log('Processed: ' + stage.metrics.entitiesProcessed);

// ❌ FALSCH
console.log('Processed: ' + stage.totalEntitiesProcessed);  // Existiert nicht!
```

---

## 📚 Weitere Resourcen

### Documentation:
- `/docs` - Vollständige Dokumentation
- `EXAMPLES_SUMMARY.md` - Detaillierte Example-Übersicht

### Tests:
- `/tests/unit` - Unit Tests mit mehr Beispielen
- `/tests/integration` - Integration Tests

### Descriptions:
- `01-product-team-description.md` - Product Team Details
- `02-kanban-board-description.md` - Kanban Board Details
- `03-treuhand-description.md` - Treuhand Details

---

## ⚡ Performance Tips

### Für detaillierte Analyse:
```typescript
// Weniger Entities für detailed output
const entities = factory.createMultiple(8, 0, interval);
// Erlaubt Entity-by-Entity Timeline Tracking
```

### Für statistische Patterns:
```typescript
// Mehr Entities für statistical significance
const entities = factory.createMultiple(200, 0, interval);
// Zeigt klare Muster und Trends
```

---

## 🎓 Learning Path

### Beginner:
1. `00-minimal-example.ts` - Basics
2. `01-product-team-simulation.ts` - Business Case
3. `end-to-end-examples.ts` - Konzepte

### Intermediate:
1. `02-kanban-board-simulation.ts` - Complexity Classes
2. `03-treuhand-simulation.ts` - Detailed Tracking
3. `frontend-integration-examples.ts` - Integration

### Advanced:
- Eigene Examples erstellen
- Kombinieren mehrerer Patterns
- Erweitern für spezifische Use Cases

---

## 🔥 Highlights

### Treuhand Example:
- **Einzigartig:** Entity Timeline Tracking zeigt JEDEN Zeitabschnitt
- **Praktisch:** Work vs Wait Time Analysis
- **Actionable:** Konkrete Optimierungspotentiale (bis 82%!)

### Kanban Example:
- **Realistisch:** 4 Komplexitäts-Klassen
- **Messbar:** Throughput und Cycle Time
- **Vergleichbar:** Performance by Complexity

### Product Team Example:
- **Komplett:** 4 Flows, Rework, Priorities
- **Business-Ready:** Realistische Failure Rates
- **Transparent:** Completion by Type

---

Viel Erfolg mit den Simulationen! 🚀

**Alle Examples sind production-ready und verwenden die aktuelle API!**
