# NEW-md-rahmen — molecular-data: Plugin eintragen, Route „Genetics“ und Eintrag „Filter“

## State

- Goal/Status: Geplant, Spec übernommen aus `STORY-026`; Gerüst des Plugins liegt vor (2026-12-03)
- Next step: Umsetzung planen (2026-12-03)
- Open:
  - Nichts
- Decided:
  - Eigenes Plugin `molecular-data`, Aufbau wie `process-manager`; setzt `patient` voraus (2026-11-24)
  - Hauptroute `genetics` („Genetics“), Slot `molecular-data.genetics`, Standardlayout mit Kopfbereich und Sidebar; erster Eintrag „Filter“ als Feature `filter` (2026-11-25)
  - Die App läuft mit abgeschaltetem Plugin; ohne `patient` ist `molecular-data` `blocked` (Regel 1.4 von `plugins.md`) (2026-11-25)
  - Kein eigener Inhalt der Hauptroute; die Seite „Filter“ enthält zunächst nur einen Platzhalter (2026-12-03)
- References: Spec `NEW-md-rahmen_spec.md`; Story `STORY-026`; `STORY-025` (Filtermaske); Scope `plugins/molecular-data.md`

State confirmed after entry 2026-12-03 — Übernahme aus STORY-026 (576297bd5996)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Namen und Aufbau der Route und des Slots wurden am 2026-11-25 entschieden und der Scope freigegeben.

### Decided

- Aus `STORY-026` übernommen.

### Open

- Nichts.
