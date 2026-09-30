# TASK-006 — ESLint-Regel: Plugin-Imports über requires erlauben

## 2026-09-29 — Entscheidungen aus der Konzeptphase (TASK-003)

### Decided

- `requires` steht im Manifest `plugin.json` des Plugins (Architekturregel 3.1); die Regel liest es von dort.
- Die Plugin-ID ist der Ordnername (Regel 3.3).
- Der Hinweis bei Regel 1 lautet vorläufig „…until the ESLint rule reads `requires` from the manifest (`STORY-003`)“ und wird mit diesem Task nach Freigabe ersetzt.
