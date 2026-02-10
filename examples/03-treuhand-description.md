# Example 3: Treuhand-Unternehmen mit Person-zu-Person Handovers

## 📋 Situation

### Unternehmen
**TreuhandPartner AG** - Ein Treuhandbüro mit 12 Mitarbeitern, das KMU bei administrativen und finanziellen Aufgaben unterstützt.

### Team-Struktur

#### **Front Office** (Customer Touch)
- **3 Kundenberater** - Erstkontakt & Qualitätssicherung
  - Nehmen alle Anfragen entgegen
  - Klären Anforderungen
  - Leiten an Spezialisten weiter (per E-Mail!)
  - Machen finale QA und Kundenrückmeldung

#### **Back Office** (Spezialisten)
- **2 Buchhaltungs-Experten** - Finanzbuchhaltung
- **2 Rechnungswesen-Spezialisten** - Jahresabschlüsse, Analysen
- **2 Steuer-Spezialisten** - Steuererklärungen, Optimierung
- **2 Personal-Administratoren** - Lohnbuchhaltung, Sozialversicherungen
- **1 Geschäftsführer** - Komplexe Fälle, Strategie

### Prozess-Flow (Person-zu-Person)

```
[Kunde] 
  ↓ E-Mail/Anruf
[Kundenberater - Intake]
  ↓ E-Mail
[Spezialisten-Pool]
  ├─ Buchhaltung
  ├─ Rechnungswesen
  ├─ Steuern
  └─ Personal
  ↓ E-Mail (fertig)
[Kundenberater - QA & Rückmeldung]
  ↓ E-Mail/Brief
[Kunde - Erledigt]
```

### Auftrags-Typen

#### 1. **Buchhaltung** (35% der Aufträge)
- Monatliche Buchhaltung
- Debitorenbuchhaltung
- Kreditorenbuchhaltung
- Duration: 2-6 Stunden
- Specialist: Buchhaltungs-Experte
- Rework: 10% (Belege fehlen)

#### 2. **Rechnungswesen** (25% der Aufträge)
- Jahresabschluss
- Quartalsberichte
- Budgetplanung
- Duration: 4-16 Stunden
- Specialist: Rechnungswesen-Spezialist
- Rework: 15% (Unklarheiten)

#### 3. **Steuern** (25% der Aufträge)
- Mehrwertsteuererklärung
- Einkommenssteuererklärung
- Steueroptimierung
- Duration: 3-12 Stunden
- Specialist: Steuer-Spezialist
- Rework: 20% (Nachfragen vom Amt)

#### 4. **Personal** (15% der Aufträge)
- Lohnbuchhaltung
- AHV/BVG Abrechnung
- Arbeitszeugnisse
- Duration: 1-4 Stunden
- Specialist: Personal-Administrator
- Rework: 5% (selten)

### Realistische Constraints

#### **E-Mail Handover Delays**
- Kundenberater → Spezialist: 2-8 Stunden (E-Mail liegt im Postfach)
- Spezialist → Kundenberater: 1-4 Stunden
- Total Handover-Overhead: 3-12 Stunden pro Auftrag!

#### **Spezialist Capacity**
- Jeder Spezialist hat eigene Queue (Postfach!)
- Keine zentrale Zuweisung
- Load Balancing: Kundenberater verteilt nach Verfügbarkeit

#### **Quality Gates**
- Kundenberater prüft Vollständigkeit (30 Min - 2 Std)
- Bei Mängeln: Zurück an Spezialisten (10% der Fälle)
- Rework dauert 50% der Original-Zeit

#### **Prioritäten**
- Dringend (Frist in 3 Tagen): Priority 90
- Normal (Frist in 14 Tagen): Priority 50
- Routine (Frist in 30 Tagen): Priority 30

### Typisches Szenario (60 Tage)

**Input:**
- 70 Buchhaltungs-Aufträge
- 50 Rechnungswesen-Aufträge
- 50 Steuer-Aufträge
- 30 Personal-Aufträge
- Total: 200 Aufträge

**Erwartete Metriken:**
- Lead Time: 5-12 Tage (inkl. Handover-Delays!)
- Handover-Overhead: 20-30% der Gesamtzeit
- Rework-Rate: 10-15%
- Berater-Utilization: 60-70% (viel Wartezeit)
- Spezialisten-Utilization: 75-85%

### Kritische Herausforderungen

#### 1. **E-Mail Bottleneck**
- Keine Echtzeit-Kommunikation
- Handover-Delays akkumulieren
- Rework-Loops dauern Tage statt Stunden

#### 2. **Keine zentrale Steuerung**
- Jeder Spezialist hat eigene Queue
- Kundenberater muss Load Balancing machen
- Ungleiche Auslastung möglich

#### 3. **Komplexe Rework-Loops**
```
Berater Intake → Spezialist → Berater QA
     ↓ (Mangel)                    ↓ (Mangel)
     Rework Anfrage ← Spezialist Rework
```

#### 4. **Frist-Druck**
- Viele Aufträge haben harte Fristen (Steuern!)
- SLA-Violations = Kundenunzufriedenheit
- Prioritäts-Chaos bei vielen dringenden Fällen

### Metriken-Ziele

1. **Lead Time:** < 10 Tage
2. **Handover Time:** < 30% der Gesamtzeit
3. **Rework-Rate:** < 12%
4. **On-Time Delivery:** > 90%
5. **Berater-Auslastung:** 65-75%
6. **Spezialisten-Auslastung:** 75-85%

### Optimierungs-Fragen

1. **Wie groß ist der E-Mail-Overhead wirklich?**
   - Kann digitale Plattform helfen?
   - Lohnt sich Automatisierung?

2. **Wo sind die Bottlenecks?**
   - Zu wenig Steuer-Spezialisten?
   - Kundenberater überlastet mit QA?

3. **Wie fair ist die Verteilung?**
   - Bekommt jeder Spezialist gleich viel?
   - Verhungern bestimmte Auftrags-Typen?

4. **Was kostet Rework?**
   - Zeit und Geld
   - Kundenzufriedenheit

5. **Können wir Fristen besser einhalten?**
   - Mehr Ressourcen?
   - Bessere Priorisierung?
