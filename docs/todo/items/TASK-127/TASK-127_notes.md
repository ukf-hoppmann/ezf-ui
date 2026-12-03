# TASK-127 — molecular-data: Plugin eintragen, Route „Genetics“ und Eintrag „Filter“

## State

- Goal/Status: Umgesetzt und geprüft, wartet auf Bestätigung des Owners (2026-12-03)
- Next step: Owner bestätigt; Techdocs zu „Genetics“ folgen in `TASK-130` (2026-12-03)
- Open:
  - `api: molecularDataApi` ist noch nicht in der Definition eingetragen (Abweichung von der Spec, siehe Eintrag vom 2026-12-03); Owner bestätigt oder verlangt den leeren Eintrag (2026-12-03)
- Decided:
  - Eigenes Plugin `molecular-data`, Aufbau wie `process-manager`; setzt `patient` voraus (2026-11-24)
  - Hauptroute `genetics` („Genetics“), Slot `molecular-data.genetics`, Standardlayout mit Kopfbereich und Sidebar; erster Eintrag „Filter“ als Feature `filter` (2026-11-25)
  - Die App läuft mit abgeschaltetem Plugin; ohne `patient` ist `molecular-data` `blocked` (Regel 1.4 von `plugins.md`) (2026-11-25)
  - Kein eigener Inhalt der Hauptroute; die Seite „Filter“ enthält zunächst nur einen Platzhalter (2026-12-03)
  - Tests zuerst: `molecularDataPlugin.test.tsx` mit Fixture-Erweiterungs-Plugin `molecular-addon` (2026-12-03)
- References: Spec `TASK-127_spec.md`; Story `STORY-026`; `STORY-025` (Filtermaske); Scope `plugins/molecular-data.md`; Test `tests/implementation/integration/app/plugins/molecularDataPlugin.test.tsx`

State confirmed after entry 2026-12-03 — Übernahme aus STORY-026 (576297bd5996)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Namen und Aufbau der Route und des Slots wurden am 2026-11-25 entschieden und der Scope freigegeben.

### Decided

- Aus `STORY-026` übernommen.

### Open

- Nichts.

## 2026-12-03 — Umsetzung

### Discussed

- Plan in fünf Abschnitten (Manifest und Texte, Seite und Definition, Konfiguration, Integrationstests, Doku), Tests zuerst.
- Frage: Soll `index.ts` schon `api: molecularDataApi` setzen, wie die Spec es nennt? Option A: jetzt einen leeren Eintrag anlegen (entspricht der Spec, aber Code auf Vorrat). Option B: erst mit `TASK-128` zusammen mit den Endpunkten. Empfehlung: B.
- Der Owner antwortete „ja“ auf die Frage, ob mit den Tests begonnen wird; die API-Frage wurde dabei nicht ausdrücklich beantwortet. Umgesetzt ist daher Option B (Empfehlung), die Frage bleibt unter `Open`.

### Decided

- Umgesetzt: `plugin.json`, Texte de/en/fr (`tab.genetics`, `entry.filter`, `filter.placeholder`), `pages/FilterPage.tsx` (Titel im Kopfbereich, Platzhalter), `index.ts` mit Tab `genetics` und Eintrag `filter`, `molecularDataTestIds.filterPage`, Eintrag in `public/plugins.json` und `configs/plugins.example.json` (dort abgeschaltet), Katalog `interfaces/plugins/molecular-data.md` nicht mehr „planned“.
- Geprüft: `tsc -b`, `eslint`, gesamte Vitest-Suite grün (2558 bestanden, 16 übersprungen).
- Techdocs (`configuration.md`, `architecture.md`) bleiben bei `TASK-130`.

### Open

- `api`-Eintrag (siehe oben).
