# NEW-backend-fehleranzeige — Fehleranzeige auf `display_handling` des Backends umstellen

## State

- Goal/Status: Planung abgeschlossen, Spec aktuell; bereit zur Umsetzung (2026-12-10)
- Next step: Umsetzungsplan nach der Spec erstellen und dem Owner vorlegen (2026-12-10)
- Open:
  - Keine (2026-12-10)
- Decided:
  - Das Frontend richtet sich nach dem Backend und liest beide Formate: `PluginEndpointError` (snake_case) und das alte `ApiError` der API-Schicht (camelCase) (2026-12-10)
  - Mit `display_handling` entscheidet immer das Backend über die Anzeige; ohne gilt die heutige Anzeige (2026-12-10)
  - Das Frontend übersetzt nichts; Backend-Texte werden unverändert angezeigt, Lokalisierung ist Sache des Backends (2026-12-10)
  - Technische Details bleiben wie bisher (2026-12-10)
  - Abbildung: `transient` = Banner mit Zeitablauf, `dismissable` = Banner mit X, `permanent` = Dialog (2026-12-10)
  - HTTP 500 mit Fehlervertrag im Body ist ein normaler Backend-Fehler ohne Verbindungstest; 500 ohne diesen Body bleibt `unreachable` (2026-12-10)
  - Backend- und UI-Fehler laufen über dieselben Bausteine des Core (Banner, Dialog); das Backend nutzt sie über `display_handling` (2026-12-10)
- References: Spec NEW-backend-fehleranzeige_spec.md; `STORY-029`; `src/core/api/backendMessage.ts`; `src/core/errors/requestErrors.ts`; `src/core/backend/classifyFailure.ts`; `src/core/banners/types.ts`; `src/core/modals/types.ts`; `src/plugins/patient/api.ts`

State confirmed after entry 2026-12-10 — Planung: `permanent` und HTTP 500 (430f7c1f902b)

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
