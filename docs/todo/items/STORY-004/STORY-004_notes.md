# STORY-004 — Navigation und Slots

## 2026-09-29 — Fehlergrenze für Plugin-Seiten

### Decided

- Schlägt der Lazy Import eines schweren Plugin-Teils (z. B. einer Seite) fehl, fängt eine Fehlergrenze je Plugin-Seite das ab und meldet es über das Logging (STORY-007); die Plugin-Registry (STORY-003) ist davon nicht betroffen.

## 2026-10-01 — Zerlegung

### Decided

- Zerlegung in TASK-015 (Konzept und Specs), TASK-016 (Hauptrouten und Navigationsleiste), TASK-017 (Slots und Sidebar-Unterrouten). TASK-016 hängt von TASK-015 ab, TASK-017 von TASK-016.
- Bestand, Vorlagen im alten Code, Altlasten und offene Fragen werden in TASK-015 besprochen und stehen in dessen Notizen.
