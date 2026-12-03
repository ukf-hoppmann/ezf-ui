# TASK-126 — Patient: Suchfeld als eigenen Baustein `PatientSearch` herauslösen

## State

- Goal/Status: Abgeschlossen: vom Owner als `Completed` bestätigt (2026-12-03)
- Next step: Keiner; `PatientSearch` ist für `TASK-128` und die Patientenauswahl in „Genetics“ nutzbar (2026-12-03)
- Open:
  - Nichts
- Decided:
  - `PatientSearch` bekommt zusätzlich das optionale Prop `idleText` (Anzeige ohne Eingabe), damit `PatientField` den aktuellen Patienten im selben Feld zeigen kann, ohne die Suche zu kopieren (2026-12-03)
  - Test-IDs: Eingabe `testId`, Treffer `<testId>-option.<piz>`; `PatientField` übergibt `patientTestIds.patientField`, die bisherigen IDs bleiben gleich (2026-12-03)
  - `PatientSearch` meldet nur den gewählten Patienten (`onPick`), setzt nie `piz` (Scope `plugins/patient`, Regel 1.4) (2026-11-24)
  - `PatientField` nutzt `PatientSearch` und behält sein Verhalten; die Suche wird nicht kopiert (Regel 12.2) (2026-11-24)
  - Das Suchfeld ist das herausgelöste Feld samt Trefferliste und Hinweisen („sucht“, „fehlgeschlagen“, „keine Treffer“), nicht eine reine Suchfunktion (2026-12-03)
  - `PatientSearch` und die Verantwortlichkeiten in `plugins.md` und im Katalog von `patient` werden mit ergänzt (Regel 12.4) (2026-11-30)
- References: Spec `TASK-126_spec.md`; Story `STORY-026`; Scope `plugins/patient.md`

State confirmed after entry 2026-12-03 — Umsetzung (40491982f404)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Klarstellung mit dem Owner: Herausgelöst wird das Suchfeld ohne „aktuellen Patienten setzen“; die Kopfzeile setzt den Patienten weiter, „Genetics“ legt ihn als Auswahl ab.

### Decided

- Siehe Kopf.

### Open

- Nichts.

## 2026-12-03 — Umsetzung

### Discussed

- Plan mit den Abschnitten Absicherung, Baustein und Umbau, Doku, Integration; `PatientField.test.tsx` deckte das bestehende Verhalten schon ab und blieb unverändert.
- Das Prop `idleText` fehlt in der Spec; ohne es müsste die Suche kopiert werden (Regel 12.2).

### Decided

- `idleText` ergänzt (Owner: in Ordnung). Spec, Katalog und `current-patient.md` nennen es.
- `patientLabel` liegt in `patientLabel.ts`, weil die Lint-Regel `react-refresh/only-export-components` Exporte aus Komponentendateien verbietet.

### Open

- Nichts.
