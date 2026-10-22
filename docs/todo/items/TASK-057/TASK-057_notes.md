# TASK-057 — Features im Manifest- und Config-Schema

## State

Umgesetzt und verifiziert (Branch worktree-task-057-features-schema, wird nach modularRefactor gemergt). Wartet auf Bestätigung durch den Owner. Weiter mit TASK-058.

State confirmed after entry 2026-10-22 — Umsetzung (6b02d35207f5)

## 2026-10-22 — Prüfung vor der Umsetzung

### Discussed

- Prüfung des Ist-Stands vor der Umsetzung (2026-10-22): Code durchgesehen, Spec angelegt. Schemas und Typen kennen nur requires bzw. enabled; Änderung klein.

## 2026-10-22 — Umsetzung

### Discussed

- Manifest-Schema um optionale Liste features erweitert, Config-Schema um Map features (freie Schlüssel, nur leerer Schlüssel ungültig, auch bei enabled false). Typen und Techdocs nachgezogen; Tests zuerst geschrieben.

### Decided

- Alle Kriterien erfüllt; 1498 Tests, tsc und ESLint grün.
