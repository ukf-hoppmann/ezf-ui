# Schnittstellen

<!-- Nur öffentliche Schnittstellen: API, CLI, Dateiformate, Hooks, Ereignisse. -->

## Logging (Core-API)

- Zweck: Core und Plugins schreiben Meldungen über dieselbe Schnittstelle. Jeder Eintrag trägt Level und Herkunft (`core` oder Plugin-ID). Wohin die Einträge gehen, bestimmen austauschbare Ausgaben.
- Aufruf: alles aus `src/core` (`index.ts`).
  - `logging.forOrigin(origin)` liefert einen `Logger` mit fester Herkunft (`core` oder Plugin-ID in kebab-case; eine ungültige Herkunft wirft einen Fehler). Derselbe `origin` liefert denselben `Logger`.
  - In Komponenten: `useLogger()` liefert den `Logger` der nächsten `LoggerOriginProvider origin="…"`, sonst den für `core`.
  - `logger.debug | info | warn | error(input)` mit `string` (nur `message`) oder `LogInput`; der Rückgabewert ist der `LogEntry`.
  - Ausgaben: `logging.addSink(sink, { level, origins? })`, `logging.removeSink(name)`. Mitgeliefert: `ConsoleSink` (Name `console`, beim Start registriert) und `MemorySink` (Einträge in `entries`, für Tests von Core und Plugins). Eine eigene Ausgabe implementiert `LogSink` (`name`, `write(entry, context)`).
  - `logging.configure(config)` setzt die Level und Grenzen aus der App-Config (siehe `configuration`); `logging.effectiveLevel(sinkName, origin)` liefert das wirksame Level einer Ausgabe.
  - `createLogging()` erzeugt ein unabhängiges Logging-Objekt ohne Ausgaben (für Tests); `toLoggable(value, limits?)` wandelt beliebige Werte in eine JSON-taugliche, begrenzte Kopie.
- Eingabe (`LogInput`, alle Felder optional):

  | Feld | Inhalt |
  |---|---|
  | `element` | Test-ID des Elements (`<owner-id>.<element>`) |
  | `action` | Was passiert ist, z. B. `click`, `submit`, `load-config` |
  | `message` | technischer Text, sprachunabhängig |
  | `userMessage` | Schlüssel oder Text der Nutzermeldung; setzt nur `reportError` |
  | `data` | beliebiger Wert |
  | `error` | Fehlerobjekt oder beliebiger geworfener Wert |

- Ausgabe (`LogEntry`): die Felder aus `LogInput` unverändert, dazu `id` (8 Hex-Zeichen, je Eintrag), `time` (ISO), `level`, `origin`, `sessionId` (32 Hex-Zeichen, je Seitenaufruf gleich) und `route` (`window.location.pathname`).
- Level: `debug`, `info`, `warn`, `error`. Jede Ausgabe hat ein Mindest-Level, das sich je Herkunft überschreiben lässt (in beide Richtungen). Die Ausgabe erhält einen Eintrag, wenn sein Level das wirksame Level für seine Herkunft erreicht.
- Konsolen-Ausgabe: erste Zeile `HH:MM:SS.mmm LEVEL origin | element | action | message` (leere Teile entfallen), danach `id=<Eintrags-ID>`, `error` immer, `data` nur als umgewandelte Kopie und nur, wenn das wirksame Level der Konsole für die Herkunft `debug` ist.
- Standard und Puffer: Bis zum ersten `configure` zeigt die Konsole ab `debug` (Entwicklungsmodus), sonst ab `warn`. Einträge, die eine Ausgabe dabei wegen ihres Levels nicht erhalten hat, werden gemerkt (höchstens 500, die ältesten fallen heraus) und beim ersten `configure` den Ausgaben zugestellt, deren neues Level sie erreichen. Danach wird nichts mehr gemerkt.
- Fehler: Eine Ausgabe, die beim Schreiben wirft, stört weder den Aufruf noch andere Ausgaben; der Fehler geht einmal je Ausgabe per `console.error` hinaus.
- Nicht ins Log gehören Geheimnisse (Tokens, Passwörter, Cookies, Authorization-Header). Der Logger schwärzt nichts: wer `data` füllt, ist dafür verantwortlich, dass keine Geheimnisse darin stecken. Patientendaten sind in `data` erlaubt, weil das Backend intern ist; die Konsole zeigt `data` im Normalbetrieb nie.
