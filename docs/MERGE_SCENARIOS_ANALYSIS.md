# Merge/Join Scenarios - Stage A + B → Stage C

## 🎯 Szenario: Zwei Stages führen zu einer Stage

```
[Stage A] ────┐
              ├──► [Stage C]
[Stage B] ────┘
```

## ⚠️ Konsequenzen & Herausforderungen

### 1. **Queue-Mixing Problem**

#### Was passiert?

```typescript
flows: [
  { id: 'f1', fromStage: 'stage-a', toStage: 'stage-c' },
  { id: 'f2', fromStage: 'stage-b', toStage: 'stage-c' }
]
```

**Stage C hat NUR EINE Input Queue!**

```
Stage A Output ──┐
                 ├──► Stage C Input Queue (MIXED!)
Stage B Output ──┘
```

#### Konsequenzen:

✅ **Funktioniert grundsätzlich!**
- Entities von A und B landen beide in C's Input Queue
- Werden dort nach Queue Discipline sortiert (FIFO, PRIORITY, etc.)

❌ **Potenzielle Probleme:**

1. **Keine Fairness-Garantie**
   - Wenn A viel schneller ist als B → Queue voll mit A-Entities
   - B-Entities verhungern (Starvation)

2. **Keine Koordination**
   - Kein "warte auf beide" Mechanismus
   - Kein "matched pair" Processing

3. **Keine separate Statistiken**
   - Schwer zu tracken: "Wie viele von A vs B?"
   - Queue-Längen nicht differenzierbar

---

### 2. **Konkrete Szenarien & Lösungen**

#### Szenario 1: **Einfaches Merge (Independent Processing)**

```
[Cutting] ────┐
              ├──► [Painting] ──► Output
[Drilling] ───┘
```

**Charakteristik:**
- Parts sind UNABHÄNGIG
- Keine Koordination nötig
- Jedes Part wird einzeln verarbeitet

**Lösung:**
```typescript
flows: [
  { id: 'cut-to-paint', fromStage: 'cutting', toStage: 'painting' },
  { id: 'drill-to-paint', fromStage: 'drilling', toStage: 'painting' }
]

// Stage C
{
  id: 'painting',
  inputQueue: new Queue('painting-input'),
  queueDiscipline: 'FIFO',  // Oder PRIORITY für Fairness
  capacity: 2  // Kann parallel verarbeiten
}
```

**Konsequenzen:**
- ✅ Funktioniert out-of-the-box
- ✅ Einfach und klar
- ⚠️ Keine Fairness zwischen A und B
- ⚠️ Keine separate Tracking

**Verbesserung (Fairness):**
```typescript
// Option 1: Priority-basiert
cuttingEntity.priority = 50;
drillingEntity.priority = 50;  // Gleiche Priorität

{
  inputQueue: new PriorityQueue('painting-input'),
  queueDiscipline: 'PRIORITY'
}

// Option 2: Custom Discipline
{
  inputQueue: new RoundRobinQueue('painting-input'),  // Würde neue Discipline benötigen
  queueDiscipline: 'ROUND_ROBIN'  // Alterniert zwischen Sources
}
```

---

#### Szenario 2: **Assembly/Join (Matched Pair Processing)**

```
[Get Part A] ────┐
                 ├──► [Assembly] ──► Output
[Get Part B] ────┘
```

**Charakteristik:**
- Parts müssen ZUSAMMEN verarbeitet werden
- Part A wartet auf Part B (und umgekehrt)
- "Matched Pair" Semantik

**Problem mit direktem Merge:**
```typescript
// ❌ FUNKTIONIERT NICHT RICHTIG!
flows: [
  { id: 'a-to-assembly', fromStage: 'get-part-a', toStage: 'assembly' },
  { id: 'b-to-assembly', fromStage: 'get-part-b', toStage: 'assembly' }
]

// Assembly würde Parts EINZELN verarbeiten, nicht zusammen!
```

**Konsequenzen:**
- ❌ Keine Koordination
- ❌ Part A wird ohne Part B verarbeitet
- ❌ Falsche Semantik

**Lösung 1: Composite Stage mit Synchronisation**
```typescript
{
  type: 'COMPOSITE',
  id: 'assembly-process',
  childStages: [
    'buffer-a',      // Wartet auf Part A
    'buffer-b',      // Wartet auf Part B
    'join-point',    // Koordiniert A+B
    'assemble'       // Führt Assembly aus
  ],
  internalFlows: [
    { from: 'buffer-a', to: 'join-point' },
    { from: 'buffer-b', to: 'join-point' },
    { from: 'join-point', to: 'assemble' }
  ]
}

// Join-Point Stage (Custom Implementation)
class JoinStage extends AtomicStage {
  private waitingAs: Entity[] = [];
  private waitingBs: Entity[] = [];
  
  canStartProcessing(): boolean {
    // Nur wenn BEIDE verfügbar
    return this.waitingAs.length > 0 && this.waitingBs.length > 0;
  }
  
  startProcessing(): ProcessingEntity {
    const partA = this.waitingAs.shift()!;
    const partB = this.waitingBs.shift()!;
    
    // Erstelle kombinierte Entity
    const assembled = new Entity('assembled-' + partA.id, 'Assembly', 50, now);
    assembled.setAttribute('partA', partA);
    assembled.setAttribute('partB', partB);
    
    return { entity: assembled, startTime: now, ... };
  }
}
```

**Lösung 2: Vorgeschaltete Synchronisations-Stage**
```typescript
[Get Part A] ──► [Buffer A] ────┐
                                 ├──► [Join] ──► [Assembly]
[Get Part B] ──► [Buffer B] ────┘

// Join Stage wartet auf beide Buffers
class JoinStage {
  checkBothAvailable(): boolean {
    return bufferA.hasEntity() && bufferB.hasEntity();
  }
  
  processJoin(): Entity {
    const a = bufferA.dequeue();
    const b = bufferB.dequeue();
    return this.combine(a, b);
  }
}
```

---

#### Szenario 3: **Priority Merge (Different Priorities)**

```
[High Priority Tasks] ────┐
                          ├──► [Processing] ──► Output
[Low Priority Tasks] ─────┘
```

**Lösung:**
```typescript
flows: [
  { id: 'high-to-proc', fromStage: 'high-priority', toStage: 'processing' },
  { id: 'low-to-proc', fromStage: 'low-priority', toStage: 'processing' }
]

// Processing Stage mit Priority Queue
{
  id: 'processing',
  inputQueue: new PriorityQueue('proc-input'),
  queueDiscipline: 'PRIORITY'
}

// Entities bekommen unterschiedliche Prioritäten
highPrioEntity.priority = 90;
lowPrioEntity.priority = 30;
```

**Konsequenzen:**
- ✅ High-Priority wird bevorzugt
- ✅ Funktioniert wie erwartet
- ⚠️ Low-Priority kann verhungern bei hoher High-Priority Last
- ⚠️ Keine WIP-Limits pro Source

**Verbesserung (Anti-Starvation):**
```typescript
// Aging Mechanism in ReprioritizationManager
{
  enabled: true,
  algorithm: ReprioritizationAlgorithm.WEIGHTED_SCORE,
  triggers: [
    {
      type: ReprioritizationTriggerType.WAIT_TIME,
      threshold: TimeUtils.minutesToSeconds(10)  // Nach 10 Min
    }
  ]
}

// Alte Low-Priority Entities werden hochpriorisiert
reprioritizationManager.reprioritize(queue, currentTime);
```

---

#### Szenario 4: **Load Balancing (Reverse)**

```
                  ┌──► [Worker A]
[Input Queue] ────┼──► [Worker B]
                  └──► [Worker C]
                          │
                          ├──► [Post-Process]
                          │
```

**Problem:** Was wenn A, B, C wieder zusammenführen?

```
[Worker A] ────┐
[Worker B] ────┼──► [Post-Process]
[Worker C] ────┘
```

**Konsequenzen:**
- ✅ Funktioniert (wie Szenario 1)
- ⚠️ Reihenfolge kann durcheinander sein
- ⚠️ Worker mit unterschiedlichen Geschwindigkeiten → Unbalanced Queue

**Tracking-Problem:**
```typescript
// Schwer zu sagen: "Welcher Worker hat wie viel beigetragen?"
// Lösung: Entity Attributes
workerAEntity.setAttribute('processedBy', 'worker-a');
workerBEntity.setAttribute('processedBy', 'worker-b');

// Später auswerten
const stats = entities.reduce((acc, e) => {
  const worker = e.getAttribute('processedBy');
  acc[worker] = (acc[worker] || 0) + 1;
  return acc;
}, {});
```

---

### 3. **Metriken & Analyse**

#### Problem: Queue-Metriken sind gemischt

```typescript
// Stage C's Input Queue enthält Entities von A und B
const queueMetrics = stageC.inputQueue.getMetrics();

console.log(queueMetrics.averageLength);  // Gesamt, nicht differenziert
console.log(queueMetrics.averageWaitTime);  // Gesamt, nicht pro Source
```

#### Lösung: Custom Tracking

```typescript
// Bei Entity-Erstellung Source markieren
entityFromA.setAttribute('source', 'stage-a');
entityFromB.setAttribute('source', 'stage-b');

// Custom Metrics Collector
class SourceAwareMetricsCollector extends MetricsCollector {
  collectBySource(queue: Queue): Map<string, QueueMetrics> {
    const metrics = new Map();
    
    for (const source of ['stage-a', 'stage-b']) {
      const sourceEntities = queue.getEntities()
        .filter(e => e.getAttribute('source') === source);
      
      metrics.set(source, {
        length: sourceEntities.length,
        averageWaitTime: this.calculateAvgWait(sourceEntities)
      });
    }
    
    return metrics;
  }
}

// Später analysieren
const sourceMetrics = collector.collectBySource(stageC.inputQueue);
console.log(`Queue length from A: ${sourceMetrics.get('stage-a').length}`);
console.log(`Queue length from B: ${sourceMetrics.get('stage-b').length}`);
```

---

### 4. **WIP Limits & Flow Control**

#### Problem: Wie WIP-Limit bei Merge?

```typescript
{
  id: 'stage-c',
  wipLimit: 10,  // Gilt für ALLE eingehenden Entities
  inputQueue: queue,
  capacity: 2
}
```

**Konsequenzen:**
- WIP-Limit blockiert BEIDE Sources gleichzeitig
- Keine separate Kontrolle für A vs B

#### Wenn separate WIP-Kontrolle gewünscht:

**Option 1: Vorgeschaltete Buffer-Stages**
```typescript
[Stage A] ──► [Buffer A (WIP=5)] ────┐
                                     ├──► [Stage C]
[Stage B] ──► [Buffer B (WIP=5)] ────┘
```

**Option 2: Custom WIP Logic**
```typescript
class SourceAwareStage extends AtomicStage {
  private sourceWIPLimits = new Map([
    ['stage-a', 5],
    ['stage-b', 5]
  ]);
  
  canAcceptFrom(source: string): boolean {
    const currentWIP = this.countWIPFromSource(source);
    const limit = this.sourceWIPLimits.get(source)!;
    return currentWIP < limit;
  }
  
  private countWIPFromSource(source: string): number {
    return this.inputQueue.getEntities()
      .filter(e => e.getAttribute('source') === source)
      .length;
  }
}
```

---

### 5. **Fairness & Scheduling**

#### Problem: Unfaire Behandlung

```
Stage A: Fast (1 entity/sec)
Stage B: Slow (1 entity/10sec)

→ Stage C's Queue ist 90% voll mit A-Entities
→ B-Entities verhungern
```

#### Lösungen:

**Option 1: Round-Robin Scheduling**
```typescript
// Neue Queue Discipline (müsste implementiert werden)
class RoundRobinQueue extends Queue {
  private sourceIndex = 0;
  private sources = ['stage-a', 'stage-b'];
  
  dequeue(): Entity | null {
    // Probiere aktuelle Source
    const currentSource = this.sources[this.sourceIndex];
    const entity = this.findBySource(currentSource);
    
    if (entity) {
      this.sourceIndex = (this.sourceIndex + 1) % this.sources.length;
      return entity;
    }
    
    // Fallback: Nächste Source probieren
    this.sourceIndex = (this.sourceIndex + 1) % this.sources.length;
    return this.dequeue();
  }
}
```

**Option 2: Weighted Fair Queueing**
```typescript
class WeightedQueue extends Queue {
  private weights = new Map([
    ['stage-a', 0.7],  // 70% der Kapazität
    ['stage-b', 0.3]   // 30% der Kapazität
  ]);
  
  private processedCounts = new Map();
  
  dequeue(): Entity | null {
    // Finde Source die "hinterherhinkt"
    const targetSource = this.findUnderservedSource();
    return this.findBySource(targetSource) || super.dequeue();
  }
}
```

**Option 3: Separate Capacity Reservation**
```typescript
{
  id: 'stage-c',
  capacity: 4,  // Total
  
  // Custom: Reserve capacity per source
  capacityReservation: {
    'stage-a': 2,  // 2 slots für A
    'stage-b': 2   // 2 slots für B
  }
}
```

---

## 📊 Zusammenfassung: Konsequenzen-Matrix

| Aspekt | Einfaches Merge | Assembly/Join | Priority Merge |
|--------|----------------|---------------|----------------|
| **Funktioniert out-of-box** | ✅ Ja | ❌ Nein | ✅ Ja |
| **Fairness** | ⚠️ Nicht garantiert | N/A | ⚠️ Starvation möglich |
| **Koordination** | ❌ Keine | ✅ Benötigt (Custom) | ❌ Keine |
| **Tracking** | ⚠️ Manuell | ✅ Via Attributes | ⚠️ Manuell |
| **WIP Control** | ⚠️ Gemeinsam | ⚠️ Gemeinsam | ⚠️ Gemeinsam |
| **Komplexität** | ⭐ Low | ⭐⭐⭐⭐ High | ⭐⭐ Medium |

---

## 🎯 Best Practices

### ✅ DO's

1. **Markiere Source bei Entity-Erstellung**
```typescript
entity.setAttribute('source', 'stage-a');
entity.setAttribute('sourceTimestamp', currentTime);
```

2. **Verwende Priority für wichtige Unterscheidungen**
```typescript
criticalEntity.priority = 90;
normalEntity.priority = 50;
```

3. **Implementiere Custom Metrics für Source-Tracking**
```typescript
const sourceMetrics = collectMetricsBySource(queue);
```

4. **Verwende Composite Stages für komplexe Joins**
```typescript
{ type: 'COMPOSITE', childStages: [...] }
```

5. **Dokumentiere Merge-Semantik**
```typescript
// MERGE POINT: Stage A (fast) + Stage B (slow) → Stage C
// Expected behavior: FIFO mixing, no coordination
```

### ❌ DON'Ts

1. **Nicht erwarten dass Entities koordiniert werden**
```typescript
// ❌ Funktioniert NICHT
// "Warte auf Part A UND Part B"
```

2. **Nicht erwarten dass WIP pro Source limitiert ist**
```typescript
// ❌ Kein separates WIP-Limit
wipLimit: 10  // Gilt für A+B zusammen
```

3. **Nicht erwarten dass Fairness automatisch garantiert ist**
```typescript
// ❌ Keine automatische Fairness
// Fast producer dominiert slow producer
```

---

## 🏁 Empfehlung

### Für **Einfaches Merge** (Independent Processing):
✅ **DIREKT VERWENDEN** - Flows reichen aus
```typescript
flows: [
  { from: 'stage-a', to: 'stage-c' },
  { from: 'stage-b', to: 'stage-c' }
]
```

### Für **Assembly/Join** (Matched Pairs):
⚠️ **COMPOSITE STAGE** verwenden
```typescript
{
  type: 'COMPOSITE',
  childStages: ['buffer-a', 'buffer-b', 'join', 'assemble']
}
```

### Für **Fair Scheduling**:
⚠️ **PRIORITY + REPRIORITIZATION** verwenden
```typescript
{
  queueDiscipline: 'PRIORITY',
  reprioritizationPolicy: {
    algorithm: 'WEIGHTED_SCORE',
    triggers: [{ type: 'WAIT_TIME', threshold: 600 }]
  }
}
```

### Für **Source-Tracking**:
✅ **ENTITY ATTRIBUTES** + Custom Metrics
```typescript
entity.setAttribute('source', 'stage-a');
// Später analysieren via Custom MetricsCollector
```

---

## 💡 Zusammenfassung

**Stage A + B → Stage C funktioniert grundsätzlich!**

**Aber beachte:**
- ✅ Entities werden gemischt in einer Queue
- ⚠️ Keine automatische Fairness
- ⚠️ Keine Koordination (Assembly benötigt Custom Logic)
- ⚠️ Tracking benötigt manuelle Attribute
- ✅ Priority Queues helfen bei Priorisierung
- ✅ Composite Stages lösen komplexe Szenarien

**Faustregel:**
- **Independent Processing** → Direkt verwenden ✅
- **Coordinated Processing** → Composite Stage 🏗️
- **Fair Scheduling** → Priority + Reprioritization ⚖️
