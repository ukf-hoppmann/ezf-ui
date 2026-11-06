# TASK-110 — Fehlgeschlagene Anfragen einheitlich behandeln und loggen

## State

- Goal/Status: Umgesetzt und getestet, Abschlusskriterien 1–4 erfüllt; wartet auf Bestätigung (2026-11-06)
- Next step: Owner bestätigt; optional Prüfung in der App gegen ein echtes Backend (2026-11-06)
- Open:
  - Prüfung in der App gegen ein echtes Backend steht aus (2026-11-06)
  - Ist 401 immer „nicht angemeldet“? Für die Umsetzung ohne Folgen (2026-11-06)
  - Lade-Fehler ohne Log außerhalb der Task (2026-11-06)
- Decided:
  - Antwort mit `userMessage` (2xx oder 4xx): nur Dialog mit Meldung, kein Log; Annahme: Backend hat geloggt (2026-11-06)
  - Fehlerantwort ohne `userMessage`: `reportError` mit Log und Fehler-ID (2026-11-06)
  - 401/407 bleibt `unauthorized`, keine zusätzliche Meldung (2026-11-06)
  - Regel 4.1 im Core-Scope bleibt unverändert (2026-11-06)
  - Hilfe `useReportRequestError(error, input)` mit `rejectedTitle`; Meldung erkennt die interne `backendMessageOf` (2026-11-06)
  - 5xx mit Meldung bleibt Fehler unterwegs (2026-11-06)
  - Keine Variante außerhalb von React, bis ein Nutzer kommt (2026-11-06)
- References: src/core/errors/useReportRequestError.ts, requestErrors.ts, src/core/api/backendMessage.ts; docs/development/interfaces/core/errors.md; docs/development/architecture/core.md; usePatientSave, useFormSave, useCopyEntry, useTemplateSave

State confirmed after entry 2026-11-06 — Umsetzung (dbc01163eba1)

## 2026-11-06 — Abgleich Architektur und Ist-Stand

### Discussed

- Architektur: Regel 4 im Core-Scope (`docs/development/architecture/core.md`) legt die Behandlung schon fest. Fachliche Fehler des Backends (Antwort mit `userMessage`/`detailedMessage`) werden nur als Dialog gezeigt und nicht geloggt. Fehler unterwegs (keine Antwort, 401/407, ab 500, unbrauchbare Antwort) laufen über `reportError`, also ein Log-Eintrag und ein Dialog. Bei `unauthorized` kommt keine zusätzliche Meldung. Laut Verantwortungstabelle ist im `catch` ein bloßes `modals.alert` verboten.
- Zuordnung: Die neue Hilfe gehört in den Core (Regel 2.1: Dienst im Core erweitern), sie braucht kein Fachwissen. Die Plugins rufen sie nur auf. Die Fehlerart erkennt der Core schon: Die Verbindung setzt `kind` am `ConnectionError` (`src/core/api/types.ts`), und `failureKindOfStatus` (`src/core/backend/classifyFailure.ts`) ist die einzige Stelle, die einen Status einordnet.
- Doku: `docs/development/interfaces/core/errors.md` beschreibt die Arten A/B/C und `reportError`, `connection.md` beschreibt die `kind`-Werte. Die neue Hilfe fehlt in beiden Dateien. Sie fehlt auch in der Verantwortungstabelle (Zeile „Failures on the way“) und in der Tabelle „Required on use“ von core.md.
- `reportError` (`src/core/errors/createErrors.ts`) wertet `kind` nicht aus und meldet jeden Fehler, den es bekommt.
- Ist-Stand `useTemplateSave` (process-builder): Ablehnung als Dialog ohne Log, Fehler unterwegs über `reportError`. Allerdings löst auch `unauthorized` einen Fehlerdialog aus. Anders als im Ziel der Task beschrieben, ist der Hook also nicht ganz regelkonform.
- Ist-Stand `usePatientSave` (patient): Ablehnung als Dialog ohne Log, das ist richtig. Im `catch` steht nur `modals.alert` ohne Log, auch bei `unauthorized`. Beim Umstellen muss der eigene `NotSavedError` weiter durchgelassen werden, sonst würde die Ablehnung geloggt.
- Ist-Stand `useFormSave` (process-manager): Ablehnung als Dialog ohne Log, das ist richtig. Im `catch` steht nur `modals.alert` ohne Log, auch bei `unauthorized`.
- Ist-Stand `useCopyEntry` (process-manager): Der Hook lädt nur, es gibt keine Ablehnung. Im `catch` steht nur `modals.alert` ohne Log, auch bei `unauthorized`.
- Tests: Bisher gibt es nur `useFormSave.test.tsx`. Für die anderen drei Hooks und für die neue Hilfe fehlen Tests.
- Ablehnungen erkennen die Plugin-APIs (patient, process-builder) nur bei einer 2xx-Antwort mit Body (`transformResponse`). Eine Antwort mit Fehlerstatus und `userMessage` landet im `catch` und würde nach der Umstellung als Fehler unterwegs geloggt.

### Open

- Name und Form der Core-Hilfe (im Implementierungsplan)
- Antwortet das Backend auch mit Fehlerstatus (z. B. 400) und `userMessage`? Falls ja, muss die Hilfe oder die API das als fachlichen Fehler erkennen.
- Lade-Fehler außerhalb der Task: `useUniqueValues` und die Seiten mit `isError` (z. B. ProcessesPage, EditorPage) zeigen nur einen Hinweis ohne Log. Vermutlich in Ordnung, weil keine Eingaben verloren gehen. Von TASK-110 ist es nicht abgedeckt.

## 2026-11-06 — Fehlerstatus des Backends (400–403)

### Discussed

- Offen vom 2026-11-06 (Fehlerstatus mit `userMessage`) teilweise beantwortet: Laut Owner antwortet das Backend auch mit 400, 401, 402 und 403.
- Heutige Einordnung im Core (`failureKindOfStatus`): 401 ist `unauthorized`, also Abmelden und Login-Seite. 400, 402 und 403 bekommen kein `kind`, der Aufrufer behandelt sie. Nach der geplanten Umstellung würden sie über `reportError` geloggt. Wenn sie eine `userMessage` tragen, wären sie aber fachliche Fehler, die nur angezeigt werden dürfen (Regel 4.1).
- `src_old` behandelt diese Statuscodes nicht gesondert: Nur 401/407 melden ab (`AuthorizationMiddleware`), sonst zeigt der Code `error.error` als Dialog.

### Open

- Tragen die Antworten mit 400/402/403 einen Body mit `userMessage`/`detailedMessage`, wie die 2xx-Ablehnungen?
- Bedeutet 401 immer „nicht angemeldet“, oder kommt 401 auch als fachlicher Fehler mit `userMessage`? (Heute führt jede 401 zum Abmelden.)

## 2026-11-06 — Vorschlag Owner: 4xx loggen, Meldung anzeigen

### Discussed

- Offen vom 2026-11-06 (Tragen 400/402/403 eine `userMessage`? Ist 401 immer „nicht angemeldet“?) bleibt offen. Der Owner weiß es im Moment nicht.
- Vorschlag des Owners: Antworten mit 400, 402 und 403 werden geloggt. Gibt es eine Meldung des Backends, wird sie angezeigt.
- Konflikt mit Regel 4.1 im Core-Scope (`docs/development/architecture/core.md`): Antworten mit `userMessage` werden nur angezeigt und nicht geloggt, weil das Backend sie schon geloggt hat.
- Optionen: A) Die Regel wird enger gefasst. Nur Ablehnungen mit 2xx bleiben ohne Log, jeder 4xx-Status läuft über `reportError`, und eine vorhandene `userMessage` ersetzt im Dialog den allgemeinen Text. Vorteil: Nichts geht verloren, solange unklar ist, ob das Backend loggt. Nachteil: Wenn das Backend loggt, gibt es den Eintrag doppelt. B) Die Regel bleibt, wie sie ist: 4xx mit `userMessage` wird nur angezeigt, 4xx ohne Meldung läuft über `reportError`. Vorteil: keine Regeländerung. Nachteil: Loggt das Backend 4xx nicht, findet der Support nichts. Empfehlung: A, solange die Frage nicht beim Backend-Team geklärt ist. 401 bleibt `unauthorized`, ohne zusätzliche Meldung.

### Open

- Entscheidung zwischen A (Regel 4.1 auf 2xx-Ablehnungen begrenzen, 4xx immer loggen) und B (Regel unverändert)

## 2026-11-06 — Entscheidung: 4xx mit Meldung nur anzeigen

### Discussed

- Offen vom 2026-11-06 (A oder B) beantwortet: Der Owner hat den Vorschlag „4xx immer loggen“ zurückgezogen, das war ein Versehen. Damit gilt B, und Regel 4.1 bleibt unverändert.
- Offen vom 2026-11-06 (Tragen 400/402/403 eine `userMessage`?) für die Umsetzung geklärt: Hat die Antwort eine Meldung, wird sie gezeigt. Hat sie keine, wird der Fehler geloggt. Ob das Backend eine bestimmte Antwort wirklich mitschickt, muss nicht vorher feststehen.
- Folge für die Umsetzung: Heute erkennen die Plugin-APIs eine Meldung nur in einer 2xx-Antwort (`transformResponse`). Die Core-Hilfe muss deshalb auch im Body einer Fehlerantwort (400, 402, 403 …) nach `userMessage`/`detailedMessage` suchen.

### Decided

- Antwort mit `userMessage` (2xx oder 4xx): nur ein Dialog mit der Meldung des Backends und `detailedMessage` als Detail, kein Log-Eintrag. Wir nehmen an, dass das Backend sie geloggt hat (Regel 4.1 unverändert).
- Fehlerantwort ohne `userMessage`: über `reportError` mit Log-Eintrag, Fehler-ID und allgemeinem Text.
- 401/407 bleibt `unauthorized`: Abmelden und Login-Seite, keine zusätzliche Meldung.

### Open

- Ist 401 immer „nicht angemeldet“? Bleibt offen, ändert an der Umsetzung aber nichts.

## 2026-11-06 — Name und Form der Core-Hilfe

### Discussed

- Offen vom 2026-11-06 (Name und Form der Core-Hilfe) mit dem Implementierungsplan beantwortet.
- Erkennen der Meldung: Eine interne Funktion `backendMessageOf` in `src/core/api/` liest `userMessage`/`detailedMessage` aus dem Body einer Fehlerantwort ohne `kind`. Die Logik steckt in einer reinen Funktion `createRequestErrorReporter({ reportError, modals })` in `src/core/errors/requestErrors.ts`. Beide werden nicht exportiert.
- Variante außerhalb von React (analog zu `errors.forOrigin`): Alle vier Nutzer sind Hooks, deshalb wird sie jetzt nicht gebraucht. Sie wäre billig, weil die Logik als reine Funktion vorliegt. Die erste Begründung „Migrationsregel 3.2“ war ungenau, denn die Regel betrifft Erweiterungsmechanismen. Der eigentliche Grund ist: nichts bauen, was niemand nutzt.

### Decided

- Öffentliche Hilfe: `useReportRequestError(): ReportRequestError` mit `(error: unknown, input: ReportRequestErrorInput) => Promise<void>`. `ReportRequestErrorInput` erweitert `ReportErrorInput` um `rejectedTitle?: Text`.
- Verhalten: Bei `unauthorized` passiert nichts. Fehler ohne `kind` mit `userMessage` zeigen einen Dialog mit der Meldung, ohne Log. Alles andere geht an `reportError`. 5xx mit Meldung bleibt ein Fehler unterwegs (Regel 4.2).
- Keine Variante außerhalb von React, bis es einen Nutzer dafür gibt.

## 2026-11-06 — Umsetzung

### Discussed

- Der Owner hat den Plan freigegeben: §1 Core-Hilfe, §2 useTemplateSave, §3 useFormSave und useCopyEntry, §4 usePatientSave, §5 Gesamtprüfung. Umgesetzt im Worktree `worktree-TASK-110`.
- §1: `useReportRequestError` (`src/core/errors/useReportRequestError.ts`), Logik in `requestErrors.ts`, Erkennung der Meldung in `src/core/api/backendMessage.ts`, Text `requestErrors.details` (de/en/fr). Doku angepasst: `errors.md`, `connection.md`, Katalog `interfaces/core.md`, Index `interfaces.md`, Verantwortungstabelle und „Required on use“ in `architecture/core.md`.
- §2–§4: Die vier Hooks rufen im `catch` die Hilfe auf. Bei `usePatientSave` wird `NotSavedError` weiter durchgereicht. Bei `useCopyEntry` gilt „Backend liefert kein Formular“ als unbrauchbare Antwort und wird geloggt. Die Plugin-Doku (`editor.md`, `process-manager/pages.md`, `patient/pages.md`) ist nachgezogen.
- Tests: neu sind `backendMessage.test.ts`, `requestErrors.test.ts`, `useCopyEntry.test.tsx` und `usePatientSave.test.tsx`. Erweitert wurden `useFormSave.test.tsx` und `processBuilderEditor.test.tsx`, jeweils mit Ablehnung, 403 mit Meldung, 401, 500 und 400 ohne Body. Abweichung vom Plan: Für useTemplateSave wurde der bestehende Integrationstest erweitert statt einer neuen Unit-Testdatei. Zwei bestehende Patienten-Tests erwarten den Text jetzt als Meldung statt als Titel.
- Gesamtprüfung: Lint und Typecheck sind sauber. Mit `--maxWorkers=2` laufen alle Tests grün (2011 Unit, 506 Integration). Im normalen `npm test` fielen je Lauf zwischen 1 und 41 Integrationstests aus, jedes Mal andere und auch nicht berührte, alle wegen Zeitüberschreitung. Der Rechner hatte Load 26 (lokaler llama-server, VM). Einzeln laufen die Dateien grün.
- Nicht geprüft: Verhalten in der laufenden App gegen ein echtes Backend (403 mit Meldung, Verbindungsverlust, Abmelden).

### Open

- Prüfung in der App gegen ein echtes Backend steht aus
