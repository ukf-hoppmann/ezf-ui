# TASK-057 — Features im Manifest- und Config-Schema

Konzept und Entscheidungen: Spec von TASK-056 und Architekturregeln 3.6 und 6.3.

## Stand heute

- `src/core/plugins/pluginManifest.schema.json`: nur `requires` erlaubt (`additionalProperties: false`). Der Typ `PluginManifest` steht in `src/core/plugins/types.ts`. `validatePluginManifest.ts` prüft mit Ajv.
- `src/core/config/pluginSelection.schema.json`: `definitions.plugin` erlaubt nur `enabled`. Der Typ `PluginConfig` steht in `src/core/config/types.ts`. `validatePluginSelection.ts` prüft; Fehler stoppen den Start (`config-invalid`).
- Die Vorlage `configs/plugins.example.json` wird von `tests/implementation/unit/core/config/exampleConfig.test.ts` gegen das Schema geprüft.

## Soll

1. **Manifest:** `features` ist optional, eine Liste von Ids (kebab-case, `^[a-z0-9]+(-[a-z0-9]+)*$`), eindeutig. Typ `PluginManifest.features?: string[]`. Ohne Angabe deklariert das Plugin keine Features.
2. **Config:** `plugins.<id>.features` ist optional, ein Objekt mit Wahrheitswerten. Typ `PluginConfig.features?: Record<string, boolean>`. Ein Wert, der kein Wahrheitswert ist, ist wie `enabled` ein Schemafehler (Start stoppt).
3. **Schlüssel der Config-Map sind frei** (kein Muster): Ein Tippfehler im Namen darf die Config nicht ungültig machen; er wird in TASK-058 als unbekannter Eintrag behandelt und gemeldet (Regel 6.3). Leerer Schlüssel ist ungültig, falls das Schema ihn ohne Aufwand ausschließt, sonst gleichbehandelt als unbekannt.
4. `features` ist auch bei `enabled: false` erlaubt.
5. Das Schema wertet nichts aus: ob ein Name zum Plugin gehört, entscheidet TASK-058.

## Betroffene Dateien

`pluginManifest.schema.json`, `pluginSelection.schema.json`, `types.ts` (plugins und config), Techdocs `docs/techdocs/configuration.md` (Abschnitt `plugins.json`, Tabelle `plugins.<id>.features`) und `interfaces.md` (Manifest). Vorlage `configs/plugins.example.json`: kein Feature nötig, solange kein Plugin Features deklariert.

## Tests (Vitest, `tests/implementation/unit/core/`)

- `plugins/validatePluginManifest.test.ts`: gültige Liste, leere Liste, Duplikat, falsches Muster, falscher Typ.
- `config/validatePluginSelection.test.ts`: gültige Map, leere Map, Nicht-Wahrheitswert, freier Schlüsselname, `features` bei `enabled: false`.

## Offene Fragen

Keine. Abhängigkeit: keine; Voraussetzung für TASK-058.
