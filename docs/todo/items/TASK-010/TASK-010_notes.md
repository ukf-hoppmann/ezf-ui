# TASK-010 — Log-Ausgabe ans Backend

## 2026-10-01 — Planung der Umsetzung

### Discussed

- Ein- und Aushängen der Ausgabe beim Login/Abmelden; ohne Anmeldung gibt es ohnehin nur die Login-Seite.
- Browser lehnen `keepalive`-Anfragen über 64 kB ab; `data` kann größer sein.
- Das Backend-Format erwartet `error` als Objekt; geworfen werden können auch Texte oder Zahlen.

### Decided

- Die Ausgabe wird schon jetzt fest beim Start registriert und nie ausgehängt; bis zur echten Anbindung sendet sie an einen Mock statt ans Backend.
- Der Mock (`src/app/logging/`) prüft jeden Eintrag gegen das Format aus STORY-009 (JSON-Schema, `ajv`) und antwortet 204 bei passendem, 400 bei falschem Format.
- Vor dem Login wird nicht ins Backend geloggt: Option `canSend` der Ausgabe; Einträge, solange sie `false` liefert, werden fürs Backend verworfen (in der Konsole stehen sie weiter).
- Platzhalter bis STORY-005: als angemeldet gilt die App nach erfolgreich geladener Config; STORY-005 ersetzt ihn durch den echten Anmeldestatus.
- `keepalive` nur bei Inhalten bis 60 000 Byte; größere Einträge ohne `keepalive`.
- Ein `error`, der kein Fehlerobjekt ist, geht als `{ name: "NonError", message: <Wert als Text> }`; fehlende `stack`/`cause` entfallen statt `null`.
- `onFailure` tut vorerst nichts; die Reaktion bleibt bei STORY-005.

### Open

- Ob Meldungen vor dem Login doch ins Backend sollen (Umbau des Backends); klärt der Projektverantwortliche, siehe TASK-012.
