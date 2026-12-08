# TASK-121 — Feld-Optionen mit Wert: zentraler Mechanismus, umgesetzt an den Datumsgrenzen

## State

- Goal/Status: Offen, wartet auf das Backend (`field_option_attributes` je Feld); Ziel und Kriterien aus `TASK-140` übernommen (2026-12-08)
- Next step: Sobald das Backend Werte von Feld-Optionen speichert: Umsetzung planen (zentrale Funktionen, dann Datumsgrenzen, dann Architekturregel) (2026-12-08)
- Open:
  - Keine eigenen; Backend klärt der Owner direkt (2026-12-08)
- Decided:
  - Höchstdatum wird nicht entfernt, sondern kommt als Feld-Option mit Wert aus dem Backend (Entscheidung in `STORY-016`, 2026-12-08)
  - `TASK-121` ist die Umsetzungs-Task unter `STORY-016`; `TASK-140` (Duplikat) liegt im Papierkorb (2026-12-08)
  - Keine Spec unter `EPIC-005`; der Owner klärt das Backend direkt (2026-12-08)
- References: Notizen und Spec von `STORY-016` (Einträge vom 2026-12-08), `TASK-140`, `src/plugins/process-builder/properties/MaxDateSetting.tsx`

State confirmed after entry 2026-12-08 — Überführt aus der Entscheidungs-Task (df9392f5fa24)

## 2026-12-08 — Überführt aus der Entscheidungs-Task

### Discussed

- Bisher (seit 2026-11-11, unter `EPIC-003`, nicht Pflicht): „Builder: Einstellung ‚Höchstdatum‘ entfernen oder ins Backend verlagern“. Kriterien: Entscheidung dokumentieren; bei „entfernen“ Einstellung, Texte, Test-IDs entfernen; bei „Backend“ Spec unter `EPIC-005`, Builder erst nach Lieferung umstellen.
- Die Entscheidung fiel in `STORY-016`: Backend, als Feld-Option mit Wert über `field_option_attributes` (dort noch nicht vorhanden). Die Umsetzung war als `TASK-140` angelegt; beide Einträge deckten dieselbe Arbeit.
- Optionen: a überführen (diese Task übernimmt Inhalt von `TASK-140`, `TASK-140` in den Papierkorb), b abschließen mit Verweis auf `TASK-140`, c verwerfen. Empfehlung a: ein Eintrag mit der älteren Nummer.

### Decided

- a (Owner): Parent `STORY-016`, Pflicht für die Story; Titel, Ziel und Kriterien aus `TASK-140`; Mindmap von „Prozesse bauen“ nach „Eingabemuster (Regex)“. Kriterium „Spec unter `EPIC-005`“ entfällt, weil der Owner das Backend direkt klärt.
