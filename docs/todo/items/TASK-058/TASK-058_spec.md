# TASK-058 — Auflösung der aktiven Features

Konzept: Spec von TASK-056, Regel 6.3. Voraussetzung: TASK-057 (Schemas).

## Stand heute

`resolvePlugins(config, catalogue)` (`src/core/plugins/resolvePlugins.ts`) entscheidet aus Config und Manifesten, welche Plugins geladen werden, und liefert `candidates` mit `id`, `requires`, `load`. `createPluginRegistry` lädt sie, prüft sie und füllt `ActivePlugin { id, definition }`. `PluginRegistry` hat `active()` und `statuses()`. Von Features gibt es nichts.

## Soll

1. **Reine Funktion** `resolveFeatures` in `src/core/plugins/resolveFeatures.ts`. Sie ist die einzige Stelle, die das Config-Format der Features kennt (Regel 6.3).
   - Eingabe: `config.plugins` und je betrachtetem Plugin die deklarierten Features des Manifests.
   - Ausgabe: `active` (Plugin-Id → Menge der aktiven Features) und `findings`: `unknown` (Einträge der Config, die das Manifest nicht deklariert) und `notEntered` (deklariert, nicht in der Config), je als Liste `{ plugin, feature }`.
2. **Regeln:**
   - Aktiv ist ein deklariertes Feature, dessen Eintrag `true` ist. Alles andere ist aus.
   - Eintrag `false` für ein deklariertes Feature: aus, kein Befund.
   - Eintrag für ein nicht deklariertes Feature: `unknown`, gilt als `false`.
   - Deklariert, aber nicht eingetragen (auch ohne `features`-Schlüssel oder mit `{}`): aus, Befund `notEntered`.
   - Ein Plugin ohne deklarierte Features: nichts aktiv; Einträge unter `features` sind `unknown`.
   - Nie ein Fehler, nie eine Ausnahme.
3. **Anbindung:** `PluginCandidate` bekommt `features` (aus dem Manifest). `createPluginRegistry` ruft `resolveFeatures` für die Kandidaten auf und behält Befunde nur für Plugins, die am Ende `active` sind. `ActivePlugin` bekommt `features: ReadonlySet<string>`. `PluginRegistry` bekommt `features(pluginId): ReadonlySet<string>` (leer für inaktive oder unbekannte Plugins) und `featureFindings()`.
4. Weder Log noch Banner hier: Melden ist TASK-061, Filtern der Beiträge TASK-059.

## Tests (`tests/implementation/unit/core/plugins/resolveFeatures.test.ts`, dazu `createPluginRegistry.features.test.ts`)

Tabelle aller Fälle aus Punkt 2 (inkl. fehlender Schlüssel, leere Map, `false`, Tippfehler, Plugin ohne Features), außerdem: Befunde eines blockierten oder fehlgeschlagenen Plugins erscheinen nicht, `features(id)` ist für ein inaktives Plugin leer, Config-Format nur in dieser Funktion (Test ruft sie mit Rohdaten auf).

## Betroffene Dateien

`resolveFeatures.ts` (neu), `resolvePlugins.ts`, `createPluginRegistry.ts`, `types.ts` (`ActivePlugin`, `PluginRegistry`, `PluginCandidate`), `src/core/index.ts` (Typen), Techdocs `interfaces.md` und `architecture.md`.

## Offene Fragen

Keine. Entschieden: Befunde entstehen nur für Plugins, die am Ende aktiv sind (abgeschaltete oder blockierte Plugins erzeugen keine Meldungen). Gruppierung der Meldungen siehe TASK-061.
