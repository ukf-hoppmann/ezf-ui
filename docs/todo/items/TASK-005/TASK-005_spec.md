# TASK-005 — Plugins erkennen, aktivieren und laden

## Zweck

Die App erkennt alle Plugins beim Build, der Core entscheidet aus Config (TASK-004) und Manifesten, welche aktiv sind, lädt nur deren Code, bindet ihre Texte ein und stellt den Status jedes Plugins bereit. Grundlage: Architekturregeln 1, 3 und 6.

## Aufbau eines Plugins

```
src/plugins/<id>/
  plugin.json   Manifest: nur Daten
  index.ts      Plugin-Definition (öffentliche API des Plugins)
```

**Manifest** `plugin.json`:

```json
{ "requires": ["patient-table"] }
```

- `requires` ist Pflicht (Liste, darf leer sein), Einträge eindeutig und kebab-case.
- Keine weiteren Felder; keine `id` (die ID ist der Ordnername).
- Schema: `src/core/plugins/pluginManifest.schema.json`, geprüft mit `ajv`.

**Definition** `index.ts`: exportiert genau eine Definition als benannten Export `plugin`, erstellt mit `definePlugin(...)` aus dem Core. `definePlugin` gibt die Definition unverändert zurück und dient der Typprüfung; weitere Exporte von `index.ts` sind die öffentliche API des Plugins für Plugins, die es in `requires` haben.

- Felder jetzt: `i18n` (Pflicht): Texte für jede unterstützte Sprache, `{ de: {...}, en: {...}, fr: {...} }`. Fehlt das Feld oder eine Sprache, ist die Definition ungültig (`definition-invalid`).
- Weitere Felder (Routen, Slots, Store-Slices) kommen mit STORY-004 und STORY-005.
- Die Texte werden statisch importiert (alle Sprachen mit der Definition). Eine Lazy-Form je Sprache kann der Core später zusätzlich annehmen, ohne bestehende Plugins zu ändern.
- Die Definition ist leicht: statisch importiert werden nur kleine Teile (Texte, Konstanten); Seiten und große Komponenten nur per `() => import(...)`.
- Der Import hat keine Seiteneffekte (Regel 3.2).

## Erkennung (in `src/app`)

- Unter `src/plugins/` liegen nur Plugins. Jeder Ordner gilt als Plugin; ein unvollständiger oder fehlerhafter Ordner ist ein kaputtes Plugin (`failed`) und wird gemeldet, mindestens ans Backend. Kein Ordner wird übersprungen.

- `import.meta.glob("../plugins/*/plugin.json", { eager: true, import: "default" })`: alle Manifeste, im Haupt-Bundle.
- `import.meta.glob("../plugins/*/index.ts")`: je Plugin ein Lader, lädt erst beim Aufruf.
- Daraus baut `src/app` den Katalog und übergibt ihn dem Core: `PluginCatalogue = Record<id, { manifest: unknown; load?: () => Promise<unknown> }>`. Die ID wird aus dem Ordnernamen gebildet.
- Nur `src/app` kennt die Plugins (Regel 1.3); der Core arbeitet mit dem übergebenen Katalog.

## Auflösung

Reine Funktion im Core, ohne Laden. Reihenfolge:

1. Config-IDs, die nicht im Katalog stehen → `ConfigError` mit Code `config-unknown-plugin` (TASK-004); die App startet nicht.
2. Je Plugin: ID nicht kebab-case → `failed` / `id-invalid`; Manifest fehlt oder verletzt das Schema → `failed` / `manifest-invalid`; kein `index.ts` → `failed` / `definition-missing`.
3. `requires` nennt ein Plugin, das es nicht gibt → `failed` / `requires-unknown`.
4. Zyklus in `requires` → alle Plugins im Zyklus `failed` / `requires-cycle`.
5. In der Config nicht eingeschaltet → `disabled`.
6. Ein benötigtes Plugin (direkt oder indirekt) ist `failed` → `blocked` / `requires-failed`.
7. Sonst ein benötigtes Plugin `disabled` oder deshalb `blocked` → `blocked` / `requires-disabled`.
8. Übrige sind Kandidaten zum Laden.

Treffen 6 und 7 zusammen, gilt 6 (der Fehler wird gemeldet).

## Laden

- Nur Kandidaten werden geladen; Lader anderer Plugins werden nie aufgerufen (Regel 3.5).
- Laden darf parallel erfolgen; registriert wird in topologischer Reihenfolge der `requires`.
- Import schlägt fehl → `failed` / `import-failed`. Export `plugin` fehlt oder ist ungültig → `failed` / `definition-invalid`.
- Danach wird Schritt 6 für die Abhängigen erneut angewandt: sie werden `blocked` / `requires-failed` und nicht registriert.
- Registrieren heißt jetzt: `i18n`-Texte per `addResourceBundle` im Namespace `<id>` einhängen. Das Plugin nutzt `useTranslation("<id>")`.
- Plugins, die nicht vom Ausfall betroffen sind, bleiben aktiv; die App startet immer (Regel 3.4).

## Status

```ts
type PluginStatus = {
  id: string;
  status: "active" | "disabled" | "blocked" | "failed";
  code?: string;       // siehe oben
  message?: string;    // für Log und Diagnose, englisch
  cause?: string[];    // bei blocked: Kette bis zur Ursache, z. B. ["b", "c"]
  error?: unknown;     // bei failed: Originalfehler, falls vorhanden
  logEntry?: LogEntry; // bei failed und requires-failed: Log-Eintrag der Meldung (Fehler-ID, Sitzungs-ID für den Hinweis)
};
```

## Registry

- `createPluginRegistry({ config, catalogue, i18n, logger }): Promise<PluginRegistry>` im Core; wird genau einmal je Start aufgerufen, in `src/app` über `startPlugins()`; diese meldet einen `ConfigError` wie `loadAppConfig` und gibt dann `undefined` zurück.
- `PluginRegistry`: `active()` (aktive Definitionen in topologischer Reihenfolge; Nutzer: Core für Routen, Slots, Texte) und `statuses()` (Status aller Plugins; Nutzer: Fehlerdialog, Log, Tests). Nach dem Erzeugen unveränderlich.
- Weitere Abfragen wie `status(id)` oder `isActive(id)` kommen erst mit einem echten Nutzer. Plugins sollen nicht nach anderen Plugins außerhalb ihrer `requires` fragen; dafür gibt es Slots (STORY-004).
- `PluginRegistryProvider` (React-Context) und `usePluginRegistry()`; der Hook wirft außerhalb des Providers.
- Keine Deaktivierung zur Laufzeit; Userwechsel lädt die Seite neu.

## Meldungen

| Status / Code | Log (STORY-007) | Nutzerhinweis | Backend |
|---|---|---|---|
| `failed` (alle Codes) | `error` | ja | ja (über Logging) |
| `blocked` / `requires-failed` | `warn` | ja, im Hinweis des ausgefallenen Plugins als „betroffen“ | ja (über Logging) |
| `blocked` / `requires-disabled` | `debug` | nein | nein |
| `disabled`, `active` | `debug` | nein | nein |

- Nutzerhinweis: Core-Komponente `PluginErrorNotice` im Root-Layout; zeigt die Fehler nach dem Start über die Dialoge aus TASK-007 (Fehleranzeige, STORY-007); ein Eintrag je ausgefallenem Plugin mit den betroffenen Plugins; Texte im Core-Namespace (de, en, fr). Keine eigene Test-ID: Der Hinweis ist der Standard-Dialog; Tests nutzen dessen Test-IDs (`core.modal`, `core.modal-message`, `core.modal-details`).
- Fehler beim späteren Lazy Import schwerer Teile gehören nicht zur Registry (STORY-004, STORY-007).

## Beispiel-Plugin

- `src/plugins/example/` mit `plugin.json` (`{"requires": []}`) und `index.ts` mit eigenen Texten in de, en, fr; keine Fachlogik.
- In der Vorlage `configs/config.example.json` eingetragen mit `enabled: false` (`public/config.json` ist in `.gitignore`).
- Es bleibt dauerhaft als minimale, getestete Vorlage für neue Plugins und wächst mit dem Plugin-Vertrag mit (z. B. eine Beispielseite mit STORY-004).
- Weitere Plugins für Tests (Abhängigkeiten, Ausfälle) sind Test-Fixtures in `tests/`, nicht in `src/plugins`.

## Öffentliche API des Core (neu)

`definePlugin`, `PluginDefinition`, `PluginCatalogue`, `PluginStatus`, `createPluginRegistry`, `PluginRegistry`, `PluginRegistryProvider`, `usePluginRegistry`, `PluginErrorNotice`.

## Nicht Teil dieses Tasks

Routen und Slots (STORY-004), Store-Slices und Auth (STORY-005), Plugin-Settings, Logging selbst (STORY-007), ESLint (TASK-006).

## Tests und Doku

- Unit: Auflösung für jeden Code und die Kette in `cause`, topologische Reihenfolge, Vorrang von `requires-failed`; Registry mit Fake-Ladern prüft, dass Lader inaktiver Plugins nie aufgerufen werden; i18n-Namespace; Meldungen je Status an einen Test-Logger.
- Integration: App mit Beispiel-Plugin an und aus; aktives Plugin liefert Text aus seinem Namespace; Hinweis bei ausgefallenem Plugin.
- Doku: `docs/techdocs/architecture.md` (Ablauf), `docs/techdocs/interfaces.md` (Manifest und Definition), `docs/techdocs/configuration.md`.
