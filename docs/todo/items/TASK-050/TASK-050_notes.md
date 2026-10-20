# TASK-050 — Stammdaten anzeigen und bearbeiten

## 2026-10-20 — Offene Gestaltungsfrage vor Beginn

### Discussed

- Die Stammdaten-Maske in `src_old` nutzt Formular-Bausteine und `FieldTypes` des ProcessManagers (`EntryFields`, `IFormField`); `patient` darf den ProcessManager nicht nutzen.

### Decided

- Die Frage wird vor Beginn dieser Task mit dem Projektverantwortlichen geklärt, nicht erst im Umsetzungsplan (Vorgabe vom 2026-10-20).

### Open

- Bekommt die Maske eigene Felder in `patient`, oder entstehen allgemeine Formular-Bausteine in `src/shared`, die auch die Neuanlage (TASK-045) und später der ProcessManager nutzen?
