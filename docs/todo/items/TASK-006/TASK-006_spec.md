# TASK-006 — ESLint-Regel: Plugin-Imports über requires erlauben

## Zweck

Die Regel `architecture/boundaries` (`configs/eslint/architectureBoundaries.ts`) erlaubt einen Import von Plugin A in Plugin B genau dann, wenn B im Manifest von A unter `requires` steht (Architekturregel 1.2). Alle anderen Plugin-zu-Plugin-Imports meldet sie weiter.

## Verhalten

- Die Plugin-ID ist der Ordnername unter `src/plugins/` (Regel 3.3).
- `requires` liest die Regel aus `src/plugins/<id>/plugin.json` des importierenden Plugins (Format siehe TASK-005: `{ "requires": ["<id>", ...] }`). Es wird erst gelesen, wenn eine Datei in ein anderes Plugin importiert, und dann einmal je geprüfter Datei; einen Zwischenspeicher über Dateien hinweg gibt es nicht (Änderungen am Manifest gelten sofort, auch im Editor).
- Import von A nach B, B in `requires` von A:
  - auf die öffentliche API von B (`src/plugins/b`, `…/index`, `…/index.ts`): erlaubt;
  - tiefer in B: gemeldet wie bisher (`deepImport`, Regel 2.1).
- Import von A nach B, B nicht in `requires`: gemeldet (`pluginToPlugin`), Meldung nennt B und verweist auf `requires` in `plugin.json`.
- Fehlt das Manifest von A oder ist es kein gültiges JSON mit einer Liste `requires`: jeder Import in ein anderes Plugin wird gemeldet, mit eigener Meldung (`manifestUnreadable`), die den Pfad nennt. Die Regel stürzt nicht ab.
- Gilt für statische Imports, Re-Exporte und dynamische Imports mit Literal, wie die übrigen Prüfungen.
- Die übrigen Prüfungen (Schichten, `src_old`, Testcode) bleiben unverändert.

## Nicht Teil dieses Tasks

Prüfung von Zyklen und unbekannten IDs in `requires` (zur Laufzeit in TASK-005); Prüfung von `import.meta.glob` in `src/app`.

## Tests und Doku

- Tests in `tests/implementation/unit/configs/eslint/architectureBoundaries.requires.test.ts` mit temporären Plugin-Ordnern und Manifesten (der frühere Fall „Plugin importiert Plugin“ aus `architectureBoundaries.test.ts` ist dorthin umgezogen, weil er ein Manifest braucht): erlaubter Import, Import außerhalb von `requires`, Deep-Import in ein erlaubtes Plugin, fehlendes und kaputtes Manifest, dynamischer Import.
- Kopfkommentar der Regel aktualisieren.
- `docs/development/architecture.md`: der Satz bei Regel 1 („Imports between plugins are always reported until …“) wird nach Freigabe durch den Projektverantwortlichen ersetzt durch: „Imports between plugins are allowed only into the public API of plugins listed in the importer's `plugin.json` `requires`.“
