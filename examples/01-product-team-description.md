# Example 1: Product Team mit Multi-Flow und Rework

## 📋 Situation

### Unternehmen
**SoftwareCo AG** - Ein mittelständisches Software-Unternehmen mit einem Product Team von 12 Personen.

### Team-Struktur
- **2 Product Owners** - Priorisierung und Exploration
- **6 Entwickler** - Development und Integration
- **2 QA Engineers** - Testing
- **2 DevOps Engineers** - Deployment und Operations

### Prozess-Flows

#### 1. **Exploration Flow**
Neue Ideen und Features werden evaluiert:
- **Backlog** → **Spike** → **Decision**
- Duration: 2-5 Tage pro Feature-Idee
- Output: Go/No-Go Entscheidung

#### 2. **Development Flow**
Genehmigte Features werden entwickelt:
- **Ready** → **Implementation** → **Code Review** → **Integration**
- Duration: 3-10 Tage
- Rework-Rate: 20% (Code Review fails zurück zu Implementation)

#### 3. **Integration & Test Flow**
- **Integration** → **Testing** → **Staging**
- Duration: 1-3 Tage
- **CRITICAL**: 30% Test-Failures → Rework zurück zu Development!

#### 4. **Operations Flow**
- **Staging** → **Production Deployment** → **Monitoring**
- Duration: 0.5-1 Tag
- Rollback-Rate: 5%

### Realistische Constraints

1. **Resource Contention**
   - Entwickler arbeiten an Development UND Integration
   - QA Engineers testen in Integration UND Operations
   - Shared Resources führen zu Warteschlangen

2. **WIP Limits** (Kanban)
   - Ready: Max 8 Items
   - Implementation: Max 6 Items
   - Integration: Max 4 Items
   - Testing: Max 3 Items

3. **Prioritäten**
   - Bugfixes: Priority 90
   - Features: Priority 50
   - Tech Debt: Priority 30
   - Exploration: Priority 40

4. **Rework-Loop**
   - Integration Test Failure → Back to "Ready for Development"
   - Verliert Progress, behält aber Context (Attribute)
   - Priority erhöht sich auf 80 (Urgent Fix)

### Metriken-Ziele
- Lead Time: < 12 Tage (Exploration → Production)
- Integration Success Rate: > 70%
- WIP: < 20 Items im System
- Developer Utilization: 70-85%

### Typische Entity-Typen
1. **Feature** (50% der Items)
   - Complexity: Medium-High
   - Processing Time: 5-10 Tage
   - Test-Pass-Rate: 75%

2. **Bugfix** (30% der Items)
   - Complexity: Low-Medium
   - Processing Time: 1-3 Tage
   - Test-Pass-Rate: 85%

3. **Tech Debt** (10% der Items)
   - Complexity: Medium
   - Processing Time: 3-6 Tage
   - Test-Pass-Rate: 80%

4. **Exploration** (10% der Items)
   - Complexity: Variable
   - Processing Time: 2-5 Tage
   - Go-Rate: 60%

### Realistisches Szenario
Simulation über 90 Tage (3 Monate):
- ~45 Features
- ~30 Bugfixes
- ~8 Tech Debt Items
- ~12 Exploration Items

Erwartete Outcomes:
- ~30 Features in Production
- ~28 Bugfixes deployed
- ~5 Tech Debt Items completed
- ~7 Explorations approved (60% Go-Rate)
- ~15 Items in Rework (30% Failure)
