# TASK-006 — ESLint-Regel: Plugin-Imports über requires erlauben

## 2026-09-29 — Entscheidungen aus der Konzeptphase (TASK-003)

### Decided

- `requires` steht im Manifest `plugin.json` des Plugins (Architekturregel 3.1); die Regel liest es von dort.
- Die Plugin-ID ist der Ordnername (Regel 3.3).
- Der Hinweis bei Regel 1 lautet vorläufig „…until the ESLint rule reads `requires` from the manifest (`STORY-003`)“ und wird mit diesem Task nach Freigabe ersetzt.

## 2026-09-30 — Durchsicht der Spec

### Decided

- Fehlt einem Plugin das Manifest oder ist es kaputt, meldet die Regel jeden Import in andere Plugins (`manifestUnreadable`) und bricht nicht ab.
- Der Satz bei Regel 1 wird nach Umsetzung ersetzt durch: „Imports between plugins are allowed only into the public API of plugins listed in the importer's `plugin.json` `requires`.“ Vom Projektverantwortlichen vorab freigegeben.
- Spec vom Projektverantwortlichen freigegeben.

## 2026-10-01 — Umsetzung

### Discussed

- Ein Zwischenspeicher für das Manifest wäre selten nützlich (gelesen wird nur bei Imports zwischen Plugins) und würde im Editor Änderungen an plugin.json bis zum Neustart verdecken.

### Decided

- Kein Zwischenspeicher über Dateien hinweg; das Manifest wird je geprüfter Datei höchstens einmal gelesen (vom Projektverantwortlichen bestätigt, Spec angepasst).
- Der Satz bei Regel 1 in architecture.md ist mit dem freigegebenen Wortlaut ersetzt.
- Neue Tests liegen in architectureBoundaries.requires.test.ts mit echten temporären Ordnern; der alte Fall Plugin importiert Plugin zog dorthin um.
