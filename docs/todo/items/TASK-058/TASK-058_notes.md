# TASK-058 — Auflösung der aktiven Features mit Fehlerfällen

## State

Umgesetzt und verifiziert (Branch worktree-task-058-resolve-features, wird nach modularRefactor gemergt). Wartet auf Bestätigung durch den Owner. Weiter mit TASK-059 (Beiträge filtern) und TASK-061 (Melden).

State confirmed after entry 2026-10-22 — Umsetzung (81a5ba2a87a1)

## 2026-10-22 — Prüfung vor der Umsetzung

### Discussed

- Prüfung des Ist-Stands vor der Umsetzung (2026-10-22): Code durchgesehen, Spec angelegt. resolvePlugins liefert Kandidaten; resolveFeatures wird neu und von createPluginRegistry aufgerufen; Registry bekommt features(id) und featureFindings().

### Open

- Befunde für abgeschaltete Plugins? Vorschlag: nein, nur für am Ende aktive Plugins.

## 2026-10-22 — Befunde für abgeschaltete oder blockierte Plugins

### Discussed

- Beispiel: process-manager mit enabled false, aber alter features-Map mit Tippfehler; oder blockiertes Plugin ohne eingetragene Features.
- A: nur Befunde für am Ende aktive Plugins. B: für alle Plugins mit Config-Eintrag (laut). C: Zwischenlösung ohne klaren Grund.

### Decided

- A (Owner, Empfehlung übernommen): Features existieren nur, wenn ihr Plugin aktiv ist; deshalb entstehen auch Befunde nur dann. Ein Tippfehler bei einem abgeschalteten Plugin fällt erst auf, wenn es eingeschaltet wird.

## 2026-10-22 — Umsetzung

### Discussed

- resolveFeatures als einzige Stelle für das Config-Format; PluginCandidate.features aus dem Manifest; ActivePlugin.features, PluginRegistry.features(id) und featureFindings(). Befunde nur für am Ende aktive Plugins. Tests zuerst; Techdocs interfaces.md und architecture.md ergänzt.

### Decided

- Alle Kriterien erfüllt; 1518 Tests, tsc und ESLint grün. Kein Log und kein Banner (TASK-061), keine Filterung der Beiträge (TASK-059).
