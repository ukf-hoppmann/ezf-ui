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

## Dialoge (Core-API)

- Zweck: Der Core stellt Hinweise, Rückfragen und Dialoge mit eigenem Inhalt als allgemeine Schnittstelle zum Nutzer bereit. Die Dialoge sind die Fehleranzeige, wissen aber nichts vom Logging.
- Aufruf: alles aus `src/core` (`index.ts`). `modals` ist ein gewöhnliches Objekt und von überall aufrufbar, auch außerhalb von React (z. B. beim Laden der Config). `useModals()` liefert in Komponenten dasselbe Objekt. `ModalHost` zeigt den vordersten Dialog und ist in `src/app/main.tsx` ganz oben eingehängt, sodass Dialoge auch vor dem Login und vor dem Laden der Plugins erscheinen. `createModals()` erzeugt ein unabhängiges Objekt (für Tests; `ModalHost` nimmt es über `modals` entgegen).

  ```ts
  await modals.alert({ severity: "warning", title, message, details });
  const ok: boolean = await modals.confirm({ title, message, confirmText, cancelText });
  const { confirmed, data } = await modals.confirmWithBody({
    title, message, maxWidth: "md",
    initialData: { selectedForm: "" },
    body: ({ data, setData, updateData }) => <FormSelect … />,
  });
  ```

- Eingabe:

  | Feld | Gilt für | Bedeutung |
  |---|---|---|
  | `severity` | Hinweis | `error`, `warning`, `info`, `success`; Standard `info` |
  | `title` | alle | Ohne Angabe: Standardtitel des Schweregrads, bei Bestätigungen „Bestätigung erforderlich“ |
  | `message` | alle | Nutzermeldung, Zeilenumbrüche bleiben erhalten; ohne Angabe entfällt die Zeile |
  | `details` | Hinweis | Liste `{ label, value }` für Technisches (z. B. Zeitpunkt, Sitzungs-ID, Fehlermeldung), zugeklappt; „Kopieren“ erscheint nur, wenn `navigator.clipboard` verfügbar ist (HTTPS oder localhost) |
  | `confirmText`, `cancelText` | Bestätigungen | Button-Texte; Standard „Bestätigen“ / „Abbrechen“ |
  | `maxWidth` | alle | `xs` bis `xl`, Standard `sm` |
  | `initialData`, `body` | mit Inhalt | Anfangsdaten und Inhalt; `body` bekommt `data`, `setData` (ersetzt) und `updateData` (führt ein Teilobjekt zusammen) |

  Texte (`title`, `message`, Button-Texte, `label`) sind ein `Text`: ein fertiger Text (z. B. vom Backend) oder `{ key, params? }` als i18n-Schlüssel, optional mit Namespace (`variant-filter:errors.x`), sonst gilt `core`. Übersetzt wird erst beim Anzeigen.
- Ausgabe: `alert` liefert ein `Promise<void>`, das sich erfüllt, wenn der Nutzer den Hinweis schließt. `confirm` liefert `true` nur bei „Bestätigen“, sonst `false`. `confirmWithBody` liefert `{ confirmed, data }`; `data` ist der letzte Stand des Inhalts, auch bei Abbruch. Jede Anfrage beginnt mit ihren eigenen `initialData`.
- Verhalten: Alle Anfragen kommen in eine gemeinsame Warteschlange und erscheinen einzeln in Eingangsreihenfolge, ohne Vorrang einer Art; gleiche Hinweise werden nicht zusammengefasst. Anfragen vor dem Einhängen von `ModalHost` warten und erscheinen danach. Hinweise schließen per „Schließen“, Escape und Klick daneben; Bestätigungen nur über ihre Buttons. Es gibt kein Schließen durch Code.
- Fehler: Wirft der Inhalt einer Bestätigung beim Rendern, wird die Anfrage mit `confirmed: false` und den letzten Daten beantwortet und die Warteschlange läuft weiter. Geloggt wird der Fehler nicht von den Dialogen, sondern zentral (`onCaughtError`, `TASK-011`).
- Test-IDs: `coreTestIds.modal*` (`core.modal`, `-title`, `-message`, `-body`, `-details-toggle`, `-details`, `-details-copy`, `-close`, `-confirm`, `-cancel`).

## reportError (Core-API)

- Zweck: Ein Fehler, von dem das Backend nichts weiß, wird in einem Aufruf geloggt und dem Nutzer als Hinweis gezeigt. `reportError` ist die einzige Stelle, die Logging und Dialoge verbindet; nur loggen (`logger.error`) und nur einen Dialog zeigen (`modals.alert`) bleiben unverändert möglich.
- Wann:

  | Art | Beispiele | Weg |
  |---|---|---|
  | A. Fachliche Fehler vom Backend | Speichern fehlgeschlagen, PIZ schon vorhanden, Validierung | `modals.alert` mit der Meldung des Backends als `message` und seinem `detailedMessage` als Detail-Zeile; kein Log-Eintrag, das Backend loggt selbst |
  | B. Fehler in der Kommunikation mit dem Backend | nicht erreichbar, 404, Timeout, 500 ohne verwertbare Antwort | `reportError` |
  | C. Fehler im Frontend | Config ungültig, Plugin lädt nicht, Absturz einer Seite | `reportError` |

  Welche Antwort des Backends zu A und welche zu B wird, entscheidet die API-Schicht zentral (`STORY-005`).
- Aufruf: alles aus `src/core` (`index.ts`). `errors.forOrigin(origin)` liefert die Funktion `reportError` mit fester Herkunft (`core` oder Plugin-ID in kebab-case, sonst Fehler; dieselbe Herkunft liefert dieselbe Funktion). In Komponenten liefert `useReportError()` die Funktion für die Herkunft der nächsten `LoggerOriginProvider`, sonst für `core`. `createErrors({ logging, modals })` verbindet eigene Instanzen (für Tests).

  ```ts
  await errors.forOrigin("process-manager")({
    element: "process-manager.save-button",
    action: "click",
    userMessage: { key: "process-manager:errors.save-unreachable" },
    message: "POST childForm failed",
    error,
    data: form,
  });
  ```

- Eingabe (`ReportErrorInput`):

  | Feld | Pflicht | Bedeutung |
  |---|---|---|
  | `userMessage` | ja | Was der Nutzer liest: ein `Text` (i18n-Schlüssel oder fertiger Text, siehe Dialoge) |
  | `title` | nein | `Text`; ohne Angabe der Standardtitel des Schweregrads |
  | `severity` | nein | `error` (Standard) oder `warning` |
  | `element`, `action`, `message`, `error`, `data` | nein | wie in `LogInput` (siehe Logging) |

- Ablauf: Jeder Aufruf erzeugt genau einen Log-Eintrag (Level `error` bzw. `warn`; `userMessage` enthält den i18n-Schlüssel, bei fertigem Text den Text; `message` ist ohne Angabe der Schlüssel bzw. Text der Nutzermeldung) und genau einen Hinweis-Dialog mit `userMessage` als Meldung. Gleiche Fehler werden nicht zusammengefasst.
- Details im Dialog (zugeklappt, Zeilen ohne Wert entfallen): Zeitpunkt (lokale Zeit, fest im Format `YYYY-MM-DD HH:mm:ss`, unabhängig von der Sprache), Fehler-ID, Sitzungs-ID, Fehler (`name: message` bei einem `Error`, sonst der Wert als Text) und Stacktrace. Zeitpunkt, Fehler-ID und Sitzungs-ID sind genau die des Log-Eintrags, sodass der Support über die kopierten Details den Eintrag im Backend-Log findet. Der Stacktrace erscheint nur, wenn das wirksame Level der Konsolen-Ausgabe für die Herkunft `debug` ist; im Log steht er immer.
- Ausgabe: `Promise<void>`, erfüllt, wenn der Nutzer den Hinweis schließt.
