# STORY-004 — Navigation und Slots

## 2026-09-29 — Fehlergrenze für Plugin-Seiten

### Decided

- Schlägt der Lazy Import eines schweren Plugin-Teils (z. B. einer Seite) fehl, fängt eine Fehlergrenze je Plugin-Seite das ab und meldet es über das Logging (STORY-007); die Plugin-Registry (STORY-003) ist davon nicht betroffen.
