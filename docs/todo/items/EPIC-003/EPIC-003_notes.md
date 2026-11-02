# EPIC-003 — ProcessBuilder als Plugin

## State

- Goal/Status: Planung läuft in `TASK-081`; Themen werden der Reihe nach besprochen (2026-11-02).
- Next step: Besprechung in `TASK-081` fortsetzen; danach Stories und Tasks vorschlagen.
- Open:
- Decided:
  - Eigener Haupt-Tab des Builders statt Slot im ProcessManager; Ziel angepasst (2026-11-02)
- References: `TASK-081` (Besprechung und Einzelheiten)

State confirmed after entry 2026-11-02 — Ziel: eigener Tab statt Slot im ProcessManager (35f0b4fee80d)

## 2026-11-02 — Ziel: eigener Tab statt Slot im ProcessManager

### Discussed

- Das bisherige Ziel sah eine Unterroute an einem Slot des ProcessManagers vor. Der ProcessManager hat keinen eigenen Tab; ein Tab „Vorlagen“ nur für den Builder wäre ohne Builder leer. Einzelheiten in `TASK-081`, Thema 1.

### Decided

- Der Builder bringt einen eigenen Haupt-Tab mit Sidebar `process-builder.<name>`; die Formular-Engine nutzt er über die öffentliche API des ProcessManagers. Ziel des Epics angepasst; die Abschlusskriterien bleiben.

### Open

- Keine.
