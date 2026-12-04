# STORY-009 — Log-Einträge an den bestehenden Log-Endpunkt anpassen

Das neue Frontend schickt seine Log-Einträge im **bestehenden** Format an den
bestehenden Endpunkt. Das Backend muss dafür nichts ändern. Die Umsetzung im
Frontend ist ein Task dieser Story; ein optionaler Wunsch ans Backend-Team steht
unten.

## Warum

Der Support soll einen Fehler, den ein Nutzer meldet, im Backend-Log finden. Dazu
sieht der Nutzer im Fehlerdialog eine **Fehler-ID** (8 Hex-Zeichen), die im Log
steht. Geloggt wird so viel wie nötig, um Fehler zu verstehen, und so wenig wie
möglich (Datensparsamkeit).

## Bestehender Endpunkt (EZF-Backend, unverändert)

- `POST /persistLogFromUi` (`UserApi/src/RestApi/ApiDef.rs`), angemeldet über das
  Cookie (`credentials: "include"`), `Content-Type: application/json`.
- Inhalt ist das Struct `LogFromUx` (`UserApi/src/RestApi/mod.rs`):

  | Feld | Pflicht | Typ |
  |---|---|---|
  | `logLevel` | ja | Text; `debug`, `info`, `warn`, `error` (auch `trace`), Groß-/Kleinschreibung egal |
  | `element` | nein | Text |
  | `action` | nein | Text |
  | `message` | nein | Text |
  | `logObject` | nein | beliebiges JSON |

  Unbekannte Felder werden ignoriert und nicht gespeichert.
- Ablage (`UserApi/src/RestApi/handlers.rs`, `persist_log_from_ui`): je befülltem
  Feld eine Zeile im Logger `userinterface`, in dieser Reihenfolge: `Action`,
  `Element`, `Message`, `Object` (das `logObject` als kompakter JSON-Text). Jede
  Zeile beginnt mit Zeitstempel (Millisekunden, Zeitzone), Pid/Tid und Level und
  enthält Benutzername, Vor- und Nachname. Ziel ist `userinterface.log` (rotiert
  bei 10 MB, 10 gezippte Vorgänger) und stdout
  (`Common/templates/log/config/log4rs.tmp`).
- Antworten: 200 (leer) bei Erfolg, auch bei unbekanntem Level (dann nur ein
  Fehler im Backend-Log); 401 ohne gültige Anmeldung, 403 ohne Recht; 422, wenn
  `logLevel` fehlt oder das JSON ungültig ist (Rocket). JSON bis 1 MiB.

## Format des Frontends

```json
{
  "logLevel": "error",
  "element": "process-manager.save-button",
  "action": "click",
  "message": "POST /childForm failed: 503",
  "logObject": {
    "id": "a3f9c2d1",
    "error": { "name": "TypeError", "message": "Failed to fetch", "stack": "…" },
    "data": { "…": "…" }
  }
}
```

| Feld | Pflicht | Inhalt |
|---|---|---|
| `logLevel` | ja | Level des Eintrags (`debug`, `info`, `warn`, `error`) |
| `element` | ja | Test-ID des Elements (`<owner-id>.<element>`); ohne Element die Herkunft des Eintrags (`core` oder Plugin-ID) |
| `action` | nein | Was geschah, z. B. `click`, `load`, `render` |
| `message` | nein | Technischer Text, ohne Patientendaten und ohne Query-Parameter |
| `logObject.id` | ja | Fehler-ID des Eintrags (8 Hex-Zeichen) |
| `logObject.error` | nein | `name`, `message`, `stack`, `cause` (gleich aufgebaut); nur vorhandene Teile. Ein Wert, der kein Fehlerobjekt ist: `{ "name": "NonError", "message": "<Wert als Text>" }` (wie bisher) |
| `logObject.data` | nein | Zusatzdaten für die Fehlersuche, in der Regel leer; nur gezielt füllen, keine Geheimnisse. Grenzen aus `logging.limits` (Tiefe 10, 1000 Einträge, Texte bis 10 000 Zeichen). Der Component-Stack bei Render-Fehlern steht hier (wie bisher) |

Leere Felder entfallen. Ohne Fehler und ohne `data` ist `logObject` also
`{ "id": "…" }`.

**Bewusst nicht gesendet:**

| Angabe | Grund |
|---|---|
| Zeitpunkt (`time`) | setzt das Backend in jede Zeile |
| Herkunft (`origin`) | steckt im Präfix von `element` |
| Route der Seite (`route`) | `element`, Stack und Component-Stack zeigen die Stelle; der Pfad enthält zudem die Patienten-ID |
| Nutzermeldung (`userMessage`) | folgt aus dem Fehler im Code |
| Sitzungs-ID (`sessionId`) | Benutzername und Zeitstempel jeder Zeile reichen, um die Einträge davor zu finden |
| App-Version | selten Updates |
| Nutzer | ermittelt das Backend aus der Anmeldung |

`time`, `origin`, `route` und `userMessage` bleiben im `LogEntry` für die
Konsole; sie gehen nur nicht ans Backend. Die **Sitzungs-ID entfällt im Frontend
ganz**: aus `LogEntry`, aus den Details des Fehlerdialogs, aus der Meldung über
ausgefallene Plugins und aus der Notfallanzeige bei Render-Fehlern; der
i18n-Schlüssel `reportError.details.sessionId` entfällt in de, en, fr.

## Ausgabe ans Backend

- Kein Mock mehr: Die Ausgabe `backend` sendet an `<api.url>/persistLogFromUi`
  mit dem globalen `fetch`, sobald `startApp` sie verbunden hat und der Nutzer
  angemeldet ist (wie bisher). `mockLogBackend` entfällt.
- Das Schema `src/app/logging/backendLogEntry.schema.json` beschreibt das Format
  oben (Pflicht: `logLevel`, `element`, `logObject.id`) und bleibt für Tests,
  die den Inhalt einer Anfrage prüfen.
- Verhalten bei Antworten unverändert (`BackendSink`): 2xx fertig;
  Netzwerkfehler und 5xx zwei weitere Versuche nach 1 s und 3 s, dann „nicht
  erreichbar“; 401/407 „nicht angemeldet“; andere 4xx (400, 403, 413, 422)
  verworfen, Warnung in der Konsole.

## Betroffene Stellen im Frontend

- `src/core/logging/backendPayload.ts` (Format), `types.ts` und
  `createLogging.ts` (`sessionId` weg), `BackendSink.ts` (Kommentare).
- `src/core/errors/buildDetails.ts`, `src/core/errors/rootErrorHandlers.ts`,
  `src/core/plugins/PluginErrorNotice.tsx` (Sitzungs-ID weg), Texte des Core in
  de, en, fr.
- `src/app/logging/installBackendLogging.ts`, `mockLogBackend.ts` (entfällt),
  `backendLogEntry.schema.json`.
- Tests unter `tests/implementation/` zu Logging, Fehlern und Plugin-Ausfall.
- Doku: `docs/development/interfaces/core/logging.md`,
  `docs/development/interfaces/core/errors.md` (falls dort die Sitzungs-ID
  steht), `docs/techdocs/interfaces.md`, `docs/techdocs/architecture.md`.

## Suchen im Log

- Eintrag zu einer Fehler-ID: `grep -B3 <id> userinterface.log` (die
  Object-Zeile mit der ID ist die letzte des Eintrags; davor stehen Action,
  Element, Message).
- Bei gleichzeitigen Anfragen können sich Zeilen anderer Nutzer dazwischenschieben;
  zuordnen über Zeitstempel und Pid/Tid.
- Vorgeschichte: Einträge desselben Nutzers kurz davor. Ans Backend gehen nur
  Einträge ab dem Mindest-Level der Ausgabe (Standard `warn`).

## Optionaler Wunsch ans Backend-Team (Datensparsamkeit)

Nicht nötig für die Umsetzung im Frontend:

- In den Zeilen des Loggers `userinterface` Vor- und Nachname weglassen;
  Benutzername oder `user_id` reichen.
- ANSI-Farbcodes nicht in die Datei schreiben.
- Optional eine zeitliche Aufbewahrungsfrist statt nur Rotation nach Größe.

## Abnahme

- Unit- und Integrationstests: Inhalt jeder Anfrage entspricht dem Format oben
  (gegen das Schema geprüft); leere Felder fehlen; ohne Element steht die
  Herkunft in `element`.
- Der Fehlerdialog zeigt die Fehler-ID, keine Sitzungs-ID.
- Funktionstest gegen das echte Backend: Ein Eintrag steht in
  `userinterface.log` und ist über seine Fehler-ID auffindbar.
