# Quick Start - Examples ausführen

## 🚀 Schnellste Methode

```bash
cd /path/to/process-flow-sim

# Product Team Simulation
npm run example:product-team

# Kanban Board
npm run example:kanban

# Treuhand
npm run example:treuhand

# End-to-End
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
example:product-team
example:kanban
example:treuhand
example:e2e
example:frontend
```

---

## 🔧 Alternative Methoden

### Mit ts-node direkt:

```bash
npx ts-node examples/01-product-team-simulation.ts
```

### Mit kompilieren:

```bash
# 1. Build
npm run build

# 2. Kompiliere Example
npx tsc examples/01-product-team-simulation.ts --outDir dist/examples

# 3. Run
node dist/examples/01-product-team-simulation.js
```

---

## 📊 Erwartete Output

```
=== Product Team Multi-Flow Simulation ===

Loading model from YAML...
✓ Loaded: Product Team Model
  Processes: 4
  Resources: 12
  Arrivals: 4

Initializing simulation engine...
Running simulation...

=== Results ===
Throughput: 234 entities/day
Average Lead Time: 5.2 days
Resource Utilization: 78%

[Detaillierte Metriken folgen...]
```

---

## ⚠️ Troubleshooting

### Error: "Cannot find module"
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

### YAML Loading Error
```bash
# Solution: Prüfe dass .yaml files existieren
ls examples/*.yaml
```

---

## 💡 Tips

- **Erste Ausführung:** `npm run example:product-team` (am umfangreichsten)
- **Schneller Test:** `npm run example:e2e` (kürzer)
- **Frontend Test:** `npm run example:frontend` (WebSocket)

---

Viel Erfolg! 🎯