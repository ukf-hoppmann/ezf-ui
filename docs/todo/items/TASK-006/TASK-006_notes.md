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
