# Quick Start - Examples ausführen

## 🚀 Schnellste Methode

```bash
cd /path/to/process-flow-sim

# Minimal Example (Start hier!)
npm run example:minimal

# Product Team Simulation
npm run example:product-team

# Kanban Board
npm run example:kanban

# Treuhand (mit detailliertem Timeline Tracking!)
npm run example:treuhand

# End-to-End Basics
npm run example:e2e

# Frontend Integration
npm run example:frontend
```

---

## 📋 Alle verfügbaren Examples

```bash
# Liste alle example scripts
npm run | grep example
```

Output:
```
example:minimal
example:simple
example:product-team
example:kanban
example:treuhand
example:e2e
example:frontend
```

---

## 📊 Erwartete Outputs

### Minimal Example
```
=== Minimal Working Example ===

Creating entities...
Created 10 entities

Processing entities...
  ✓ task-1 completed at 1m 0s
  ✓ task-2 completed at 1m 0s
  [...]

=== RESULTS ===
Entities Processed: 10
Average Processing Time: 1m 0s
Utilization: 50.0%
Total Simulation Time: 10m 0s

✅ Example completed successfully!
```

### Product Team
```
=== Product Team Simulation ===

SoftwareCo AG - 90 days
Team: 12 persons

Work items created:
  Features: 45
  Bugfixes: 30
  Tech Debt: 8
  Exploration: 12
  Total: 95

=== RESULTS ===

Completion:
  Total: 95
  Completed: 52 (54.7%)
  In Rework: 43 (45.3%)

Failures:
  Code Review: 19 (20% expected)
  Testing: 28 (30% expected)
  Total Rework: 43

By Type:
  Features: 25/45
  Bugfixes: 18/30
  Tech Debt: 5/8
  Exploration: 4/12

✅ Simulation completed!
```

### Kanban Board
```
=== KANBAN Board Simulation ===

AgileWorks GmbH - 60 days

Work items by complexity:
  Small (1-2 SP): 30
  Medium (3-5 SP): 50
  Large (8-13 SP): 15
  XL (13-21 SP): 5
  Total: 100

=== RESULTS ===

Overall:
  Total: 100
  Completed: 73 (73.0%)
  In Progress: 27
  Throughput: 8.5 items/week

By Complexity:
  Small: 30/30 (100.0%)
  Medium: 37/50 (74.0%)
  Large: 6/15 (40.0%)
  XL: 0/5 (0.0%)

Cycle Time Estimates:
  Small: 1-3 days
  Medium: 4-8 days
  Large: 10-18 days
  XL: 18-30 days

✅ Simulation completed!
```

### Treuhand (Extended)
```
=== Treuhand Simulation (Entity Timeline Tracking) ===

TreuhandPartner AG - 60 days

=== DETAILED ENTITY TIMELINES ===

ENTITY #1: buchhaltung-1 (Buchhaltung)
  Stage-by-Stage Breakdown:
  Stage                    | Work Time | Wait Time | Start    | End
  -------------------------------------------------------------------------------
  Intake (Berater)         | 1h 0m     | 14m 40s   | 0.0s     | 1h 14m
  E-Mail to Specialist     | 0.0s      | 3h 33m    | 1h 14m   | 4h 47m
  Buchhaltung Processing   | 4h 0m     | 12m 28s   | 4h 47m   | 9h 0m
  E-Mail to Berater        | 0.0s      | 3h 41m    | 9h 0m    | 12h 42m
  QA (Berater)             | 1h 0m     | 2m 52s    | 12h 42m  | 13h 44m
  -------------------------------------------------------------------------------
  TOTALS:
    Total Work Time: 6h 0m
    Total Wait Time: 7h 44m
    Work/Wait Ratio: 0.77
    Work %: 43.6%
    Wait %: 56.4%

[... weitere Entities ...]

=== SUMMARY STATISTICS ===

AVERAGE TIMES ACROSS ALL ENTITIES:
  Avg Work Time: 8h 46m
  Avg Wait Time: 8h 33m
  Avg Lead Time: 2d 20h
  Work %: 12.2%
  Wait %: 12.3%

=== KEY INSIGHTS ===

FLOW EFFICIENCY:
  Work represents only 12.2% of lead time
  Wait represents 12.3% of lead time
  → Items spend most time WAITING!

E-MAIL HANDOVER IMPACT:
  Avg handover: 7h 9m per item
  Handover as % of wait time: 83.8%

OPTIMIZATION POTENTIAL:
  If we eliminate E-Mail delays:
    Lead time could reduce by ~10%
  If we reduce all wait times by 50%:
    Improvement: 82%

✅ Detailed simulation completed!
```

---

## 🔧 Alternative Methoden

### Mit ts-node direkt:

```bash
npx ts-node examples/00-minimal-example.ts
npx ts-node examples/01-product-team-simulation.ts
npx ts-node examples/03-treuhand-simulation.ts
```

### Mit kompilieren:

```bash
# 1. Build project
npm run build

# 2. Compile example
npx tsc examples/01-product-team-simulation.ts --outDir dist/examples

# 3. Run
node dist/examples/01-product-team-simulation.js
```

---

## ⚠️ Troubleshooting

### Error: "Cannot find module '../src'"
```bash
# Solution: Stelle sicher im root zu sein
cd /path/to/process-flow-sim
npm run example:product-team
```

### Error: "ts-node not found"
```bash
# Solution: Dependencies installieren
npm install
```

### Error: "Property 'createEntity' does not exist"
```bash
# Solution: Alte Example-Version verwendet
# Aktualisiere auf neueste Examples
git pull  # oder lade neueste Files
```

### Compilation Errors
```bash
# Solution: Build project first
npm run build
```

---

## 💡 Empfohlene Reihenfolge

### 1. **Anfänger - Start hier:**
```bash
npm run example:minimal
```
- Einfachstes Example
- Zeigt grundlegende Konzepte
- Schnell durchlaufen

### 2. **Business Cases verstehen:**
```bash
npm run example:product-team
npm run example:kanban
```
- Realistische Szenarien
- Business Metrics
- Praktische Anwendung

### 3. **Detaillierte Analysis:**
```bash
npm run example:treuhand
```
- Entity Timeline Tracking
- Work vs Wait Time
- Optimization Potential
- **Highlight!**

### 4. **Konzepte & Integration:**
```bash
npm run example:e2e
npm run example:frontend
```
- Queue Theory
- Integration Patterns
- Advanced Features

---

## 🎯 Tips & Tricks

### Für schnelle Tests:
```bash
# Kürzeste Examples (< 1 Sekunde)
npm run example:e2e
npm run example:frontend
```

### Für detaillierte Analysis:
```bash
# Treuhand zeigt Entity-by-Entity Timeline
npm run example:treuhand
```

### Für Business Präsentationen:
```bash
# Product Team & Kanban haben gute Metriken
npm run example:product-team
npm run example:kanban
```

### Für Learning:
```bash
# Start mit Minimal, dann Product Team
npm run example:minimal
npm run example:product-team
```

---

## 📚 Weitere Informationen

### Detaillierte Dokumentation:
- `examples/README.md` - Vollständige Example-Dokumentation
- `EXAMPLES_SUMMARY.md` - Detaillierte Übersicht

### Business Case Details:
- `examples/01-product-team-description.md` - Product Team
- `examples/02-kanban-board-description.md` - Kanban Board
- `examples/03-treuhand-description.md` - Treuhand

### API Usage:
Siehe `examples/README.md` → "API Usage Patterns" für:
- EntityFactory.create() vs createMultiple()
- StageFactory Patterns
- ResourceManager Usage
- TimeUtils Conversions

---

## 🔥 Highlights

### **Treuhand Example** - Must See!
- Zeigt **jeden Zeitabschnitt** für jede Entity
- Work Time vs Wait Time Analysis
- **83.8% der Wait Time sind E-Mail Delays!**
- **82% Improvement Potential!**

### **Kanban Example** - Complexity Matters!
- Small Items: 100% completed
- XL Items: 0% completed in 60 days!
- Zeigt klare Patterns

### **Product Team** - Realistic Rework!
- 20% Code Review Failures
- 30% Test Failures
- 5% Deployment Rollbacks
- Business-Ready Metrics

---

Viel Erfolg mit den Simulationen! 🚀

**Alle Examples verwenden die aktuelle API und sind production-ready!**
