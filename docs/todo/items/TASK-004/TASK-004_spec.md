# TASK-004 — App-Config laden und prüfen

## Zweck

Der Core lädt beim Start die App-Config über eine austauschbare Quelle und prüft sie per JSON-Schema. Eine fehlerhafte Config stoppt den Start mit einer verständlichen Fehlerseite. Welche Plugins es gibt, weiß dieser Task nicht; der Abgleich der Plugin-IDs gehört zu TASK-005.

## Format der Config

Datei `public/config.json` (wird nicht gebündelt, lässt sich ohne Build ändern):

```json
{
  "plugins": {
    "example": { "enabled": false }
  }
}
```

- `plugins` ist Pflicht und ein Objekt; `{}` ist gültig.
- `logging` ist optional. Sein Teil-Schema kommt aus TASK-009 (`src/core/logging/logging.schema.json`) und wird hier eingebunden.
- Schlüssel sind Plugin-IDs in kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`).
- Jeder Wert ist ein Objekt mit dem Pflichtfeld `enabled` (boolean).
- Weitere Felder sind auf allen Ebenen verboten (`additionalProperties: false`). `settings` wird erst mit dem ersten Plugin ergänzt, das es braucht (Scope `migration`, Regel 3.2).
- Ein Plugin, das nicht in `plugins` steht, gilt als abgeschaltet.

## Schema und Prüfung

- Schema: `src/core/config/appConfig.schema.json`, JSON Schema Draft 2020-12.
- Prüfung mit `ajv` (Laufzeit-Abhängigkeit, freigegeben), alle Fehler sammeln (`allErrors`).
- Typ `AppConfig` im Core, passend zum Schema.

## Quelle

- Schnittstelle `ConfigSource { load(): Promise<unknown> }` im Core; sie liefert die Rohdaten, die Prüfung macht der Core.
- Eine Implementierung: `FileConfigSource`, lädt `/config.json` per `fetch` ohne Cache (`cache: "no-store"`), damit eine geänderte Datei beim nächsten Neuladen gilt.
- Später ersetzt eine Backend-Quelle die Datei (Config pro User, erst nach gültigem Token, STORY-005). Die Schnittstelle bleibt dabei gleich.

## Ablauf und Fehler

`loadConfig(source): Promise<AppConfig>` lädt und prüft. Bei einem Fehler wirft sie `ConfigError` mit:

| Code | Ursache |
|---|---|
| `config-unreachable` | Netzwerkfehler oder HTTP-Status außer 200 |
| `config-not-json` | Inhalt ist kein JSON (auch leere Datei) |
| `config-invalid` | Schema verletzt; `details` enthält je Fehler Pfad (`instancePath`) und Meldung |

TASK-005 nutzt denselben Fehlertyp mit dem Code `config-unknown-plugin`.

- Nach erfolgreicher Prüfung übergibt `main.tsx` den Abschnitt `logging` an `logging.configure` (TASK-009); fehlt er, bleiben die Standard-Level.
- Bei einem `ConfigError` ruft `src/app/main.tsx` `reportError` (TASK-013) mit `action: "load-config"`, dem `ConfigError` als `error` und seinen Details als `details` auf. Das loggt den Fehler auf Level `error` und zeigt ihn als Hinweis-Dialog (TASK-007). Die App startet nicht weiter; angezeigt werden nur die Dialoge.
- Der Fehler geht vorerst nicht ans Backend: Es nimmt Log-Meldungen nur mit Token an, und die Config wird jetzt noch vor dem Login geladen (Notizen von STORY-007). Er erscheint in Konsole und Dialog. Sobald die Config erst nach dem Login geladen wird (STORY-005), erreicht er auch das Backend.
- Der Nutzer sieht einen verständlichen Klartext (Anwendung falsch konfiguriert, bitte an den Support wenden). Die aufklappbaren Details zeigen Code, Meldung und die Liste der Details, dazu Zeitpunkt, Sitzungs-ID und Fehler-ID (TASK-013).
- Texte im Core-Namespace (de, en, fr).
- Test-IDs: die des Hinweis-Dialogs aus TASK-007; dieser Task legt keine eigenen an.

## Startreihenfolge

Jetzt: i18n initialisieren → `loadConfig` → (TASK-005: Registry erzeugen) → App rendern. Später (STORY-005): vorher Token prüfen; ohne gültiges Token Login-Seite ohne Config und Plugins.

Die Config gilt einmal pro App-Start. Userwechsel, Abmelden und 401/407 führen zur Login-Seite und damit zum Neuladen.

## Öffentliche API des Core (neu)

`AppConfig`, `ConfigSource`, `FileConfigSource`, `loadConfig`, `ConfigError`.

## Nicht Teil dieses Tasks

Abgleich mit vorhandenen Plugins (TASK-005), Plugin-Settings, Backend-Quelle, Login.

## Tests und Doku

- Unit: Schema-Prüfung (gültig, leer, falsche Typen, unbekannte Felder, ungültige ID), `loadConfig` mit Fake-Quelle für jeden Fehlercode, `FileConfigSource` mit gemocktem `fetch`, bei `ConfigError` wird `reportError` mit Code, Meldung und Details aufgerufen; ein gültiger Abschnitt `logging` wird an `logging.configure` übergeben, ein ungültiger führt zu `config-invalid`.
- `public/config.json` bekommt den Inhalt `{"plugins": {}}` (heute leer).
- Doku: `docs/techdocs/configuration.md` beschreibt die Datei und ihre Felder.
