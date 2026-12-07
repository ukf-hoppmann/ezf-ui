# TASK-133 — Core: Slots für Aktionen

## State

- Goal/Status: Umgesetzt (§1–§5), Tests, Lint und Build grün; wartet auf Bestätigung.
- Next step: Owner bestätigt; danach TASK-134.
- Open:
  - Keine.
- Decided:
  - `withContext` bekommt `view` als fünften Parameter (vierter war schon `changes`); Kollision mit Kontextparameter wirft `view parameter '<n>' is a context parameter of an active plugin` (2026-12-07)
  - Gemeinsame Formhelfer (`kebabCase`, `isObject`, `isComponent`) in `src/core/plugins/formChecks.ts`, von `checkContributions` und `checkActions` genutzt (2026-12-07)
  - `checkActions({ actionSlots, actions, contributions }, features)`; das Feature-Deklarationsprüfen steckt in `checkActions` selbst (2026-12-07)
  - Slot von `core` (`core.main`) als Aktions-Slot wird wie ein nicht angebotener abgelehnt (Besitzer `core` nicht in `requires`) (2026-12-07)
  - `fakeRegistry` liefert `actions` aus den `actions` der Definitionen (ohne Feature-Filter) (2026-12-07)
- References: STORY-033 (Spec Teil 1); TASK-134

State confirmed after entry 2026-12-07 — Umsetzung (960536e81422)

## 2026-12-07 — Umsetzung

### Abweichungen vom Plan

- Der Auftrag nennt `withContext` „als optionaler vierter Parameter“; die Funktion hatte schon `changes` als vierten, `view` ist daher der fünfte (`withContext(path, search, names, changes, view)`). Die Signatur der bestehenden Parameter bleibt.
- `ActivePlugin.definition.actions` enthält weiter alle Aktionen (nicht nach Feature gefiltert); maßgeblich ist `registry.actions(slot)`.
