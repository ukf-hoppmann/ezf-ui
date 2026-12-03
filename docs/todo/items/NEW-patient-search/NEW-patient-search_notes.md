# NEW-patient-search — Patient: Suchfeld als Baustein `PatientSearch` herauslösen

## State

- Goal/Status: Geplant, Spec übernommen aus `STORY-026`; noch nicht begonnen (2026-12-03)
- Next step: Umsetzung planen: `PatientField` aufteilen, Tests des unveränderten Verhaltens zuerst (2026-12-03)
- Open:
  - Nichts
- Decided:
  - `PatientSearch` meldet nur den gewählten Patienten (`onPick`), setzt nie `piz` (Scope `plugins/patient`, Regel 1.4) (2026-11-24)
  - `PatientField` nutzt `PatientSearch` und behält sein Verhalten; die Suche wird nicht kopiert (Regel 12.2) (2026-11-24)
  - Das Suchfeld ist das herausgelöste Feld samt Trefferliste und Hinweisen („sucht“, „fehlgeschlagen“, „keine Treffer“), nicht eine reine Suchfunktion (2026-12-03)
  - `PatientSearch` und die Verantwortlichkeiten in `plugins.md` und im Katalog von `patient` werden mit ergänzt (Regel 12.4) (2026-11-30)
- References: Spec `NEW-patient-search_spec.md`; Story `STORY-026`; Scope `plugins/patient.md`

State confirmed after entry 2026-12-03 — Übernahme aus STORY-026 (f4eb65aa0550)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Klarstellung mit dem Owner: Herausgelöst wird das Suchfeld ohne „aktuellen Patienten setzen“; die Kopfzeile setzt den Patienten weiter, „Genetics“ legt ihn als Auswahl ab.

### Decided

- Siehe Kopf.

### Open

- Nichts.
