# NEW-settings-files — Plugin-Einstellungen aus eigenen Dateien

Entscheidungen und Begründung: Notizen dieses Items. Auslöser: Der Owner will
die Spalten der Variantenansicht (`variantPaper`, `TASK-154`) nicht in
`plugins.json` halten; `plugins.json` soll nur klären, welche Plugins und
Features an sind.

## Was und warum

Plugin-Einstellungen können groß werden (die Slots der Paper) und gehören
nicht in die Datei, die über Plugins und Features entscheidet. Der Core lädt
sie deshalb aus eigenen Dateien. Plugins bleiben unberührt: Sie lesen weiter
`usePluginSettings()`, ob die Werte aus `plugins.json` oder einer Datei kommen,
ist ihnen unbekannt. Es bleibt bei Regel plugins 3.2: Einstellungen werden
gegen das `settingsSchema` des Plugins geprüft, und nur der Core liest
Konfiguration.

## Umfang

Drin:

- Neues Feld `settingsFiles` je Plugin in `plugins.json`.
- Laden der Dateien im Core, Einsetzen als `settings`, Prüfung wie bisher.
- Fehlercodes und Verhalten bei Fehlern.
- `molecular-data`: `variantPaper` aus einer Datei (Beispiel-Config,
  `public/plugins.json`, Datei `public/…`).
- Architektur, Interface-Docs, Techdocs.

Nicht drin: Einstellungen, die der Core selbst nutzt (`config.json`), das Laden
von Dateien zur Laufzeit nach dem Start, ein Backend-Endpunkt als Quelle (die
Quelle bleibt austauschbar, `ConfigSource`).

## Form

```json
{
  "plugins": {
    "molecular-data": {
      "enabled": true,
      "features": { "filter": true, "variants": true },
      "settingsFiles": { "variantPaper": "molecular-data/variantPaper.json" }
    }
  }
}
```

- `settingsFiles`: Objekt, Schlüssel = Name einer Einstellung des Plugins
  (ein Schlüssel von `settings`), Wert = Pfad der Datei relativ zum Ort von
  `plugins.json` (kein führender `/`, kein `..`, nur `a-zA-Z0-9._/-`).
- Die Datei enthält genau den Wert dieser Einstellung (bei `variantPaper`:
  `{ "slots": [ … ] }`), keine Hülle.
- Mehrere Einstellungen, mehrere Dateien: je Einstellung ein Eintrag im
  Objekt. Eine Einstellung kommt entweder aus `settings` oder aus
  `settingsFiles`, nie aus beiden (Fehler, kein stilles Überschreiben).
- Inline-`settings` und `settingsFiles` dürfen im selben Plugin für
  verschiedene Einstellungen nebeneinander stehen.
- Das JSON-Schema von `plugins.json` (`pluginSelection.schema.json`) kennt
  `settingsFiles` (Objekt von Texten mit obigem Muster).

## Laden (Core)

- `loadPluginSelection` lädt nach `plugins.json` die Dateien aller aktiven und
  inaktiven Plugin-Einträge, die `settingsFiles` haben (auch bei
  `enabled: false`, wie `settings`), setzt jeden Inhalt unter
  `settings.<Name>` ein und entfernt `settingsFiles` aus dem Ergebnis. Danach
  sieht die Registry dieselbe Form wie bisher; `resolveSettings` ändert sich
  nicht. Für die Fehler unten trägt der Core am Plugin-Eintrag `settingsProblem`
  (Code und Meldung) und `settingsFrom` (Einstellung → Datei, für die Meldung
  von `settings-invalid`) ein; `createPluginRegistry` setzt daraus den Status
  `failed`. Beide Felder setzt nur der Core, in `plugins.json` sind sie
  unbekannte Felder (`config-invalid`).
- Die Quelle der Dateien ist austauschbar wie die von `plugins.json`: eine
  Fabrik `(pfad) => ConfigSource`; Vorgabe `FileConfigSource` mit der Adresse
  `<Ort von plugins.json>/<pfad>` (`cache: "no-store"`).
- Die Dateien werden parallel geladen; jede nur einmal je Pfad.

## Fehler

Alle Fehler betreffen nur das Plugin des Eintrags (es wird `failed`, die davon
abhängigen `blocked`; die App läuft weiter), nicht den Start:

| Code | Wann |
|---|---|
| `settings-file-unreachable` | Datei nicht ladbar (404, Netz) |
| `settings-file-not-json` | Inhalt ist kein JSON |
| `settings-file-conflict` | dieselbe Einstellung steht in `settings` und `settingsFiles` |
| `settings-invalid` (bestehend) | der geladene Wert verletzt das `settingsSchema`; die Meldung nennt die Datei |

Die Codes erscheinen in der Liste der Statuscodes (`failed`) wie
`settings-invalid`. Ein Schema-Verstoß von `plugins.json` selbst (z. B. ein
ungültiger Pfad in `settingsFiles`) stoppt den Start wie bisher mit
`config-invalid`.

## Änderungen an Regeln und Docs (Freigabe des Owners nötig)

- `docs/development/architecture/plugins.md`, Regel 3.2: ergänzen, dass
  `plugins.<id>.settings` auch aus Dateien kommen kann, die `plugins.<id>.settingsFiles`
  nennt; nur der Core lädt sie und setzt sie ein, das Plugin sieht keinen
  Unterschied.
- `docs/development/architecture/core.md`, Zeile „Configuration and plugin
  settings“: Dateien für Einstellungen lädt der Core; Plugins lesen sie nicht
  selbst.
- Interface-Docs `core/config.md` (neues Feld, Fehlercodes, Fabrik der Quelle)
  und `core/plugins.md` (Fehlercodes `failed`).
- Techdocs `configuration.md` (Feld `settingsFiles`, Beispiel, `molecular-data`:
  `variantPaper` aus Datei), `interfaces.md` (Statuscodes).

## Betroffene Dateien

`src/core/config/loadPluginSelection.ts`, `pluginSelection.schema.json`,
`types.ts`, `FileConfigSource.ts` (Adresse relativ zum Ort von `plugins.json`),
`src/app/startApp.ts` (Fabrik der Quelle), Fehlercodes in `src/core/plugins`;
`public/plugins.json`, `configs/plugins.example.json` und die neue Datei
`public/molecular-data/variantPaper.json` (Inhalt wie die Standardkonfiguration
von `molecular-data`); neue Datei `src/core/config/resolveSettingsFiles.ts`;
`createPluginRegistry.ts` (Status aus `settingsProblem`).

## Tests

- Unit (`loadPluginSelection` mit gefakter Quelle): Datei wird geladen und unter
  `settings.<Name>` eingesetzt, `settingsFiles` fehlt im Ergebnis; mehrere
  Einstellungen und Dateien; dieselbe Datei zweimal wird einmal geladen;
  gemischt mit Inline-`settings`; Pfadmuster im Schema (gültig/ungültig).
- Fehler: Datei fehlt, kein JSON, Konflikt, Schema-Verstoß (Plugin `failed`
  mit dem Code, App und andere Plugins laufen).
- Integration: `molecular-data` zeigt Paper mit dem Layout aus einer Datei;
  ohne Eintrag gilt die Standardkonfiguration.

## Akzeptanz

Siehe Abschlusskriterien des Tasks.
