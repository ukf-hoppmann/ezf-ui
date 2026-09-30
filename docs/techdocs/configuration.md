# Konfiguration

<!-- Jede Einstellung mit Typ, Standardwert, ob sie Pflicht ist, und ihrer Wirkung. -->

## App-Config, Abschnitt `logging`

Der Abschnitt ist optional, ebenso jedes seiner Felder; weitere Felder sind nicht erlaubt. Das Teil-Schema liegt in `src/core/logging/logging.schema.json`. Noch liest keine App-Config den Abschnitt: Das Laden, Prüfen und der Aufruf von `logging.configure` folgen mit `TASK-004`. Bis dahin gelten die Standardwerte.

| Einstellung | Typ | Standard | Pflicht | Wirkung |
|---|---|---|---|---|
| `logging.outputs.<name>` | Objekt | – | nein | Level einer Ausgabe (`console`, später `backend`). Ersetzt die bisherigen Werte dieser Ausgabe; nicht genannte Ausgaben behalten ihre. Ein Name ohne registrierte Ausgabe wird gemerkt und gilt, sobald sie hinzukommt. |
| `logging.outputs.<name>.level` | `debug`, `info`, `warn`, `error` | Konsole: `debug` im Entwicklungsmodus, sonst `warn` | ja, wenn die Ausgabe genannt ist | Mindest-Level der Ausgabe. |
| `logging.outputs.<name>.origins.<herkunft>` | Level | – | nein | Überschreibt das Mindest-Level für eine Herkunft (`core` oder Plugin-ID in kebab-case), in beide Richtungen. |
| `logging.limits.depth` | ganze Zahl ≥ 1 | 10 | nein | Ebenen verschachtelter Objekte und Listen in `data` und `error`. |
| `logging.limits.entries` | ganze Zahl ≥ 1 | 1000 | nein | Einträge je Objekt oder Liste. |
| `logging.limits.stringLength` | ganze Zahl ≥ 1 | 10 000 | nein | Zeichen je Zeichenkette. |

Überschreitungen werden gekürzt und mit `[truncated]` markiert. Nicht einstellbar sind die Länge der IDs und der Puffer von 500 Einträgen vor dem ersten `configure`.

Beispiel:

```json
{
  "logging": {
    "outputs": {
      "console": { "level": "warn", "origins": { "variant-filter": "debug" } },
      "backend": { "level": "warn" }
    },
    "limits": { "depth": 10, "entries": 1000, "stringLength": 10000 }
  }
}
```
