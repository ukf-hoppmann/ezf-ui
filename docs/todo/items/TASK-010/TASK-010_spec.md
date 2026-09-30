# TASK-010 — Log-Ausgabe ans Backend

## Zweck

Eine Ausgabe (`LogSink`, TASK-009) sendet Log-Einträge an den Backend-Endpunkt `persistLogFromUi`. Das Backend nimmt sie nur mit gültiger Anmeldung an; eingehängt wird die Ausgabe deshalb erst nach dem Login (STORY-005). Dieser Task baut und testet die Ausgabe gegen Mocks; der Funktionstest gegen das echte Backend folgt, wenn das Backend angepasst ist (STORY-009) und der Login existiert (STORY-005).

Entscheidungen: Notizen von STORY-007 und STORY-005 („Verhalten bei Verbindungsverlust“).

## Format

Jeder Eintrag geht einzeln als `POST` mit dem Format aus der Spec von STORY-009 (Änderungswunsch an das Backend). Aus dem `LogEntry` werden `id`, `time`, `level`, `origin`, `sessionId`, `route`, `element`, `action`, `message`, `userMessage` übernommen; `error` und `data` werden mit `context.toLoggable` (TASK-009) umgewandelt. Leere Felder entfallen.

Bis das Backend angepasst ist, lehnt es dieses Format voraussichtlich ab; die Ausgabe wird bis dahin in der App nicht eingehängt.

## Ausgabe

```ts
new BackendSink({
  url,                                   // Adresse des Endpunkts; woher sie kommt, regelt STORY-005
  onFailure: (kind) => { … },           // "unauthorized" | "unreachable"; Anbindung an die zentrale Stelle in STORY-005
  fetch?,                               // für Tests; Standard: globales fetch
});
```

- Name der Ausgabe: `backend`. Ohne Eintrag in der Config gilt das Mindest-Level `warn`.
- `write` gibt sofort zurück; das Senden läuft im Hintergrund. `write` wirft nie.
- Anfrage: `fetch(url, { method: "POST", credentials: "include", keepalive: true, headers: { "Content-Type": "application/json" }, body })`. `keepalive` lässt eine Anfrage auch beim Schließen der Seite noch ausgehen.
- Die Anfrage läuft nicht über die API-Schicht des Core, damit eine 401 beim Loggen keine allgemeine Umleitung zur Login-Seite auslöst; über die Reaktion entscheidet die zentrale Stelle (STORY-005).

## Antworten und erneute Versuche

| Ergebnis | Verhalten |
|---|---|
| 2xx | Fertig |
| Netzwerkfehler oder 5xx | Zwei erneute Versuche nach 1 s und 3 s; scheitern auch diese: `onFailure("unreachable")`, Eintrag verworfen |
| 401, 407 | Kein erneuter Versuch; `onFailure("unauthorized")`, Eintrag verworfen |
| Anderer 4xx (z. B. 400, 413) | Kein erneuter Versuch, Eintrag verworfen |

- Es sammelt sich nichts an: Außer den laufenden Versuchen hält die Ausgabe keine Einträge. Ohne Backend funktioniert das Tool ohnehin nicht.
- Jeder endgültige Fehlschlag geht zusätzlich per `console.warn` hinaus (Status, Fehler-ID des Eintrags), nie über den Logger selbst, damit ein scheiterndes Senden keine neuen Einträge erzeugt.
- Die Ausgabe warnt den Nutzer nicht und meldet nicht ab; das entscheidet die zentrale Stelle (STORY-005) anhand von `onFailure`.

## Öffentliche API des Core (neu)

`BackendSink`, `BackendSinkOptions`, `BackendFailureKind`.

Code unter `src/core/logging/`. Keine neuen Abhängigkeiten.

## Nicht Teil dieses Tasks

Einhängen nach dem Login und Entfernen beim Abmelden, Adresse des Backends aus der Config, zentrale Stelle für Fehlschläge und deren Reaktion (alles STORY-005); Änderung des Backends (STORY-009); Bündeln mehrerer Einträge (bei Bedarf später, braucht eine weitere Backend-Änderung).

## Tests und Doku

- Unit (Vitest, `tests/implementation/unit/core/logging/`, `fetch` gemockt, Fake-Timer): Inhalt der Anfrage entspricht dem Format (Felder, leere entfallen, `error` und `data` umgewandelt, eingestellte Grenzen greifen); Methode, `credentials`, `keepalive`, Header; Level-Filter über `logging`; erneute Versuche bei Netzwerkfehler und 5xx mit 1 s und 3 s, danach `onFailure("unreachable")`; Erfolg im zweiten Versuch ohne `onFailure`; 401 und 407 ohne erneuten Versuch mit `onFailure("unauthorized")`; 400 und 413 ohne erneuten Versuch und ohne `onFailure`; `console.warn` bei endgültigem Fehlschlag, kein Log-Eintrag; `write` wirft nie, auch wenn `fetch` synchron wirft.
- Funktionstest gegen das echte Backend: später, mit STORY-009 und STORY-005.
- Doku: `docs/techdocs/interfaces.md` nennt den Endpunkt und verweist für das Format auf die Spec von STORY-009.
