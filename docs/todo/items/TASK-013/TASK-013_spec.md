# TASK-013 — reportError: Fehler loggen und dem Nutzer zeigen

## Zweck

`reportError` meldet einen Fehler in einem Aufruf an beide Stellen: als Log-Eintrag (TASK-009) und als Hinweis-Dialog (TASK-007). Logger und Dialoge wissen nichts voneinander; `reportError` ist die einzige Stelle, die beide verbindet. Nur loggen (`log.error`) und nur einen Dialog zeigen (`modals.alert`) bleiben unverändert möglich.

Entscheidungen: Notizen von STORY-007 („reportError“, „Kein Zusammenfassen gleicher Fehler“, „Welche Fehler reportError meldet“).

## Wann reportError

| Art | Beispiele | Weg |
|---|---|---|
| A. Fachliche Fehler vom Backend | Speichern fehlgeschlagen, PIZ schon vorhanden, Validierung | `modals.alert`: Meldung des Backends als `message`, sein `detailedMessage` als Detail-Zeile. Kein Log-Eintrag, kein Stacktrace; das Backend loggt selbst. |
| B. Fehler in der Kommunikation mit dem Backend | Nicht erreichbar, 404, Timeout, 500 ohne verwertbare Antwort | `reportError` |
| C. Fehler im Frontend | Config ungültig, Plugin lädt nicht, Absturz einer Seite | `reportError` |

`reportError` ist für Fehler, von denen das Backend nichts weiß; deshalb der Log-Eintrag, die IDs und bei Bedarf der Stacktrace. Welche Antwort des Backends zu A und welche zu B wird, entscheidet die API-Schicht zentral (STORY-005). Im alten Code sah der Nutzer bei B nichts (nur ein Log-Eintrag im `catch`, z. B. `ProductiveRecursiveFormApi.handleSave`); diese Lücke schließt `reportError`.

## Aufruf

```ts
const reportError = errors.forOrigin("process-manager");  // Plugins: über ihren Plugin-Zugang (TASK-005)

await reportError({
  element: "process-manager.save-button",
  action: "click",
  userMessage: { key: "process-manager:errors.save-unreachable" },
  message: "POST childForm failed",
  error,
  data: form,
});
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `userMessage` | ja | Was der Nutzer liest: `Text` aus TASK-007 (i18n-Schlüssel oder fertiger Text) |
| `title` | nein | `Text`; ohne Angabe der Standardtitel des Schweregrads |
| `severity` | nein | `error` (Standard) oder `warning` |
| `element`, `action`, `message`, `error`, `data` | nein | Wie in `LogInput` (TASK-009) |

Rückgabe: `Promise<void>`, erfüllt, wenn der Nutzer den Hinweis schließt.

## Zugang

- Zentrales Objekt `errors` im Core, gewöhnliches Objekt wie `logging` und `modals`. `errors.forOrigin(origin)` liefert die Funktion `reportError` mit fester Herkunft; derselbe `origin` liefert dieselbe Funktion. Ungültige Herkunft wirft wie bei `logging.forOrigin`.
- In Komponenten: `useReportError()` liefert die Funktion für die Herkunft des nächsten `LoggerOriginProvider` (TASK-009), sonst für `core`.
- Für Tests: `createErrors({ logging, modals })` verbindet eigene Instanzen aus `createLogging()` und `createModals()`.

## Ablauf

1. **Log-Eintrag** über `logging.forOrigin(origin)`: Level `error` bzw. `warn` je nach `severity`. `element`, `action`, `error`, `data` werden übernommen; `userMessage` enthält den i18n-Schlüssel, bei fertigem Text den Text; `message` ist die übergebene `message`, ohne Angabe der Schlüssel bzw. Text der Nutzermeldung.
2. **Hinweis-Dialog** über `modals.alert`: `severity` wird zu `error` bzw. `warning`, `title` und `userMessage` werden durchgereicht. `details` sind diese Zeilen, leere entfallen:

   | Zeile | Wert |
   |---|---|
   | Zeitpunkt | `time` des Log-Eintrags als lokale Zeit im festen Format `YYYY-MM-DD HH:mm:ss`, unabhängig von der Sprache |
   | Fehler-ID | `id` des Log-Eintrags |
   | Sitzungs-ID | `sessionId` des Log-Eintrags |
   | Fehler | Bei einem `Error`: `name: message`; sonst der Wert als Text |
   | Stacktrace | `error.stack`, nur wenn das wirksame Level der Konsolen-Ausgabe für diese Herkunft `debug` ist |

3. **Rückgabe** des Promise von `modals.alert`.

Zeitpunkt, Fehler-ID und Sitzungs-ID im Dialog sind genau die des Log-Eintrags (der Zeitpunkt auf die Sekunde); so findet der Support über die kopierten Details den Eintrag im Backend-Log.

## Nutzt aus TASK-009

- Die Methoden eines `Logger` geben den erzeugten `LogEntry` zurück; daraus kommen `id`, `time` und `sessionId`.
- `logging.effectiveLevel(sinkName, origin)` entscheidet über den Stacktrace.

Beides wurde für diesen Task in die Spec von TASK-009 aufgenommen.

## Texte (i18n)

Im Namespace `core` (de, en, fr) unter `reportError.details`: „Zeitpunkt“, „Fehler-ID“, „Sitzungs-ID“, „Fehler“, „Stacktrace“.

## Öffentliche API des Core (neu)

`errors` (mit `forOrigin`), `createErrors`, `useReportError`, `ReportError`, `ReportErrorInput`.

Code unter `src/core/errors/`. Keine neuen Abhängigkeiten. Keine eigenen Test-IDs; der Dialog nutzt die aus TASK-007.

## Nicht Teil dieses Tasks

Fachliche Fehler vom Backend (Art A, über `modals.alert`), Zuordnung von Backend-Antworten zu A oder B (API-Schicht, STORY-005), Erfassen unbehandelter Fehler (TASK-011), Zusammenfassen gleicher Fehler (bewusst nicht vorgesehen).

## Tests und Doku

- Unit (Vitest, `tests/implementation/unit/core/errors/`, mit `MemorySink`, `createLogging`, `createModals`): ein Aufruf erzeugt genau einen Eintrag und genau eine Anfrage in der Warteschlange; Level je `severity`; Felder im Eintrag einschließlich `userMessage` als Schlüssel und als Text und `message` ohne Angabe; Detail-Zeilen mit übereinstimmender Fehler-ID, Zeit und Sitzungs-ID; leere Zeilen entfallen; `error` als `Error` und als beliebiger Wert; Stacktrace nur bei wirksamem Konsolen-Level `debug` für die Herkunft; Promise erfüllt sich erst beim Schließen; `forOrigin` mit ungültiger Herkunft.
- Komponententest: `useReportError` mit und ohne `LoggerOriginProvider`.
- Doku: `docs/techdocs/interfaces.md` beschreibt `reportError` für Plugins und die Tabelle „Wann reportError“.
