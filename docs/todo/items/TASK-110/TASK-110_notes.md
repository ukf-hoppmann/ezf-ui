# TASK-110 — Fehlgeschlagene Anfragen einheitlich behandeln und loggen

## State

- Goal/Status: Abgleich erledigt: Regel steht schon in der Architektur; es fehlen Core-Hilfe, Umstellung der vier Hooks, Tests und die Doku der Hilfe (2026-11-06)
- Next step: Implementierungsplan entwerfen und Name und Form der Hilfe festlegen (2026-11-06)
- Open:
  - Name und Form der Core-Hilfe (2026-11-06)
  - Fehlerstatus mit `userMessage` vom Backend möglich? (2026-11-06)
  - Lade-Fehler ohne Log außerhalb der Task (2026-11-06)
- Decided:
  - Noch nichts entschieden (2026-11-06)
- References: docs/development/architecture/core.md (Regel 4), docs/development/interfaces/core/errors.md, connection.md; usePatientSave, useFormSave, useCopyEntry, useTemplateSave

State confirmed after entry 2026-11-06 — Abgleich Architektur und Ist-Stand (bb9abdc3a2c8)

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
