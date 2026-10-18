# TASK-010 — Log-Ausgabe ans Backend

## Zweck

Eine Ausgabe (`LogSink`, TASK-009) sendet Log-Einträge an den Backend-Endpunkt `persistLogFromUi`. Das Backend nimmt sie nur mit gültiger Anmeldung an; vor dem Login sendet die Ausgabe deshalb nichts. Sie wird schon jetzt fest beim Start registriert und nie ausgehängt, sodass alle Stellen, die loggen, bereits ins Backend schreiben. Bis das Backend angepasst ist (STORY-009) und der Login existiert (STORY-005), sendet sie an einen Mock, der das Format prüft. Für die echte Anbindung entfallen nur Mock und Platzhalter.

Entscheidungen: Notizen dieses Tasks, von STORY-007 und STORY-005 („Verhalten bei Verbindungsverlust“).

## Format

Jeder Eintrag geht einzeln als `POST` mit dem Format aus der Spec von STORY-009 (Änderungswunsch an das Backend). Aus dem `LogEntry` werden `id`, `time`, `level`, `origin`, `sessionId`, `route`, `element`, `action`, `message`, `userMessage` übernommen; `error` und `data` werden mit `context.toLoggable` (TASK-009) umgewandelt. Leere Felder entfallen, auch fehlende `stack` und `cause` im Fehler (statt `null`).

Ein `error`, der kein Fehlerobjekt ist (z. B. ein geworfener Text), geht als `{ "name": "NonError", "message": "<Wert als Text>" }`.

## Ausgabe

```ts
new BackendSink({
  url,                                   // Adresse des Endpunkts; woher sie kommt, regelt STORY-005
  canSend: () => boolean,                // false vor dem Login: nichts wird gesendet
  onFailure: (kind) => { … },           // "unauthorized" | "unreachable"; Anbindung an die zentrale Stelle in STORY-005
  fetch?,                               // Standard: globales fetch; bis zur Anbindung der Mock, in Tests ein Fake
});
```

- Name der Ausgabe: `backend`. Registriert mit Mindest-Level `warn`; `logging.outputs.backend` in der App-Config überschreibt es.
- `write` gibt sofort zurück; das Senden läuft im Hintergrund. `write` wirft nie.
- Liefert `canSend()` `false`, wird der Eintrag fürs Backend verworfen (er steht weiter in der Konsole).
- Anfrage: `fetch(url, { method: "POST", credentials: "include", keepalive, headers: { "Content-Type": "application/json" }, body })`. `keepalive` lässt eine Anfrage auch beim Schließen der Seite noch ausgehen; Browser lehnen es über 64 kB ab, deshalb gilt es nur bei Inhalten bis 60 000 Byte.
- Die Anfrage läuft nicht über die API-Schicht des Core, damit eine 401 beim Loggen keine allgemeine Umleitung zur Login-Seite auslöst; über die Reaktion entscheidet die zentrale Stelle (STORY-005).

## Antworten und erneute Versuche

| Ergebnis | Verhalten |
|---|---|
| 2xx | Fertig |
| Netzwerkfehler oder 5xx | Zwei erneute Versuche nach 1 s und 3 s; scheitern auch diese: `onFailure("unreachable")`, Eintrag verworfen |
| 401, 407 | Kein erneuter Versuch; `onFailure("unauthorized")`, Eintrag verworfen |
| Anderer 4xx (z. B. 400, 413) | Kein erneuter Versuch, Eintrag verworfen |

- Es sammelt sich nichts an: Außer den laufenden Versuchen hält die Ausgabe keine Einträge. Ohne Backend funktioniert das Tool ohnehin nicht.
- Jeder endgültige Fehlschlag geht zusätzlich per `console.warn` hinaus (Status, Fehler-ID des Eintrags, bei 400 der Antworttext), nie über den Logger selbst, damit ein scheiterndes Senden keine neuen Einträge erzeugt.
- Die Ausgabe warnt den Nutzer nicht und meldet nicht ab; das entscheidet die zentrale Stelle (STORY-005) anhand von `onFailure`. Bis dahin tut `onFailure` nichts.

## Einbindung bis zur echten Anbindung (`src/app`)

- `src/app/main.tsx` registriert die Ausgabe als Erstes, vor allen anderen Schritten.
- Mock `src/app/logging/mockLogBackend.ts`: ein `fetch`-Ersatz, der jeden Inhalt gegen ein JSON-Schema des Formats aus STORY-009 prüft (`ajv`) und mit 204 (passt) oder 400 (Fehlerliste als Antworttext) antwortet. Unbekannte Zusatzfelder sind erlaubt, wie im Backend gewünscht.
- Platzhalter für den Login: `canSend` liefert `true`, sobald die App-Config erfolgreich geladen ist. Das entspricht der späteren Startreihenfolge (Token prüfen → Config → Plugins); Fehler beim Laden der Config gehen damit nie ans Backend. STORY-005 ersetzt ihn durch den echten Anmeldestatus.
- Ob Meldungen vor dem Login doch ins Backend sollen, klärt TASK-012.

## Öffentliche API des Core (neu)

`BackendSink`, `BackendSinkOptions`, `BackendFailureKind`.

Code unter `src/core/logging/`. Keine neuen Abhängigkeiten.

## Nicht Teil dieses Tasks

Echter Anmeldestatus, Adresse des Backends aus der Config, zentrale Stelle für Fehlschläge und deren Reaktion (alles STORY-005); Änderung des Backends (STORY-009); Bündeln mehrerer Einträge (bei Bedarf später, braucht eine weitere Backend-Änderung).

## Tests und Doku

- Unit (Vitest, `fetch` gemockt, Fake-Timer): Inhalt der Anfrage entspricht dem Format (Felder, leere entfallen, `error` und `data` umgewandelt, `NonError`, eingestellte Grenzen greifen); Methode, `credentials`, `keepalive` bis zur Grenze, Header; `canSend`; Level-Filter über `logging`; erneute Versuche bei Netzwerkfehler und 5xx mit 1 s und 3 s, danach `onFailure("unreachable")`; Erfolg im zweiten Versuch ohne `onFailure`; 401 und 407 ohne erneuten Versuch mit `onFailure("unauthorized")`; 400 und 413 ohne erneuten Versuch und ohne `onFailure`; `console.warn` bei endgültigem Fehlschlag, kein Log-Eintrag; `write` wirft nie, auch wenn `fetch` synchron wirft. Mock: gültige Einträge 204, ungültige 400 mit Fehlerliste, Zusatzfelder erlaubt.
- Integration: vor der Config kein Request; danach erreichen `reportError` und ein Plugin-Ausfall den Mock und bestehen die Prüfung.
- Funktionstest gegen das echte Backend: später, mit STORY-009 und STORY-005.
- Doku: `docs/techdocs/interfaces.md` nennt den Endpunkt, das Verhalten und den Mock und verweist für das Format auf die Spec von STORY-009; `architecture.md` und `configuration.md` entsprechend.
