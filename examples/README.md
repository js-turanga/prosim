# Examples - Process Flow Simulation

Dieses Verzeichnis enthält praktische Beispiele zur Verwendung der Process Flow Simulation Engine.

---

## 📋 Verfügbare Beispiele

### 1. **Product Team Multi-Flow Simulation**
**File:** `01-product-team-simulation.ts`  
**Model:** `01-product-team-model.yaml`  
**Description:** `01-product-team-description.md`

**Features:**
- 4 verschiedene Flows (Exploration, Development, Integration, Operations)
- Rework-Loops bei Test-Failures
- Realistic Resource Contention
- WIP Limits
- Source Tracking & Fair Scheduling

**Run:**
```bash
npm run example:product-team
```

---

### 2. **Kanban Board Simulation**
**File:** `02-kanban-board-simulation.ts` (zu erstellen)  
**Model:** `02-kanban-board-model.yaml`  
**Description:** `02-kanban-board-description.md`

**Features:**
- Kanban Board mit WIP Limits
- Pull-basiertes System
- Flow Efficiency Tracking

**Run:**
```bash
npm run example:kanban
```

---

### 3. **Treuhand Simulation**
**File:** `03-treuhand-simulation.ts` (zu erstellen)  
**Model:** `03-treuhand-model.yaml`  
**Description:** `03-treuhand-description.md`

**Features:**
- Treuhand-spezifische Prozesse
- Compliance & Regulations
- Multi-Stage Approval

**Run:**
```bash
npm run example:treuhand
```

---

### 4. **End-to-End Examples**
**File:** `end-to-end-examples.ts`

**Features:**
- Vollständige Workflow-Beispiele
- Integration verschiedener Features
- Best Practices

**Run:**
```bash
npm run example:e2e
```

---

### 5. **Frontend Integration Examples**
**File:** `frontend-integration-examples.ts`

**Features:**
- Integration mit Frontend
- WebSocket Streaming
- Real-time Updates

**Run:**
```bash
npm run example:frontend
```

---

## 🚀 Quick Start

### Methode 1: npm Scripts (Empfohlen)

```bash
# Alle Examples auflisten
npm run | grep example

# Ein spezifisches Example ausführen
npm run example:product-team
```

---

### Methode 2: Direkt mit ts-node

```bash
# Einzelnes Example
npx ts-node examples/01-product-team-simulation.ts

# Mit TypeScript Compiler Optionen
npx ts-node --transpile-only examples/01-product-team-simulation.ts
```

---

### Methode 3: Kompilieren und ausführen

```bash
# 1. Build das Projekt
npm run build

# 2. Kompiliere das Example
npx tsc examples/01-product-team-simulation.ts --outDir dist/examples

# 3. Führe aus
node dist/examples/01-product-team-simulation.js
```

---

## 📊 Output

Die Examples generieren typischerweise:

### Console Output
- Simulation Progress
- Metriken & Statistics
- Bottleneck Analysis

### File Output (optional)
- CSV Reports
- JSON Results
- Performance Metrics

---

## 🔧 Troubleshooting

### "Cannot find module '../src'"

**Problem:** Import Pfad nicht gefunden

**Lösung:**
```bash
# Stelle sicher dass du im root Verzeichnis bist
cd /path/to/process-flow-sim

# Dann example ausführen
npm run example:product-team
```

---

### "ts-node: command not found"

**Problem:** ts-node nicht installiert

**Lösung:**
```bash
npm install
```

---

### YAML Loading Errors

**Problem:** YAML Model nicht gefunden

**Lösung:**
- Stelle sicher dass die .yaml Files im examples/ Verzeichnis sind
- Prüfe dass der Pfad im .ts File korrekt ist

---

## 📝 Eigene Examples erstellen

### Template:

```typescript
import {
  ProcessFlowModel,
  SimulationEngine,
  YAMLLoader
} from '../src';

async function runMySimulation() {
  console.log('=== My Simulation ===\n');
  
  // 1. Load Model
  const model = await YAMLLoader.loadModel('./examples/my-model.yaml');
  
  // 2. Create Engine
  const engine = new SimulationEngine(model);
  
  // 3. Run Simulation
  const results = await engine.run();
  
  // 4. Display Results
  console.log('Results:', results);
}

runMySimulation().catch(console.error);
```

---

## 🎯 Best Practices

1. **Verwende YAML Models** für Konfiguration
2. **Nutze npm scripts** für einfache Ausführung
3. **Aktiviere Source Tracking** für detaillierte Metriken
4. **Implementiere Fair Scheduling** für realistische Szenarien
5. **Exportiere Results** für weitere Analyse

---

## 📚 Weitere Resourcen

- **Documentation:** `/docs`
- **Tests:** `/tests` - Mehr Beispiele in den Tests
- **Source Code:** `/src` - Implementation Details

---

## ⚡ Performance Tips

### Für große Simulationen:

```typescript
// Reduziere Metrics Collection Frequency
const config: SimulationConfig = {
  metricsCollectionInterval: 3600, // 1 Stunde statt default
  // ...
};

// Deaktiviere detailliertes Logging
console.log = () => {}; // Nur in Production!
```

### Für schnelle Iterations:

```typescript
// Kurze Warmup Period
warmupPeriod: TimeUtils.hoursToSeconds(1),

// Weniger Replications
replications: 10,
```

---

Viel Erfolg mit den Simulationen! 🚀