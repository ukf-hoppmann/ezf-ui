# TASK-149 — Fehleranzeige auf `display_handling` des Backends umstellen (planen und umsetzen)

## State

- Goal/Status: Abgeschlossen; vom Owner bestätigt, Release v2.1.3 (2026-12-10)
- Next step: Keiner; Umstellung der übrigen Plugins läuft unter `STORY-029` (2026-12-10)
- Open:
  - Keine (2026-12-10)
- Decided:
  - Das Frontend richtet sich nach dem Backend und liest beide Formate: `PluginEndpointError` (snake_case) und das alte `ApiError` der API-Schicht (camelCase) (2026-12-10)
  - Mit `display_handling` entscheidet immer das Backend über die Anzeige; ohne gilt die heutige Anzeige (2026-12-10)
  - Das Frontend übersetzt nichts; Backend-Texte werden unverändert angezeigt, Lokalisierung ist Sache des Backends (2026-12-10)
  - Technische Details bleiben wie bisher (2026-12-10)
  - Abbildung: `transient` = Banner mit Zeitablauf, `dismissable` = Banner mit X, `permanent` = Dialog (2026-12-10)
  - HTTP 500 mit Fehlervertrag im Body ist ein normaler Backend-Fehler ohne Verbindungstest; 500 ohne diesen Body bleibt `unreachable` (2026-12-10)
  - Änderungen an Regel 1, 4.1 und 4.2 von `core.md` freigegeben (2026-12-10)
  - Umsetzung in einer neuen Session mit Sonnet (2026-12-10)
  - Backend- und UI-Fehler laufen über dieselben Bausteine des Core (Banner, Dialog); das Backend nutzt sie über `display_handling` (2026-12-10)
- References: Spec TASK-149_spec.md; `STORY-029`; `src/core/api/backendMessage.ts`; `src/core/errors/requestErrors.ts`; `src/core/backend/classifyFailure.ts`; `src/core/banners/types.ts`; `src/core/modals/types.ts`; `src/plugins/patient/api.ts`

State confirmed after entry 2026-12-10 — Bestätigung und Release (53e93e38a4b6)

## 2026-12-10 — Anlage und Befund im Backend

### Discussed

- Das Feld liegt im Plugin-SDK (`ukf-kohnke/EZF-Plugin-SDK`, `PluginContracts/src/ApiContract.rs`), nicht im Backend selbst. Das Backend (`ezf-backend`, Branch `Development`) serialisiert das `PluginEndpointError` unverändert (`UserApi/src/RestApi/DynamicApi/mod.rs`, `plugin_error_outcome`).
- Fehlervertrag (Contract v12): `status` (4xx/5xx), `code`, `user_message`, `detailed_message` (optional), `display_handling` (optional, fehlt im JSON, wenn nicht gesetzt).
- `display_handling` hat `severity` (`info` | `warning` | `error`) und `behavior` (`transient` | `dismissable` | `permanent`); Werte auf dem Draht in snake_case.
- Das SDK sagt ausdrücklich: Nur ein Hinweis; Farben, Icons, Popup, Interaktion und Dauer bestimmt das Frontend. Fehlt das Feld, gilt die Standardanzeige des Frontends.
- Aktueller Stand im Frontend: `backendMessageOf` liest nur `userMessage` und `detailedMessage`; `createRequestErrorReporter` zeigt Dialog (Standard) oder Banner, vom Aufrufer gewählt (`display`), immer mit Schwere `error`.
- Im Backend setzt noch kein Endpunkt `display_handling` (PatientMaster, ProcessTracker rufen `with_display_handling` nicht auf); die Docs nennen es als Möglichkeit.
- Nicht gesichert: Fehler der API-Schicht selbst (`NetworkResponse`, z. B. 401/403/404) nutzen das alte `ApiError`-Format ohne `display_handling`.

### Decided

- Eigener Task unter `STORY-029`; zuerst Planung mit dem Owner (2026-12-10).

### Open

- Feldnamen auf dem Draht (snake_case oder camelCase) (2026-12-10)
- Abbildung von Schwere und Anzeigeart auf die Anzeige des Core (2026-12-10)
- Verhältnis zur Wahl des Aufrufers (Dialog oder Banner) (2026-12-10)

## 2026-12-10 — Planung: Feldnamen, Vorrang, Sprache, Details

### Discussed

- Beispielantwort des Backends (Patient speichern, doppelte PIZ): HTTP 500 mit `status`, `code`, `user_message`, `detailed_message`, noch ohne `display_handling`.
- Warum es bisher „funktionierte“: Das alte `ApiError` der API-Schicht (`NetworkResponse`, z. B. 400/403/404) heißt auf dem Draht `userMessage`/`detailedMessage` (camelCase); danach liest `backendMessageOf`. Der Patient-Plugin las früher eine Ablehnung als 200 mit Body (`userMessage`), was der neue Vertrag verbietet.
- Beim Beispiel greift das nicht: `classifyFailure` stuft jeden Status ab 500 als `unreachable` ein. `backendMessageOf` ignoriert Fehler mit `kind`, daher zeigt der Dialog den eigenen Text der UI („Der Patient konnte nicht gespeichert werden“) und das rohe JSON nur in den Details; zusätzlich startet der Verbindungstest (`isAuthenticated` direkt danach im Netzwerkprotokoll).
- Vorhandene Bausteine: Banner (`error`/`warning`/`info`/`success`, `autoHideMs`, `dismissible`) und Dialog (`alert` mit `severity` und Details). Fehler zeigt der Core heute standardmäßig als Dialog, Banner nur beim Laden in einer Seite (`display: "banner"`, 6 s). Dauerhafte Banner ohne X nutzt nur die Verbindungsüberwachung, die sie selbst wieder schließt.
- Vorschlag Abbildung: `severity` direkt auf die gleichnamige Schwere von Banner und Dialog; `transient` = Banner mit `autoHideMs` (6 s, wie heute); `dismissable` = Banner mit X ohne Zeitablauf; `permanent` offen.

### Decided

- Frontend richtet sich nach dem Backend; beide Formate werden an einer Stelle gelesen (2026-12-10).
- `display_handling` gilt immer, wenn vorhanden; ohne gilt die heutige Anzeige (2026-12-10).
- Keine Übersetzung im Frontend; reine Anzeige (2026-12-10).
- Technische Details unverändert (2026-12-10).
- Fehler der API-Schicht (401/403/404/503) sind Backend-Fehler im alten Format ohne `display_handling`; sie laufen über dieselben Bausteine (2026-12-10).

### Open

- Abbildung von `permanent` (2026-12-10)
- HTTP 500 mit Fehlervertrag nicht mehr als `unreachable` behandeln (2026-12-10)

## 2026-12-10 — Planung: `permanent` und HTTP 500

### Discussed

- `permanent`: a) Dialog bis zur Bestätigung, b) Banner ohne X bis zum Seitenwechsel, c) Banner ohne X, das der Aufrufer schließt. Empfehlung a), weil bei einem Backend-Fehler kein Ereignis das Banner schließt und c) Code in jedem Aufrufer bräuchte.
- HTTP 500: Empfehlung, einen 500 mit Fehlervertrag im Body als normalen Backend-Fehler zu behandeln; ein 500 ohne ihn (z. B. Gateway-Seite) bleibt `unreachable`.

### Decided

- `permanent` wird als Dialog angezeigt (Owner, 2026-12-10).
- Die Regel für HTTP 500 gilt wie vorgeschlagen (Owner, 2026-12-10).
- Planung abgeschlossen; Ergebnis steht in der Spec (2026-12-10).

## 2026-12-10 — Umsetzungsplan freigegeben

### Discussed

- Plan in fünf Abschnitten: §1 `backendMessageOf` liest beide Formate und `display_handling`; §2 HTTP 500 mit Nutzertext gilt nicht als `unreachable` (nur `createConnection`, `failureKindOfStatus` bleibt); §3 Anzeige nach `display_handling` in `createRequestErrorReporter`; §4 `persistPatient` ohne Ablehnung als 200 mit Body; §5 Integration.
- Konflikt mit `core.md`: Regel 4.1 (Backend-Fehler immer Dialog), 4.2 (Status ab 500 ist Fehler auf dem Weg) und 1.1 (Folge entscheidet über Dialog oder Banner).

### Decided

- Plan freigegeben (Owner, 2026-12-10).
- Regeländerungen freigegeben: 4.1 nennt die Abbildung nach `display_handling`; 4.2 gilt für Status ab 500 ohne Nutzertext; Regel 1 erhält den Zusatz, dass bei Backend-Fehlern mit `display_handling` dessen Wahl statt 1.1 gilt (Owner, 2026-12-10).
- Umsetzung in einer neuen Session mit Sonnet, beginnend mit §1 (Owner, 2026-12-10).

## 2026-12-10 — §1 umgesetzt: Backend-Meldung aus beiden Formaten lesen

### Discussed

- `readBackendMessage(data)` in `src/core/api/backendMessage.ts` liest `PluginEndpointError` (snake_case) und `ApiError` (camelCase); snake_case hat Vorrang. Es liefert `message`, optional `details`, `code` und `display` (nur wenn `severity` und `behavior` bekannte Werte haben).
- `backendMessageOf(error)` behält Signatur und `kind`-Prüfung und nutzt `readBackendMessage(error.data)`.
- Test zuerst: neue Fälle in `tests/implementation/unit/core/api/backendMessage.test.ts` schlugen aus dem erwarteten Grund fehl (`readBackendMessage` fehlte), danach grün.
- Gesamte Testsuite (`npm test`): 240 Dateien, 2887 Tests grün, 16 übersprungen wie zuvor; `tsc -b` und ESLint ohne Befund. Kein Test ging anders aus als erwartet, auch die mit `processBuilderHost.tsx`.
- Schnittstellendoku `errors.md` nennt beide Formate; Regeln in `core.md` unverändert (§2/§3).

### Decided

- Keine neuen Entscheidungen.

### Open

- Keine.

## 2026-12-10 — §2 umgesetzt: HTTP 500 mit Nutzertext ist nicht `unreachable`

### Discussed

- `failureKind` in `src/core/api/createConnection.ts` gibt für einen numerischen Status ab 500 kein `kind` zurück, wenn `readBackendMessage(error.data)` eine Meldung liefert (nur bei echtem Status, nicht bei `PARSING_ERROR`). Dann gibt es kein `onFailure`, keinen Verbindungstest und kein `kind` am Fehler. `failureKindOfStatus` ist unverändert.
- Test zuerst: drei neue Fälle in `createConnection.test.ts` (500 snake_case, 500 camelCase, 500 mit leerem Nutzertext); die beiden ersten schlugen aus dem erwarteten Grund fehl (`kind: "unreachable"`), danach grün. Der 502 als Gateway-HTML und `FETCH_ERROR` waren schon abgedeckt und bleiben `unreachable`.
- `npm test`: 2890 Tests grün, 16 übersprungen wie zuvor; `tsc -b` und ESLint ohne Befund. Kein bestehender Test ging anders aus.
- Regeln in `core.md`: 4.2 „status from 500 without a user message“, Tabelle „Responsibilities“ und 4.1 („also with a status from 500“) angepasst. Doku angepasst: `errors.md`, `connection.md`, Techdocs `interfaces.md` und `architecture.md`.

### Decided

- Keine neuen Entscheidungen.

### Open

- Keine.

## 2026-12-10 — §3 umgesetzt: Anzeige nach `display_handling`

### Discussed

- `createRequestErrorReporter` (`src/core/errors/requestErrors.ts`): Liefert `backendMessageOf` eine Meldung mit `display`, entscheidet allein `display`; `input.display` des Aufrufers wird übergangen, kein Log. `transient` = Banner mit `autoHideMs: 6000`, `dismissable` = Banner ohne `autoHideMs`, beide mit sofort erfülltem Promise; `permanent` = `modals.alert` mit `rejectedTitle` und Details wie im bisherigen Dialog-Zweig (Promise erfüllt beim Schließen). Die Schwere kommt 1:1 aus `display.severity`. Ohne `display` bleibt alles unverändert.
- Test zuerst: sieben neue Fälle in `requestErrors.test.ts` (drei Verhalten, Details, Vorrang vor `display: "banner"` und vor dem Standarddialog, unverändert ohne `display_handling`); fünf schlugen aus dem erwarteten Grund fehl (kein Banner bzw. Dialog), danach grün.
- `npm test`: 2897 Tests grün, 16 übersprungen wie zuvor; `tsc -b` und ESLint ohne Befund. Kein bestehender Test ging anders aus.
- Regeln in `core.md`: 4.1 um die Abbildung ergänzt, neuer Punkt 1.4, Zeile „Errors the backend reports“ angepasst. Doku: `errors.md` (Tabelle für `display_handling`), Techdocs `interfaces.md` und `architecture.md`.

### Decided

- Keine neuen Entscheidungen.

### Open

- Keine.

## 2026-12-10 — §4 umgesetzt: Patient speichern nach dem neuen Vertrag

### Discussed

- `persistPatient` (`src/plugins/patient/api.ts`) ist `build.mutation<void, PersistRequest>`: eine 2xx-Antwort heißt gespeichert, ein Body spielt keine Rolle; `PersistResult` entfällt. `invalidatesTags` gibt bei einem Fehler `[]` zurück, nach einer Ablehnung wird also nichts neu geladen.
- `usePatientSave`: der eigene `modals.alert`-Zweig und `NotSavedError` entfallen (die Klasse war nur dort lokal in Gebrauch, kein Aufrufer nutzt sie). Jeder Fehler läuft über `reportRequestError(error, { action: "save-patient", … rejectedTitle: t("coreData.saveRejected") })`; `save` wirft den Fehler weiter, das Formular behält die Eingaben. Erfolgsbanner unverändert. Der nun unbenutzte Übersetzungsschlüssel `coreData.details` ist aus den Sprachdateien entfernt.
- Stopp-Prüfung: Mitschnitt `07-new_patient.json` liefert 204, der Replay-Server und `patientStory.test.tsx` antworten leer; nichts erwartet oder liefert eine Ablehnung als 200 mit Body. Systemtests (`tests/implementation/system/`) kommen nicht vor.
- Tests zuerst: Ablehnung in `api.test.ts`, `usePatientSave.test.tsx`, `NewPatientPanel.test.tsx`, `PatientsPage.test.tsx` jetzt als HTTP 500 mit Fehlervertrag (snake_case; Hilfsfunktion `persistRejection` in `patientHost.tsx`); erwartet werden Dialog mit `rejectedTitle` und Backend-Meldung, kein Neuladen, kein Verbindungstest, Formularinhalt bleibt. Die 500-Fälle waren schon vorher grün, weil §2/§3 sie abdecken; rot aus dem erwarteten Grund waren die neuen Fälle „2xx mit Body gilt als gespeichert“ und die Ergebnisform (`data: undefined`), danach grün.
- `npm test`: 2899 Tests grün, 16 übersprungen wie zuvor; `tsc -b` und ESLint ohne Befund. Kein bestehender Test ging anders aus als erwartet.
- Doku: `docs/development/interfaces/plugins/patient/pages.md` und Techdocs `interfaces.md` (Speichern/Ablehnen).

### Decided

- Keine neuen Entscheidungen.

### Open

- Keine.

## 2026-12-10 — §5 Integration

### Discussed

- Gesamtlauf: `npm test` 240 Dateien, 2900 Tests grün, 16 übersprungen (2899 vorher plus ein neuer Test zu Abnahme 1); `tsc -b`, ESLint und `vite build` ohne Fehler (Warnung zur Chunk-Größe wie zuvor). Systemtests (Selenium) nicht ausgeführt: `test:system:replay` scheitert beim Start von Firefox (kein Browser/Treiber in dieser Umgebung).
- Abnahme 1: `requestErrors.test.ts` „shows a plugin endpoint error without display_handling as a dialog with the details, or as a banner on request“ (neu), dazu „changes nothing without display_handling“.
- Abnahme 2: `requestErrors.test.ts`, Gruppe „display_handling of the backend“ (transient, dismissable, permanent, Vorrang vor Banner und Standarddialog).
- Abnahme 3: `requestErrors.test.ts` „shows the backend's message of an error answer as a dialog …“ und „leaves out the details row …“ (camelCase); `backendMessage.test.ts` „reads the camelCase format of the API layer“.
- Abnahme 4: `createConnection.test.ts`, Gruppe „an error answer with a user message“ (500 mit Fehlervertrag: kein `kind`, `onFailure` nicht aufgerufen; 500 ohne Nutzertext: `unreachable` mit Verbindungstest) und „also recognises the status when the answer is no JSON“.
- Abnahme 5: Verhalten über Tests gesichert (`api.test.ts`, `usePatientSave.test.tsx`, `NewPatientPanel.test.tsx`, `PatientsPage.test.tsx`: HTTP 500 mit Fehlervertrag zeigt die Meldung des Backends); gegen das echte Backend nur durch den Owner prüfbar.
- Abnahme 6: Tests decken 1–4 ab; Regeln und Schnittstellendoku geprüft.
- Doku-Korrekturen: `errors.md` (Tabelle Art A: „2xx“ entfernt), Techdocs `architecture.md` (`unreachable` bei Status ab 500 nur ohne Nutzertext) und `interfaces.md` (Arten A und B der Fehlerarten). `core.md`, `connection.md` und die Patient-Doku waren stimmig.
- Nicht Teil dieses Tasks: die Plugins process-manager/process-builder (u. a. `persistForm`, `persistTemplate`) lesen eine Ablehnung noch als 200 mit Body (`userMessage`); `molecular-data` und weitere Plugins laut STORY-029 Kriterien 3/4.
- Release: Version bleibt 2.1.2. Laut Skill löst ein Direktcommit kein Release aus; es folgt, wenn der Owner den Task bestätigt. Einordnung: Der Plan sah Minor vor, der Skill rät im Zweifel zu Patch (Verbesserung der bestehenden Fehleranzeige) – Owner entscheidet.

### Decided

- TASK-149 auf `Awaiting confirmation` gesetzt; STORY-029 bleibt offen (2026-12-10).

### Open

- Abnahme 5 gegen das echte Backend (Owner).
- Release und Stufe (Owner).

## 2026-12-10 — Bestätigung und Release

### Discussed

- Der Owner hat Abnahme 5 gegen das echte Backend geprüft: Doppelte PIZ zeigt „Der Patient wurde nicht gespeichert“ mit der Meldung des Backends und den Details.
- Release-Stufe: Plan sah Minor vor, der SemVer-Skill rät im Zweifel zu Patch.

### Decided

- TASK-149 bestätigt und abgeschlossen (Owner, 2026-12-10).
- Release als Patch: v2.1.3 (Owner, 2026-12-10).
