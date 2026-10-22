# TASK-069 — Eindeutige Feldwerte

## State

Umgesetzt und gemergt (modularRefactor, 76a210bf): Die vergebenen Werte eindeutiger Felder werden beim ersten Betreten geladen (auch bei einem noch nie gespeicherten Formular), ein vergebener Wert macht das Feld ungültig und verhindert das Speichern, nach dem Speichern werden die Werte verworfen. Tests, `tsc`, ESLint grün. Offen: Prüfung gegen das echte Backend (Parameter-Schreibweise, Aufruf ohne `formValueId`, eigener Wert in der Liste).

State confirmed after entry 2026-10-22 — Umsetzung: eindeutige Feldwerte (9512512af24a)

## 2026-10-22 — Umsetzung: eindeutige Feldwerte

### Discussed

- Soll ein noch nie gespeichertes Formular die vergebenen Werte laden? Der Altcode lud nur mit `form_value_id`, ein neues Formular wurde also nie geprüft.

### Decided

- Ja, auch ohne `form_value_id` wird geladen, dann ohne den Parameter `formValueId` (Entscheidung des Owners, empfohlen).
- Geladen wird beim ersten Betreten des Felds, je Feld einmal; ein Ladefehler lässt das Feld ungeprüft und wird beim nächsten Betreten wiederholt.
- Nach dem Speichern werden die Werte verworfen; eine Antwort, die erst danach eintrifft, wird ignoriert.
- Parameter in camelCase wie im Altcode (`fieldId`, `formId`, `optionNames`, `formValueId`).

### Open

- Gegen das echte Backend ungeprüft: Schreibweise der Parameter (Swagger: klein), Aufruf ohne `formValueId`, ob das Backend den eigenen Wert des Formulars aus der Liste lässt. Falls nicht, im Frontend den gespeicherten Wert des Formulars ausnehmen; falls der Aufruf ohne `formValueId` abgelehnt wird, als Wunsch nach EPIC-005.
