# TASK-022 — Theme (UKF-Farben) aus dem alten Stand übernehmen

## 2026-10-05 — Umsetzung

### Discussed

- Die UKF-Farben aus src_old/Redux/Styling/Theme.ts wurden unverändert in src/core/theme/theme.ts übernommen (ukfColors, Farbschemata hell und dunkel mit Primär, Sekundär, Fehler, Erfolg). Im Core und in den Plugins stehen keine festen Farbwerte (per Suche geprüft).
- Geprüft: Test für Palette und beide Schemata, npm test (695 Tests), Lint, Build; im Dev-Server im Browser hell (blaue AppBar, roter gewählter Sidebar-Eintrag) und dunkel (roter gewählter Eintrag).
- Nicht Teil dieses Tasks: der Ag-Grid-Anteil des alten Themes (getAgGridTheme), er gehört zu den Plugins mit Tabellen.
