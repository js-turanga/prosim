# Example 2: KANBAN Board mit unterschiedlicher Komplexität

## 📋 Situation

### Unternehmen
**AgileWorks GmbH** - Ein digitales Produktentwicklungs-Team mit striktem KANBAN-Ansatz.

### Team-Struktur
- **1 Product Owner** - Backlog Management
- **2 UX/UI Designer** - Design
- **5 Full-Stack Entwickler** - Implementation
- **2 Senior Developers** - Review
- **Shared QA** - Testing (Teil des Teams)

### KANBAN Board

```
┌─────────┬────────┬────────┬───────┬───────────┬────────┬──────┐
│ Backlog │ Define │ Design │ Ready │ Implement │ Review │ Done │
│ WIP: ∞  │ WIP: 3 │ WIP: 4 │WIP: 5 │  WIP: 5   │ WIP: 3 │ WIP:∞│
└─────────┴────────┴────────┴───────┴───────────┴────────┴──────┘
```

### Spalten-Beschreibung

#### 1. **Backlog**
- Unbegrenzt
- Priorisierung durch Product Owner
- Enthält alle offenen Items

#### 2. **Define** (WIP: 3)
- Requirements klären
- Acceptance Criteria definieren
- Duration: 0.5-2 Tage
- Output: User Story mit Details

#### 3. **Design** (WIP: 4)
- UI/UX Design erstellen
- Technisches Design
- Duration: 1-4 Tage
- Resources: Designer (1)

#### 4. **Ready** (WIP: 5)
- Ready-to-Implement Queue
- Alle Voraussetzungen erfüllt
- Pull-basiert von Developers

#### 5. **Implement** (WIP: 5)
- Coding + Unit Tests
- Duration: 2-10 Tage (abhängig von Komplexität!)
- Resources: Developer (1)

#### 6. **Review** (WIP: 3)
- Code Review
- QA Testing
- Duration: 0.5-2 Tage
- Resources: Senior Developer (1)
- Rework-Rate: 15%

#### 7. **Done**
- Deployed to Production
- Keine WIP-Limits
- Metriken-Tracking

### Entity-Komplexitäten

Dies ist der Kern dieses Beispiels - **realistische Komplexitätsverteilung**:

#### **Small** (30% der Items)
- Complexity: 1-2 Story Points
- Implementation: 0.5-1 Tag
- Design: 0.5-1 Tag
- Review: 0.5 Tag
- Beispiele: Bug Fixes, Minor UI Tweaks, Config Changes

#### **Medium** (50% der Items)
- Complexity: 3-5 Story Points
- Implementation: 2-4 Tage
- Design: 1-2 Tage
- Review: 1 Tag
- Beispiele: New Features, API Integrations, DB Schema Changes

#### **Large** (15% der Items)
- Complexity: 8-13 Story Points
- Implementation: 5-10 Tage
- Design: 2-4 Tage
- Review: 1-2 Tage
- Beispiele: New Modules, Complex Workflows, Major Refactorings

#### **Extra-Large** (5% der Items)
- Complexity: 13-21 Story Points
- Implementation: 10-20 Tage
- Design: 3-6 Tage
- Review: 2-3 Tage
- Beispiele: New Subsystems, Platform Migrations

### Realistische Metriken

**Cycle Time by Complexity:**
- Small: 1-3 Tage
- Medium: 4-8 Tage
- Large: 10-18 Tage
- XL: 18-30 Tage

**Throughput Target:**
- ~20 Items/Woche (gemischt)
- Small dominiert (30%), aber Large Items blockieren

**WIP Distribution:**
- Total WIP sollte ~15-20 Items sein
- Bottleneck oft in "Implement" oder "Review"

### Pull-System Regeln

1. **Developers pullen nur wenn < WIP Limit**
2. **Priorität: Alteste Item zuerst** (FIFO mit Aging)
3. **Blocked Items** werden zurück gestellt
4. **Expedite Lane** für kritische Bugs (Priority > 95)

### Typisches Szenario (60 Tage)

**Input:**
- 30 Small Items
- 50 Medium Items
- 15 Large Items
- 5 XL Items
- Total: 100 Items

**Expected Output:**
- ~70-80 Items completed
- 20-30 Items noch in Progress
- Cycle Time Distribution sichtbar
- Bottleneck-Identifikation

### Kritische Fragen zu beantworten

1. **Was ist der tatsächliche Durchsatz?**
   - Items pro Woche gesamt
   - Items pro Woche nach Komplexität

2. **Wo ist der Bottleneck?**
   - Welche Spalte hat längste Queue?
   - Welche Spalte hat höchste Utilization?

3. **Sind WIP-Limits richtig gesetzt?**
   - Zu restriktiv → Starvation
   - Zu großzügig → Waste

4. **Wie wirkt sich Komplexität aus?**
   - Blockieren Large Items das System?
   - Sollten wir Large Items splitten?

5. **Fairness zwischen Komplexitäten?**
   - Verhungern Small Items?
   - Dominieren Large Items?
