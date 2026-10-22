# TASK-058 — Auflösung der aktiven Features mit Fehlerfällen

## State

Spec steht (TASK-058_spec.md), keine offenen Fragen. Entschieden: Befunde (unbekannte und nicht eingetragene Features) entstehen nur für Plugins, die am Ende aktiv sind. Umsetzung nicht begonnen.

State confirmed after entry 2026-10-22 — Befunde für abgeschaltete oder blockierte Plugins (89c064d76efb)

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
