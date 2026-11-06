# TASK-111 — Wiederverwendbare Ladeanzeige einer Seite; Lade-Fehler über den Core

## State

- Goal/Status: Umsetzung fertig im Worktree-Branch, Lint, Typecheck und alle Tests grün; wartet auf Bestätigung (2026-11-06)
- Next step: Ergebnis prüfen und zusammenführen; Verhalten in der App ansehen (2026-11-06)
- Open:
  - keine (2026-11-06)
- Decided:
  - Die Komponente zeigt keine Fehlertexte, Fehler meldet der Core (2026-11-06)
  - Lade-Fehler: Banner (Ereignis, error, 6 s) mit Log über `useReportRequestError` mit `display: "banner"`; nichts bei unreachable und unauthorized; Meldung des Backends ohne Log (2026-11-06)
  - `LoadingState` in `src/shared`: `loading` und `failed`; Hinweise bleiben Seiteninhalt (2026-11-06)
  - Texte: Namespace `shared`, vom Core angemeldet; jeder Text per Prop überschreibbar (2026-11-06)
  - Seitenspezifische Ladetexte bleiben als `text`-Prop, nur Fehlertexte wurden zu Banner-Texten (2026-11-06)
  - 5xx und keine Antwort (`unreachable`) zeigen bewusst kein eigenes Banner (2026-11-06)
- References: src/core/errors/requestErrors.ts; src/shared/loading/LoadingState.tsx; src/plugins/process-manager (ProcessView, pages); src/plugins/patient/RequirePatient.tsx; src/plugins/process-builder/pages/EditorPage.tsx; src/plugins/example/pages/OverviewPage.tsx; docs/development/interfaces/shared/loading.md

State confirmed after entry 2026-11-06 — Umsetzung (Session im Worktree) (5ddac7c6a82e)

## 2026-11-06 — Bestandsaufnahme

### Discussed

- process-manager: Zwei eigene `Notice`-Boxen (`ProcessView.tsx`, `ProcessOverviewPage.tsx`) und eine dritte Variante in `ProcessesPage.tsx`. Laden ist ein Spinner mit Text, ein Lade-Fehler ein Text mit „Erneut versuchen“. Dazu kommen Hinweise: empty, unknownProcess, unknownTemplate, unknownForm, noForms, noTemplate. Alles schlichter Text in einer Box mit Test-ID.
- patient: `RequirePatient` zeigt loading als Spinner mit Text, die übrigen Zustände (keiner gewählt, nicht gefunden, Fehler) mit Titel und optionalem Hinweis, schlichter Text, ohne „Erneut versuchen“.
- process-builder: `EditorPage` zeigt einen Lade-Fehler als `Alert` mit Retry-Knopf, unknownTemplate als `Alert` „warning“ und Laden als Spinner mit Text.
- example: Die Backend-Version zeigt beim Laden und bei einem Fehler nur einen Text in der Zeile.
- Nicht betroffen: `TemplateMenu` (Hinweis als deaktivierter Menüeintrag) und die Suche in `PatientField`, weil das Menüeinträge sind und keine Flächen einer Seite.
- Core: `LoadingIndicator` (zentrierter Spinner, solange der Code einer Seite nachgeladen wird), `NavigationNotice` (`Alert` „info“ für Seite nicht gefunden, Plugin aus, keine Einträge) und der Fallback von `ErrorBoundary` (abgestürzter Bereich).
- Shared-Schicht: noch keine eigenen UI-Texte und kein i18n-Namespace. Regel 1.3 im Shared-Scope verlangt eigene Texte in de/en/fr, Farben aus dem Theme und Test-IDs vom Besitzer. Shared darf `core` nicht importieren (Regel 1.2).
- Kein Lade-Fehler wird heute geloggt.

## 2026-11-06 — Fehler laufen zentral über den Core

### Discussed

- Sicht des Owners: Der Core behandelt Fehler zentral und stellt die Interaktion mit dem Nutzer bereit. Schwere Fälle, die nicht übersehen werden dürfen, sind Modals, reine Infos sind Banner. Das ist umgesetzt (`reportError`, `useReportRequestError`, `modals`, `banners`, Verbindungsüberwachung). Was wirklich fehlt, ist die Ladeanzeige.
- Abgleich mit dem Code: Für Speichern stimmt das seit TASK-110. Lade-Fehler laufen heute an diesem Weg vorbei: Die Plugins zeigen sie nur als eigenen Text in der Seite, ohne Log und ohne Modal oder Banner des Core. Das widerspricht Core-Regel 4.2; es ist keine Lücke im Core, sondern eine Umgehung durch die Plugins.
- Hinweise wie „kein Patient gewählt“ oder „Formular unbekannt“ sind keine Fehler, sondern Inhalt der Seite.

### Decided

- Die Komponente zeigt keine Fehlertexte. Fehler meldet der Core.

## 2026-11-06 — Lade-Fehler: Banner oder Modal

### Discussed

- Option A, Banner mit Log: rotes Banner als Ereignis, das sich selbst schließt; in der Fläche „Erneut versuchen“. Passt zu Core-Regel 1.1, weil nichts verloren geht und die leere Fläche nicht zu übersehen ist. Die Fehler-ID steht nur im Log.
- Option B, Modal mit Log: Dialog zum Wegklicken mit Fehler-ID. Passt nur bedingt zu Core-Regel 1.1, weil der Nutzer nichts verlieren kann.
- In beiden Fällen gleich: `unreachable` bekommt nichts zusätzlich (dafür gibt es das Banner der Verbindungsüberwachung), `unauthorized` nichts (Login-Seite), eine Meldung des Backends wird gezeigt und nicht geloggt.
- Empfehlung: A.

### Decided

- A: Lade-Fehler gehen an den Core und erscheinen als Banner (Ereignis, Schweregrad error, schließt sich selbst) mit Log-Eintrag. `unreachable` und `unauthorized` bekommen nichts zusätzlich; eine Meldung des Backends erscheint im Banner ohne Log.
- Die Fläche der Seite zeigt nach einem Lade-Fehler nur einen Platzhalter mit „Erneut versuchen“ (Core-Regel 5.1 erlaubt den Knopf) und keinen eigenen Fehlertext.

## 2026-11-06 — Texte der Shared-Schicht

### Discussed

- Frage: Woher kommen die Standardtexte der Komponente (z. B. „Wird geladen …“, „Erneut versuchen“)? Die Shared-Schicht hat bisher keinen eigenen Namespace.
- Option A, Namespace `shared`: `src/shared/locales/{de,en,fr}.json`, der Core meldet sie beim Start an. Passt zu Core-Regel 6.1 und Shared-Regel 1.3 und ist für künftige Bausteine nutzbar.
- Option B, Texte im Code (wie die ag-grid-Texte): verletzt Core-Regel 6.1.
- Option C, keine eigenen Texte, alles vom Aufrufer: verletzt Shared-Regel 1.3.
- Empfehlung: A.

### Decided

- A mit Erweiterung des Owners: Die Grundtexte liegen im Namespace `shared`, den der Core beim Start anmeldet. Jeder Text lässt sich als Prop überschreiben, damit der Aufrufer eigene Texte mitgeben kann (z. B. „Prozessbaum wird geladen …“).
- Die Shared-Architektur bekommt einen Satz zum Namespace `shared`; der Wortlaut kommt mit dem Plan.

## 2026-11-06 — Doku für die Wiederverwendung

### Discussed

- Wunsch des Owners: Am Ende muss in den development docs beschrieben sein, wie die Komponente benutzt wird, damit sie künftig wiederverwendet statt neu gebaut wird.

### Decided

- Zur Task gehören eine Schnittstellen-Doku unter `docs/development/interfaces/shared/`, eine Zeile im Katalog `interfaces/shared.md`, eine Zeile in der Verantwortungstabelle von `architecture/shared.md` und ein Eintrag in „Required on use“ (z. B. für `CircularProgress`), damit der Hook vor neuem Code auf die Komponente verweist.

## 2026-11-06 — Bereinigung der Notizen

### Discussed

- Auf Wunsch des Owners wurden die Einträge entfernt, die auf der falschen Annahme beruhten, Lade-Fehler würden in der Seite angezeigt: ein roter `Alert`-Kasten in der Komponente, die Umstellung von `NavigationNotice` und `ErrorBoundary` auf die Komponente und eine eigene Task zum Loggen. Diese Entscheidungen gelten nicht mehr.
- Titel, Ziel und Abschlusskriterien der Task enthalten noch Teile dieser Annahme und werden nach der Klärung angepasst.

### Open

- Wie meldet die Seite einen Lade-Fehler an den Core: über das bestehende `useReportRequestError` mit Banner statt Modal?
- Gehören Hinweise (kein Patient, Formular unbekannt) in die Komponente?
- Titel, Ziel und Abschlusskriterien anpassen

## 2026-11-06 — Lade-Fehler über useReportRequestError

### Discussed

- Offen vom 2026-11-06 (Wie meldet die Seite einen Lade-Fehler an den Core?) beantwortet.
- Es braucht keinen neuen Hook. `useReportRequestError` (TASK-110) entscheidet schon, was mit dem Fehler eines Requests passiert; heute zeigt es immer ein Modal, weil es für das Speichern gebaut wurde. Für Lade-Fehler weicht es nur in zwei Punkten ab: Banner statt Modal und nichts bei `unreachable`, weil die Verbindungsüberwachung dafür schon ihr Banner zeigt. Nach Core-Regel 2.1 wird der bestehende Dienst erweitert.

### Decided

- `useReportRequestError` wird erweitert: Der Aufrufer wählt die Anzeige (z. B. `display: "banner"`; Standard bleibt das Modal). Mit Banner: Banner als Ereignis (error) mit Log; nichts bei `unauthorized` und `unreachable`; eine Meldung des Backends erscheint im Banner ohne Log. Die Seite ruft es auf, sobald ihr Laden fehlschlägt. Name und Form der Angabe kommen mit dem Plan.

### Open

- Gehören Hinweise (kein Patient, Formular unbekannt) in die Komponente?

## 2026-11-06 — Hinweise bleiben Seiteninhalt

### Discussed

- Offen vom 2026-11-06 (Gehören Hinweise in die Komponente?) beantwortet.
- Option A, Hinweis als dritter Zustand: einheitlicher Look, die eigenen Notice-Boxen fallen ganz weg. Nachteil: Die Komponente wird zum Sammelbecken für Inhalte, die mit Laden nichts zu tun haben.
- Option B, Hinweise bleiben Seiteninhalt: Die Komponente bleibt klein und deckt genau ab, was fehlt. Die Hinweise sind sehr verschieden (mit Titel, mit Liste daneben, mit Suchhinweis). Nachteil: etwas gleichartiger Code bleibt in den Plugins.
- Empfehlung: B.

### Decided

- B: Hinweise (kein Patient, Formular unbekannt, noch keine Prozesse, keine Vorlage gewählt) bleiben Inhalt der jeweiligen Seite. Die Komponente zeigt nur zwei Zustände: Laden (Spinner mit Text) und den Platzhalter mit „Erneut versuchen“ nach einem Lade-Fehler.
- Titel, Ziel und Abschlusskriterien werden darauf angepasst (Ladeanzeige und Platzhalter, Erweiterung von `useReportRequestError`, Doku).

## 2026-11-06 — Plan freigegeben

### Discussed

- Der Owner hat den Implementierungsplan mit sieben Abschnitten freigegeben: §1 `useReportRequestError` mit `display: "banner"`, §2 Namespace `shared` und `LoadingState`, §3 process-manager, §4 process-builder, §5 patient, §6 example, §7 Gesamtprüfung. Freigegeben sind auch die Regeländerungen: Core-Regel 4.3 mit der Tabellenzeile „Failures on the way“, in `shared.md` die neue Verantwortungszeile, Regel 1.5 (Namespace `shared`) und „Required on use“ für `LoadingState` und `CircularProgress`.
- Festgelegt im Plan: Banner als Ereignis `error`, schließt sich nach 6 s. Die Seite meldet den Fehler per `useEffect` dort, wo der Platzhalter steht, nicht im Lade-Hook. `useNodeForm`, `useProcessSelection` und `CurrentPatient` geben bei einem Request-Fehler das Fehlerobjekt und `retry` mit. „Mehrere Patienten mit dieser PIZ“ behält seinen Text.
- Umsetzung auf Wunsch des Owners in einer neuen Session mit Sonnet.

### Decided

- Plan freigegeben; Umsetzung in einer eigenen Session (Sonnet).

## 2026-11-06 — Umsetzung (Session im Worktree)

### Discussed

- §1 Core: display banner in createRequestErrorReporter (zusätzlich banners und logger), Tests, Doku errors.md, Core-Regel 4.3 und Zeile Failures on the way
- §2 Shared: LoadingState, Namespace shared (initI18n meldet ihn an), Tests, Doku loading.md, Katalog, Index, shared.md (Zeile, Regel 1.5, Required on use)
- §3 process-manager: ProcessView, ProcessesPage, ProcessOverviewPage; useNodeForm und useProcessSelection geben error mit; page.retry entfernt
- §4 process-builder EditorPage; notice.retry entfernt
- §5 patient: CurrentPatient bekommt error und retry beim Request-Fehler (bei mehreren Patienten weder noch); RequirePatient mit LoadingState, neue Test-ID requirePatientRetry
- §6 example: Backend-Version mit LoadingState und Banner; Text backendVersion.loading entfällt (Standardtext von shared)
- §7 Techdocs architecture.md und interfaces.md angepasst

### Decided

- Abweichung: spezifische Ladetexte der Seiten (z. B. page.loading) bleiben als text-Prop; nur Fehlertexte wurden zu Banner-Texten
- Abweichung: das Banner bei Status 5xx und ohne Antwort entfällt bewusst (kind unreachable: nichts, die Verbindungsüberwachung warnt); Tests für das Banner nutzen daher 404
- CurrentPatient: status error mit optionalen Feldern error und retry statt zweier Zustände
