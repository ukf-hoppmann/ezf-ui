# TASK-121 — Feld-Optionen mit Wert: zentraler Mechanismus, umgesetzt an den Datumsgrenzen

## State

- Goal/Status: Offen; Datumsgrenzen je Feld sind im Backend nicht speicherbar; Zukunft der Task offen (Thema 13 in `STORY-016`) (2026-12-14)
- Next step: Owner entscheidet Thema 13 in `STORY-016` (a feste globale Optionen, b Datum streichen, c Task wird Mechanismus für Regex); danach Ziel und Kriterien anpassen (2026-12-14)
- Open:
  - Zukunft der Task (Thema 13 in `STORY-016`) (2026-12-14)
- Decided:
  - Wert je Feld über `field_option_attributes` geht nicht; Regex nutzt globale Optionen mit Attributen (Owner, Notizen `STORY-016`, 2026-12-14)
  - Höchstdatum wird nicht entfernt, sondern kommt als Feld-Option mit Wert aus dem Backend (Entscheidung in `STORY-016`, 2026-12-08)
  - `TASK-121` ist die Umsetzungs-Task unter `STORY-016`; `TASK-140` (Duplikat) liegt im Papierkorb (2026-12-08)
  - Keine Spec unter `EPIC-005`; der Owner klärt das Backend direkt (2026-12-08)
- References: Notizen und Spec von `STORY-016` (Einträge vom 2026-12-08), `TASK-140`, `src/plugins/process-builder/properties/MaxDateSetting.tsx`

State confirmed after entry 2026-12-14 — Wert je Feld verworfen (5206ce0fcbc0)


## 2026-12-08 — Überführt aus der Entscheidungs-Task

### Discussed

- Bisher (seit 2026-11-11, unter `EPIC-003`, nicht Pflicht): „Builder: Einstellung ‚Höchstdatum‘ entfernen oder ins Backend verlagern“. Kriterien: Entscheidung dokumentieren; bei „entfernen“ Einstellung, Texte, Test-IDs entfernen; bei „Backend“ Spec unter `EPIC-005`, Builder erst nach Lieferung umstellen.
- Die Entscheidung fiel in `STORY-016`: Backend, als Feld-Option mit Wert über `field_option_attributes` (dort noch nicht vorhanden). Die Umsetzung war als `TASK-140` angelegt; beide Einträge deckten dieselbe Arbeit.
- Optionen: a überführen (diese Task übernimmt Inhalt von `TASK-140`, `TASK-140` in den Papierkorb), b abschließen mit Verweis auf `TASK-140`, c verwerfen. Empfehlung a: ein Eintrag mit der älteren Nummer.

### Decided

- a (Owner): Parent `STORY-016`, Pflicht für die Story; Titel, Ziel und Kriterien aus `TASK-140`; Mindmap von „Prozesse bauen“ nach „Eingabemuster (Regex)“. Kriterium „Spec unter `EPIC-005`“ entfällt, weil der Owner das Backend direkt klärt.

## 2026-12-14 — Backend-Stand `Development`

### Discussed

- Prüfung von `EZF-Backend`: Auf `main` fehlt `field_option_attributes` (nur im Drop-Skript); im Branch `Development` (Commit `48fcaa4`, Changelog „Unreleased“) ist es umgesetzt, Plugin `ProcessTracker`.
- Vertrag: `field_options[].attributes = [{ id?, active?, attribute }]`; `attribute` Text bis 256 Zeichen, `active` Standard `true`, `id` UUID oder erzeugt. Fehlt/`null`: unverändert; `[]`: löschen; gefüllt: Menge ersetzen. Fehler 51270–51275 bei Vertragsverstoß.
- Endpunkte: Laden `GET getTreeByProcessId?pid=` (Builder), Speichern `POST persistProcessTemplate` (Body: Liste mit einer Vorlage); weitere: `persistRecursiveProcessForm`, `importDataset`, `exportDataset`.
- Lücke: Attribute gehören zur gemeinsamen Optionsdefinition, nicht zum Feld; `value: { active, inactive }` wird für andere Optionen als `child_formvalue_label` nicht gespeichert.

### Decided

- Nichts Neues entschieden; offene Frage „Wert je Feld“ geht an den Owner/das Backend. Datenmodell in `TASK-121_datenmodell.md`.

## 2026-12-14 — Wert je Feld verworfen

### Decided

- Owner nach Klärung mit dem Backend: Werte je Feld gehen nicht; die Regex wird über global gespeicherte Optionen mit Attributen umgesetzt. Folgen für diese Task (Datumsgrenzen) als Thema 13 in den Notizen von `STORY-016`.
