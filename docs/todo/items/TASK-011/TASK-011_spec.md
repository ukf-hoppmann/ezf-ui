# TASK-011 — Unbehandelte Fehler und Render-Fehler erfassen

## Zweck

Fehler, die niemand abfängt, werden trotzdem geloggt und dem Nutzer gemeldet, und ein abstürzender Bereich reißt nicht die ganze Oberfläche mit. Das ist Art C aus der Spec von TASK-013 (Fehler im Frontend), für die kein Aufrufer `reportError` selbst aufruft.

Entscheidungen: Notizen von STORY-007 („Unbehandelte Fehler“).

## Grundsatz

Alle unbehandelten Fehler laufen zentral über `reportError` (TASK-013): ein Log-Eintrag und ein Hinweis-Dialog mit Fehler-ID, Sitzungs-ID und Kopieren, wie bei jedem anderen Fehler. Error Boundaries loggen nicht selbst; sie füllen nur die Stelle, an der React den kaputten Bereich entfernt hat.

| Weg | Wann | Herkunft | `action` |
|---|---|---|---|
| `onCaughtError` von `createRoot` (React 19) | Render-Fehler, den eine Boundary fängt (die des Core oder eine andere, z. B. im `ModalHost`, TASK-007) | `origin` der `ErrorBoundary` des Core (aus `errorInfo.errorBoundary`), sonst `core` | `render` |
| `window`-Ereignis `error` | Fehler in Event-Handlern, Timern | `core` | `unhandled-error` |
| `window`-Ereignis `unhandledrejection` | Abgelehnte Promises ohne `catch` | `core` | `unhandled-rejection` |
| `onUncaughtError` von `createRoot` | Render-Fehler, den keine Boundary fängt | `core` | `render-uncaught` |
| `onRecoverableError` von `createRoot` | React hat sich selbst erholt | `core` | `render-recovered` |

- Bei `window`-Ereignissen lässt sich das Plugin nicht feststellen; der Stacktrace im Log zeigt den Ort.
- Render-Fehler haben `componentStack` in `data`; `error`-Ereignisse ohne Fehlerobjekt haben `event.message`, Datei und Zeile in `data`.
- Jeder Fehler wird genau einmal gemeldet: Gemeldete Fehlerobjekte werden gemerkt (`WeakSet`), andere Wege überspringen sie.
- `onRecoverableError` loggt nur (Level `warn`), ohne Hinweis: Der Nutzer merkt nichts.
- `onUncaughtError` loggt auf `error`; einen Dialog gibt es nicht mehr, weil React die ganze Oberfläche samt `ModalHost` entfernt hat. Stattdessen schreibt der Handler eine statische Meldung direkt ins DOM von `#root` (ohne React): „Die Anwendung ist abgestürzt. Bitte laden Sie die Seite neu.“, Fehler-ID und Sitzungs-ID. Texte über `i18n.t`, mit deutschem Rückfall. Tritt nur auf, wenn die oberste Boundary selbst oder etwas außerhalb von ihr scheitert.
- Die Standardausgabe des Browsers in der Konsole wird nicht unterdrückt.

Nutzermeldung für alle Wege mit Hinweis: „Ein unerwarteter Fehler ist aufgetreten.“ (`core:errors.unexpected`).

## Schutz vor einer Flut von Hinweisen

Gleiche Hinweise werden nicht zusammengefasst (Notizen von TASK-007). Für unbehandelte Fehler gilt ein einzelner Merker: Solange ein Hinweis „Unerwarteter Fehler“ aus diesen Wegen offen oder eingereiht ist, werden weitere unbehandelte Fehler nur geloggt (`log.error` statt `reportError`). Nach dem Schließen zeigt der nächste wieder einen Hinweis. Beispiel: Fehler → Hinweis und Log; nächster Fehler bei offenem Hinweis → nur Log; nächster Fehler nach dem Schließen → Hinweis und Log. Wer `reportError` selbst aufruft, ist davon nicht betroffen.

## Error Boundary des Core

```tsx
<ErrorBoundary origin="variant-filter">…</ErrorBoundary>
<ErrorBoundary origin="core" variant="app">…</ErrorBoundary>
```

- `origin`: `core` oder Plugin-ID; `onCaughtError` liest sie für die Herkunft des Eintrags. Die Boundary stellt außerdem einen `LoggerOriginProvider` (TASK-009) mit dieser Herkunft für den umschlossenen Bereich bereit.
- Ersatzanzeige an Stelle des Bereichs: „Dieser Bereich konnte nicht angezeigt werden.“ und Button „Erneut versuchen“ (setzt die Boundary zurück und rendert den Bereich neu). Keine IDs; die stehen im Hinweis.
- `variant="app"` für die oberste Boundary: „Die Anwendung konnte nicht angezeigt werden.“ und Button „Neu laden“ (`location.reload()`).
- Die Boundary loggt nicht und öffnet keinen Dialog.

Platzierung:

- Oberste Boundary in `src/app/main.tsx` um alles unterhalb von i18n, Theme und `ModalHost`, mit `origin="core"` und `variant="app"`. `ModalHost` liegt außerhalb, damit der Hinweis auch nach einem Absturz der App erscheint.
- Boundaries je Plugin-Seite setzt die Einbindung der Plugin-Seiten (TASK-005, STORY-004) mit der Plugin-ID; dieser Task liefert nur die Komponente.

## Einbindung

- `createRootErrorHandlers({ i18n, container })` liefert `onCaughtError`, `onUncaughtError` und `onRecoverableError` für `createRoot` in `main.tsx`. `i18n` und `container` (das Element, in das React rendert) braucht die Absturzmeldung für Texte und Ziel.
- `installGlobalErrorHandlers()` registriert die Listener für `error` und `unhandledrejection` auf `window` und gibt eine Funktion zum Entfernen zurück (für Tests). Aufruf in `main.tsx` vor dem ersten Rendern.
- Beide nutzen dieselbe Meldestelle `createUnhandledErrors({ errors, logging })` (Merker für gemeldete Fehler und offenen Hinweis); für Tests lassen sie sich mit einer eigenen Instanz aus `createErrors`, `createLogging` und `createModals` erzeugen (Option `unhandled`).

## Texte (i18n) und Test-IDs

- Im Namespace `core` (de, en, fr) unter `errors`: Ersatzanzeige für Bereich und App, „Erneut versuchen“, „Neu laden“, „Ein unerwarteter Fehler ist aufgetreten.“, Absturzmeldung, „Fehler-ID“, „Sitzungs-ID“ (für die Absturzmeldung).
- Test-IDs (Regel 7): `core.error-fallback`, `core.error-fallback-retry`, `core.error-fallback-reload`, `core.crash-message`.

## Öffentliche API des Core (neu)

`ErrorBoundary`, `createRootErrorHandlers`, `installGlobalErrorHandlers`, Test-IDs in `coreTestIds`.

Code unter `src/core/errors/`. Keine neuen Abhängigkeiten.

## Nicht Teil dieses Tasks

Boundaries je Plugin-Seite einsetzen (TASK-005, STORY-004); Fehler beim Lazy Import schwerer Plugin-Teile gesondert behandeln (kommen als Render-Fehler an der Boundary der Plugin-Seite an, STORY-004).

## Tests und Doku

- Komponententests (Vitest mit Testing Library, `tests/implementation/unit/core/errors/`, `MemorySink`, `createModals`): Render-Fehler in `ErrorBoundary` erzeugt genau einen Eintrag mit der Herkunft der Boundary und `componentStack` sowie genau einen Hinweis; Ersatzanzeige mit „Erneut versuchen“ rendert neu; `variant="app"` mit „Neu laden“; Fehler in einem Bereich lässt einen daneben liegenden Bereich unberührt; `useLogger` innerhalb der Boundary liefert deren Herkunft; Render-Fehler in einer fremden Boundary mit Herkunft `core`.
- Unit: `window`-Ereignisse `error` (mit und ohne Fehlerobjekt) und `unhandledrejection` (in jsdom ausgelöst) je genau ein Eintrag und ein Hinweis; derselbe Fehler auf zwei Wegen nur einmal; weitere Fehler bei offenem Hinweis nur im Log, nach dem Schließen wieder mit Hinweis; `onRecoverableError` nur Log auf `warn`; `onUncaughtError` schreibt die statische Meldung mit Fehler-ID; Entfernen der Listener.
- Doku: `docs/techdocs/architecture.md` beschreibt, welcher Weg welche Fehler erfasst; `interfaces.md` nennt `ErrorBoundary` für Plugins.
