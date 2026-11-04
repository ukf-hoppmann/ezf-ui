# TASK-107 — Gemeinsames Aussehen der Bäume in `src/shared`

## State

- Goal/Status: Umgesetzt und gemergt (5658dcd3), wartet auf Bestätigung; 2026-11-04
- Next step: Owner prüft Hell und Dunkel im Browser und bestätigt; 2026-11-04
- Open: Sichtprüfung beider Bäume in Hell und Dunkel nicht gemacht; 2026-11-04
- Decided: Merge trotz vorher roter Drag-Tests; Wartezeit der Drag-Hilfe auf 100 ms (6ef40b63); 2026-11-04
- References: Notizen TASK-099 (Baum wiederverwenden?), TASK-107_spec.md

State confirmed after entry 2026-11-04 — Umsetzung und vier rote Drag-Tests (968cabff76b5)

## 2026-11-04 — Umsetzung und vier rote Drag-Tests

### Discussed

- Baustein in src/shared/tree (treeStyle, TreeRow, TreeRowText), beide Bäume umgestellt, Merge 5658dcd3.
- Vier Mausziehen-Tests (processBuilderMove, processBuilderPalette) waren rot, auch schon vor TASK-104 und TASK-107: die Wartezeit settle() in tests/helpers/dndActions.ts (30 ms) ist auf diesem Rechner zu kurz; mit 60 und 150 ms alle 14 Tests grün.

### Decided

- Owner: Merge trotz der vier roten Tests (vorher rot), Wartezeit auf 100 ms erhöht (6ef40b63).

### Open

- Sichtprüfung beider Bäume in Hell und Dunkel nicht gemacht (Abnahme der Spec).
