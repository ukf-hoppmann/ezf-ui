# STORY-003 — Plugin-Registry und Aktivierung per Config

## 2026-09-29 — Planung und Zerlegung

### Discussed

- Die Plugin-Registry war nur durch die Architekturregeln 1, 3 und 6 und die Staffelung aus TASK-002 festgelegt; Form und Ablauf waren offen.
- Der Projektverantwortliche möchte erst das Vorgehen besprechen und die Story feiner in Tasks zerlegen, statt gleich umzusetzen.
- Logging muss von Anfang an mitgedacht werden; es betrifft Core und alle Plugins, nicht nur die Registry.

### Decided

- Zerlegung in TASK-003 (Konzept klären und Specs schreiben), TASK-004 (App-Config laden und prüfen), TASK-005 (Plugins erkennen, aktivieren und laden), TASK-006 (ESLint-Regel für `requires`).
- Logging wird eine eigene Story (STORY-007); STORY-003 sowie TASK-004 bis TASK-006 hängen davon ab.
- Besprechungen und Entscheidungen stehen in den Notizen des Tasks, der sie umsetzt; hier steht nur, was die Story als Ganzes betrifft. Die Einträge dieses Tages wurden entsprechend auf TASK-003 bis TASK-006, STORY-004, STORY-005 und STORY-007 verteilt.
