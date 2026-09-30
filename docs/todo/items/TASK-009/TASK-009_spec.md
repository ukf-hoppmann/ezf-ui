# TASK-009 — Logger-Kern mit Level, Herkunft und austauschbaren Ausgaben

## Zweck

Der Core stellt einen Logger bereit, über den Core und Plugins schreiben. Jeder Eintrag trägt Level, Herkunft und die in STORY-007 festgelegten Felder. Wohin die Einträge gehen, entscheiden austauschbare Ausgaben (Sinks) mit eigenem Mindest-Level. Dieser Task liefert die Konsolen-Ausgabe und eine Ausgabe für Tests; die Backend-Ausgabe kommt in TASK-010, `reportError` in TASK-013, die Erfassung unbehandelter Fehler in TASK-011.

Entscheidungen und Hintergrund: Notizen von STORY-007.

## Level

`LogLevel = "debug" | "info" | "warn" | "error"` in dieser Reihenfolge.

Mindest-Level gelten je Ausgabe und lassen sich je Herkunft überschreiben. Das wirksame Level für einen Eintrag in einer Ausgabe ist das Level für seine Herkunft, falls gesetzt, sonst das Level der Ausgabe. Die Ausgabe erhält den Eintrag, wenn sein Level mindestens das wirksame Level ist. So kann z. B. die Konsole `variant-filter` ab `debug` zeigen und alles andere ab `warn`, ohne dass das Backend Debug-Meldungen bekommt.

## Aufruf

```ts
log.error({
  element: "process-manager.save-button", // Test-ID des Elements (Regel 7)
  action: "click",
  message: "POST childForm failed",       // technischer Text, sprachunabhängig
  data: form,                             // beliebiges Objekt
  error,                                  // Fehlerobjekt (auch unknown)
});
log.info("Plugins geladen");              // Kurzform: nur message
```

`log` ist ein `Logger`: ein Zugang zum zentralen Objekt `logging` mit fester Herkunft, keine eigene Implementierung (siehe „Herkunft“). `Logger` hat `debug`, `info`, `warn` und `error`; jede nimmt `string | LogInput` und gibt den erzeugten `LogEntry` zurück (auch wenn keine Ausgabe ihn erhält). `reportError` (TASK-013) braucht daraus `id`, `time` und `sessionId`; andere Aufrufer ignorieren den Rückgabewert. Alle Felder von `LogInput` sind optional:

| Feld | Inhalt |
|---|---|
| `element` | Test-ID des Elements (`<owner-id>.<element>`) |
| `action` | Was passiert ist, z. B. `click`, `submit`, `load-config` |
| `message` | Technischer Text |
| `userMessage` | Schlüssel oder Text der Nutzermeldung; setzt nur `reportError` (TASK-013) |
| `data` | Beliebiger Wert |
| `error` | Fehlerobjekt oder beliebiger geworfener Wert |

## Eintrag

Der Logger ergänzt jeden Aufruf zu einem `LogEntry`:

| Feld | Herkunft |
|---|---|
| `id` | Kurze Eintrags-ID (8 Hex-Zeichen, `crypto.getRandomValues`); im Dialog die „Fehler-ID“ |
| `time` | Zeitpunkt als ISO-String |
| `level` | Level des Aufrufs |
| `origin` | `core` oder Plugin-ID, fest je Zugang |
| `sessionId` | Zufällige ID je Seitenaufruf (32 Hex-Zeichen, `crypto.getRandomValues`), für alle Einträge gleich |
| `route` | `window.location.pathname` zum Zeitpunkt des Aufrufs |
| übrige | Die Felder aus `LogInput`, unverändert |

`crypto.randomUUID` wird nicht verwendet, weil es nur in sicheren Kontexten (HTTPS, localhost) verfügbar ist.

`data` und `error` bleiben im Eintrag als Referenz; erst eine Ausgabe wandelt sie um (siehe „Umwandeln von data und error“).

## Herkunft

- Es gibt genau eine Logger-Implementierung: das zentrale Objekt `logging` (siehe „Ausgaben“). Es hält Ausgaben, Level, Sitzungs-ID und Puffer.
- `logging.forOrigin(origin)` liefert einen `Logger`: einen schlanken Zugang, der bei jedem Aufruf die Herkunft einträgt und den Eintrag an `logging` weitergibt. Er hat keinen eigenen Zustand. Derselbe `origin` liefert denselben Zugang.
- `origin` ist `core` oder eine Plugin-ID (kebab-case); eine ungültige Herkunft wirft einen Fehler. Die Herkunft wird so nicht bei jedem Aufruf angegeben und kann sich nicht vertippen.
- Plugins erhalten ihren Zugang später über ihren Plugin-Zugang (TASK-005); bis dahin gibt es keinen eigenen Mechanismus dafür.
- In Komponenten: `useLogger()` liefert den Zugang der nächsten `LoggerOriginProvider origin="…"` darüber, sonst den für `core`. Plugin-Seiten werden später damit umschlossen (TASK-005, STORY-004).

## Ausgaben (Sinks)

```ts
interface LogSink {
  name: string;                  // z. B. "console", "backend", "memory"
  write(entry: LogEntry, context: SinkContext): void;
}

interface SinkContext {
  level: LogLevel;                        // wirksames Level dieser Ausgabe für die Herkunft des Eintrags
  toLoggable(value: unknown): unknown;    // mit den aktuell eingestellten Grenzen
}
```

Zentrales Objekt `logging` im Core (gewöhnliches Objekt, nicht an React gebunden):

- `logging.addSink(sink, { level, origins? })` registriert eine Ausgabe mit Mindest-Level und optionalen Levels je Herkunft; `removeSink(name)` entfernt sie. Namen sind eindeutig.
- `logging.configure(config: LoggingConfig)` übernimmt den Abschnitt `logging` der App-Config (Format unter „Anbindung an die App-Config“). Für jede genannte Ausgabe ersetzen `level` und `origins` die bisherigen Werte; nicht genannte Ausgaben behalten ihre. Unbekannte Namen werden gemerkt und gelten, sobald die Ausgabe hinzukommt (die Backend-Ausgabe kommt erst nach dem Login).
- `logging.effectiveLevel(sinkName, origin)` liefert das wirksame Level einer Ausgabe für eine Herkunft, `undefined`, wenn die Ausgabe nicht registriert ist. `reportError` (TASK-013) entscheidet damit, ob der Stacktrace im Dialog erscheint.
- Eine Ausgabe, die beim Schreiben wirft, bricht weder den Aufruf noch andere Ausgaben ab. Der Fehler geht einmal je Ausgabe per `console.error` hinaus.
- Für Tests: `createLogging()` erzeugt ein unabhängiges `logging`-Objekt; das Standardobjekt ist eine Instanz davon.

## Standard vor der Konfiguration und Puffer

- Beim Start registriert der Core die Konsolen-Ausgabe mit dem Standard-Level: `debug` im Entwicklungsmodus (`import.meta.env.DEV`), sonst `warn`.
- Bis zum ersten `configure` merkt sich `logging` alle Einträge, die eine Ausgabe wegen ihres Standard-Levels nicht bekommen hat (höchstens 500, älteste fallen heraus). Beim ersten `configure` erhält jede Ausgabe die gemerkten Einträge, die ihr neues wirksames Level erreichen, in ursprünglicher Reihenfolge. Danach wird nichts mehr gemerkt.
- Die Obergrenze von 500 ist nicht einstellbar, weil sie gilt, bevor die Config geladen ist.
- Woher die Level kommen, entscheidet dieser Task nicht: Die App-Config bekommt einen Abschnitt `logging`, den TASK-004 prüft und an `logging.configure` übergibt (siehe „Anbindung an die App-Config“).

## Konsolen-Ausgabe

- Schreibt mit der zum Level passenden Methode (`console.debug`, `.info`, `.warn`, `.error`).
- Erste Zeile: `HH:MM:SS.mmm LEVEL origin | element | action | message` (leere Teile entfallen), danach die Eintrags-ID.
- `error` wird immer mitgegeben (Browser zeigt Meldung und Stack).
- `data` nur, wenn das wirksame Level der Konsole für die Herkunft des Eintrags `debug` ist (`context.level`), dann auch bei warn- und error-Einträgen dieser Herkunft; im Normalbetrieb nie.
- `data` wird als umgewandelte Kopie ausgegeben (`context.toLoggable`), nicht als Referenz; so zeigt die Konsole den Stand zum Zeitpunkt des Aufrufs.

## Ausgabe für Tests

`MemorySink` hält die geschriebenen Einträge in einer Liste (`entries`, `clear()`). Sie liegt im Core (Produktionscode), damit Tests von Core und Plugins sie über die öffentliche API nutzen können (Regel 1.4 verbietet nur die umgekehrte Richtung).

## Umwandeln von data und error

Hilfsfunktion `toLoggable(value, options?)` im Core. Ausgaben nutzen sie über `context.toLoggable`, das die in der Config eingestellten Grenzen mitbringt; so die Konsolen-Ausgabe und später die Backend-Ausgabe (TASK-010):

- Liefert eine JSON-taugliche Kopie; zyklische Verweise werden zu `"[Circular]"`, Funktionen und Symbole entfallen, `Date` wird ISO-String, `Map`/`Set` werden Objekt bzw. Liste.
- Fehlerobjekte werden zu `{ name, message, stack, cause }`, `cause` rekursiv.
- Grenzen: Tiefe 10, 1000 Einträge je Objekt/Liste, Zeichenketten 10 000 Zeichen; Überschreitungen werden gekürzt und markiert (`"[truncated]"`). Die Werte sind Standard und über `limits` in der Config änderbar.

Da diese Umwandlung damit hier entsteht, nutzt TASK-010 sie nur noch.

## Was nicht ins Log gehört

Geheimnisse (Tokens, Passwörter, Cookies, Authorization-Header) dürfen nicht geloggt werden. Dafür ist der Aufrufer verantwortlich: Er wählt `data` so, dass keine Geheimnisse darin stecken. Der Logger schwärzt nichts automatisch (Entscheidung in den Notizen von STORY-007; bei Problemen lässt sich ein Schwärzen in `toLoggable` nachrüsten). Patientendaten sind erlaubt, weil das Backend intern ist. Die Regel steht auch in der Doku für Plugins.

## Anbindung an die App-Config

Dieser Task kommt vor TASK-004 und kennt die Config nicht. Er liefert den Typ `LoggingConfig` und das Teil-Schema `src/core/logging/logging.schema.json`:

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

- `logging` ist optional, ebenso jedes seiner Felder; weitere Felder sind verboten.
- `outputs`: Schlüssel sind Namen von Ausgaben; jeder Wert hat das Pflichtfeld `level` und optional `origins` (Schlüssel `core` oder Plugin-ID in kebab-case, Wert ein Level).
- `limits`: `depth`, `entries`, `stringLength`, jeweils ganze Zahl ≥ 1, einzeln optional.
- Die Einstellungen stehen bewusst hier und nicht in den Plugin-Settings: alle Log-Einstellungen an einer Stelle, Plugins brauchen dafür kein eigenes Schema.
- Die Länge der IDs ist nicht einstellbar (festes Format für den Support). TASK-004 nimmt den Abschnitt in das Schema der App-Config auf und ruft nach erfolgreicher Prüfung `logging.configure` auf; die Spec von TASK-004 wird entsprechend ergänzt.

## Öffentliche API des Core (neu)

`LogLevel`, `LogInput`, `LogEntry`, `Logger`, `LogSink`, `SinkContext`, `LoggingConfig`, `logging` (mit `forOrigin`), `createLogging`, `useLogger`, `LoggerOriginProvider`, `ConsoleSink`, `MemorySink`, `toLoggable`.

Code unter `src/core/logging/`. Keine neuen Abhängigkeiten.

## Nicht Teil dieses Tasks

Backend-Ausgabe (TASK-010), unbehandelte Fehler (TASK-011), Dialoge (TASK-007), `reportError` (TASK-013), Prüfung der App-Config (TASK-004), Zuteilung des Loggers an Plugins (TASK-005).

## Tests und Doku

- Unit (Vitest, `tests/implementation/unit/core/logging/`): Level-Filter je Ausgabe und je Herkunft (Überschreiben in beide Richtungen); Felder und automatische Angaben im Eintrag; gleiche Sitzungs-ID, verschiedene Eintrags-IDs; ungültige Herkunft; Kurzform mit String; Rückgabe des Eintrags; `effectiveLevel` mit und ohne Überschreiben je Herkunft und für unbekannte Ausgaben; `configure` für vorhandene und später hinzukommende Ausgaben; Nachliefern gemerkter Einträge beim ersten `configure` samt Obergrenze; werfende Ausgabe stört andere nicht; Konsolen-Ausgabe mit und ohne `data` je wirksamem Level einer Herkunft; `useLogger` mit und ohne `LoggerOriginProvider`; `toLoggable` für Zyklen, Fehler mit `cause`, Standard-Grenzen und eingestellte `limits`.
- Die Prüfung des Teil-Schemas gegen Beispiele gehört zu TASK-004, weil dort `ajv` hinzukommt.
- Doku: `docs/techdocs/interfaces.md` beschreibt die Logging-Schnittstelle für Plugins, einschließlich der Regel, keine Geheimnisse zu loggen.
