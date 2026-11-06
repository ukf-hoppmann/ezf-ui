# TASK-111 — Wiederverwendbare Anzeige für Laden, Fehler und Hinweise einer Seite

## State

- Goal/Status: in Klärung; Fehler laufen über den Core, die Komponente zeigt Laden und den Platzhalter nach einem Lade-Fehler (2026-11-06)
- Next step: Owner klärt, wie die Seite einen Lade-Fehler an den Core meldet (2026-11-06)
- Open:
  - Lade-Fehler an den Core über `useReportRequestError` mit Banner statt Modal? (2026-11-06)
  - Hinweise (kein Patient, Formular unbekannt) in der Komponente? (2026-11-06)
  - Titel, Ziel und Abschlusskriterien anpassen (2026-11-06)
- Decided:
  - Die Komponente zeigt keine Fehlertexte, Fehler meldet der Core (2026-11-06)
  - Lade-Fehler: Banner (Ereignis, error) mit Log; nichts zusätzlich bei unreachable und unauthorized; Meldung des Backends ohne Log (2026-11-06)
  - Fläche nach einem Lade-Fehler: nur Platzhalter mit „Erneut versuchen“ (2026-11-06)
  - Texte: Grundtexte im Namespace `shared`, vom Core angemeldet; jeder Text per Prop überschreibbar (2026-11-06)
  - Doku für Wiederverwendung: Schnittstellen-Doku, Katalog, Verantwortungstabelle, Required on use (2026-11-06)
- References: src/plugins/process-manager/ProcessView.tsx, pages/ProcessesPage.tsx, pages/ProcessOverviewPage.tsx; src/plugins/patient/RequirePatient.tsx; src/plugins/process-builder/pages/EditorPage.tsx; src/core/errors/requestErrors.ts; docs/development/architecture/core.md (Regeln 1, 4, 5); docs/development/architecture/shared.md

State confirmed after entry 2026-11-06 — Bereinigung der Notizen (51d724a58682)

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
