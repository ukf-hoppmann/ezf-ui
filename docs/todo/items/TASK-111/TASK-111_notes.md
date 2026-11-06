# TASK-111 — Wiederverwendbare Anzeige für Laden, Fehler und Hinweise einer Seite

## State

- Goal/Status: Klärung läuft nach neuer Bewertung; Lade-Fehler als Banner über den Core entschieden (2026-11-06)
- Next step: Owner entscheidet, ob der Core-Hook für Lade-Fehler in TASK-111 kommt (2026-11-06)
- Open:
  - Core-Hook für Lade-Fehler: in TASK-111 oder eigene Task? (2026-11-06)
  - Hinweise noch in der Komponente? (2026-11-06)
  - Neue Bewertung von Thema 4 (Core-Anzeigen) (2026-11-06)
- Decided:
  - Lade-Fehler: Banner (Ereignis, error) mit Log über den Core; nichts zusätzlich bei unreachable und unauthorized; Meldung des Backends ohne Log (2026-11-06)
  - Fläche nach einem Lade-Fehler: nur Platzhalter mit „Erneut versuchen“, kein eigener Fehlertext (2026-11-06)
  - Texte: Grundtexte im Namespace `shared`, vom Core angemeldet; jeder Text per Prop überschreibbar (2026-11-06)
  - Doku für Wiederverwendung: Schnittstellen-Doku, Katalog, Verantwortungstabelle, Required on use (2026-11-06)
- References: src/plugins/process-manager/ProcessView.tsx, pages/ProcessesPage.tsx, pages/ProcessOverviewPage.tsx; src/plugins/patient/RequirePatient.tsx; src/plugins/process-builder/pages/EditorPage.tsx; src/core/navigation/NavigationNotice.tsx; src/core/errors/ErrorBoundary.tsx; src/core/errors/requestErrors.ts; docs/development/architecture/core.md (Regeln 1, 4, 5); docs/development/architecture/shared.md

State confirmed after entry 2026-11-06 — Lade-Fehler: Banner oder Modal (19a681e631c0)

## 2026-11-06 — Bestandsaufnahme und Themenplan

### Discussed

- Themenplan, ein Thema nach dem anderen: 1) Umfang: nur Laden und Fehler oder auch Hinweise wie „leer“ und „unbekannt“; 2) Aussehen: MUI-`Alert` oder schlichter Text; 3) eigene Texte der Shared-Schicht; 4) ob der Core seine eigenen Anzeigen mit umstellt; 5) Loggen von Lade-Fehlern; 6) Name und Props (im Implementierungsplan).
- process-manager: Zwei eigene `Notice`-Boxen (`ProcessView.tsx`, `ProcessOverviewPage.tsx`) und eine dritte Variante in `ProcessesPage.tsx`. Laden ist ein Spinner mit Text, Fehler ein Text mit „Erneut versuchen“. Dazu kommen Hinweise: empty, unknownProcess, unknownTemplate, unknownForm, noForms, noTemplate. Alles schlichter Text in einer Box mit Test-ID.
- patient: `RequirePatient` zeigt loading als Spinner mit Text, die übrigen Zustände (keiner gewählt, nicht gefunden, Fehler) mit Titel und optionalem Hinweis, schlichter Text, ohne „Erneut versuchen“.
- process-builder: `EditorPage` zeigt Fehler als `Alert` mit Retry-Knopf, unknownTemplate als `Alert` „warning“ und Laden als Spinner mit Text.
- example: Die Backend-Version zeigt beim Laden und bei einem Fehler nur einen Text in der Zeile. Das ist keine Fläche der Seite.
- Nicht gemeint sind `TemplateMenu` (Hinweis als deaktivierter Menüeintrag) und die Suche in `PatientField`: Das sind Menüeinträge, keine Flächen einer Seite.
- Core hat schon eigene, ähnliche Anzeigen: `LoadingIndicator` (Seite wird geladen), `NavigationNotice` (`Alert` „info“) und den Fallback von `ErrorBoundary` (`Alert` mit Retry). Damit gibt es heute zwei Looks: schlichter Text (process-manager, patient) und `Alert` (process-builder, core).
- Shared-Schicht: Sie hat noch keine eigenen UI-Texte und keinen i18n-Namespace. `DataTable` nimmt nur die fertigen Texte von ag-grid. Regel 1.3 im Shared-Scope verlangt eigene Texte in de/en/fr, Farben aus dem Theme und Test-IDs vom Besitzer. Shared darf `core` nicht importieren (Regel 1.2), kann also weder loggen noch `reportError` nutzen.
- Loggen: Kein Lade-Fehler wird heute geloggt (siehe TASK-110, offener Punkt). TASK-111 regelt laut Ziel nur die Anzeige.

### Open

- Thema 1: Umfang (nur Laden/Fehler oder auch Hinweise)
- Thema 2: Aussehen
- Thema 3: Texte der Shared-Schicht
- Thema 4: Core-Anzeigen mit umstellen?
- Thema 5: Loggen von Lade-Fehlern (in dieser Task oder eigene Task)

## 2026-11-06 — Thema 1: Umfang

### Discussed

- Frage: Deckt die Komponente nur Laden und Fehler ab, oder auch die Hinweise an derselben Stelle (leer, unbekannt, kein Patient gewählt)?
- Option A, mit Hinweisen: Alle eigenen Notice-Boxen fallen weg, und es gibt einen Look für alle Zustände einer Fläche. Nachteil: etwas mehr Umfang als im ursprünglichen Ziel.
- Option B, nur Laden und Fehler: genau der ursprüngliche Umfang. Nachteil: Die Notice-Boxen bleiben für die Hinweise in jedem Plugin stehen, die Doppelung ist also nur zum Teil beseitigt.
- Empfehlung: A.

### Decided

- A: Die Komponente zeigt Laden, Fehler (mit optionalem „Erneut versuchen“) und Hinweise (Titel und/oder Text). Grund: Sonst bliebe für die Hinweise in jedem Plugin eine eigene Box. Ziel und Abschlusskriterien werden auf „Laden, Fehler und Hinweise“ angepasst (vom Owner freigegeben).

## 2026-11-06 — Thema 2: Aussehen

### Discussed

- Frage: Wie sehen Fehler und Hinweise aus? Laden bleibt in jedem Fall Spinner mit Text. Mockup beider Varianten mit Texten aus der App gezeigt.
- Option A, `Alert`: Fehler als roter Kasten mit Symbol, „Erneut versuchen“ im Kasten; Hinweis als blauer Kasten, optional mit Titel. Vorteil: Fehler und Hinweis auf einen Blick unterscheidbar, gleicher Look wie die Anzeigen des Core (NavigationNotice, Fallback von ErrorBoundary). Nachteil: auffälliger.
- Option B, schlichter Text: Text mit umrandetem Knopf, Hinweis optional mit größerem Titel. Vorteil: ruhiger, weniger Platz. Nachteil: Fehler und Hinweis sehen fast gleich aus, weicht vom Core ab.
- Empfehlung: A.

### Decided

- A: Fehler und Hinweise als `Alert`, Laden als Spinner mit Text. Die Farbe hängt an der Art (Fehler: error, Hinweis: info), nicht an der Wahl des Plugins. Farben kommen aus dem Theme. Folge: „Vorlage unbekannt“ im process-builder wird von warning zu info. Grund: ein einheitlicher Look in der ganzen App, gleich wie die Anzeigen des Core.

## 2026-11-06 — Thema 3: Texte der Shared-Schicht

### Discussed

- Frage: Woher kommen die Standardtexte der Komponente (z. B. „Wird geladen …“, „Konnte nicht geladen werden.“, „Erneut versuchen“)? Die Shared-Schicht hat bisher keinen eigenen Namespace.
- Option A, Namespace `shared`: `src/shared/locales/{de,en,fr}.json`, der Core meldet sie beim Start an. Passt zu Core-Regel 6.1 und Shared-Regel 1.3 und ist für künftige Bausteine nutzbar. Kleine Änderung in `initI18n`.
- Option B, Texte im Code (wie die ag-grid-Texte): verletzt Core-Regel 6.1.
- Option C, keine eigenen Texte, alles vom Aufrufer: verletzt Shared-Regel 1.3 und Abschlusskriterium 1.
- Empfehlung: A.

### Decided

- A mit Erweiterung des Owners: Die Grundtexte der Komponente liegen im Namespace `shared` (`src/shared/locales/{de,en,fr}.json`), den der Core beim Start anmeldet. Jeder Text lässt sich zusätzlich als Prop überschreiben, damit der Aufrufer eigene, nicht standardmäßige Texte mitgeben kann (z. B. „Der Prozessbaum konnte nicht geladen werden.“).
- Folge: Die Shared-Architektur bekommt einen Satz zum Namespace `shared`; der Wortlaut kommt mit dem Plan. Die Plugin-Texte für „Erneut versuchen“ (`page.retry`, `notice.retry`) können entfallen.

## 2026-11-06 — Thema 4: Core-Anzeigen

### Discussed

- Frage: Nutzt der Core die Komponente auch für seine eigenen Anzeigen (NavigationNotice, Fallback von ErrorBoundary, LoadingIndicator)?
- Option A, alle drei: nur eine Lösung in der App. Die Komponente braucht dafür einen frei beschrifteten Knopf und einen zentrierten Ladezustand ohne Text. Nachteil: Beim kurzen Nachladen einer Seite würde ein Text flackern.
- Option B, die zwei Alerts (NavigationNotice und Fallback von ErrorBoundary): ein Baustein für alle Fehler und Hinweise; der Spinner beim Nachladen bleibt dezent. Die Komponente braucht dafür einen frei beschrifteten Knopf.
- Option C, der Core bleibt, wie er ist: kleinster Umfang, aber zwei parallele Lösungen; Regel 12 wäre im Core nicht eingehalten.
- Empfehlung: B.

### Decided

- B: `NavigationNotice` und der Fallback von `ErrorBoundary` nutzen die Komponente; `LoadingIndicator` bleibt, wie er ist. Grund: Fehler und Hinweise kommen überall aus einem Baustein, das kurze Nachladen einer Seite ist ein anderer Fall.
- Folge: Die Komponente bekommt statt nur „Erneut versuchen“ einen allgemeinen Knopf mit eigener Beschriftung (für „Zur Startseite“ und „Neu laden“); „Erneut versuchen“ bleibt der Standardtext. Abschlusskriterium 2 wird um die beiden Core-Anzeigen ergänzt.

## 2026-11-06 — Thema 5: Loggen; Doku für die Wiederverwendung; Doppelung?

### Discussed

- Thema 5, Sicht des Owners: Das Loggen ist unabhängig von der Anzeige. Die Komponente bzw. der Hook, der den Fehler hat, loggt und zeigt den Fehler an. TASK-111 regelt nur die Darstellung.
- Ist das Loggen im Core schon geregelt? Zum Teil. `useLogger` gibt es, und Regel 4.2 im Core-Scope schickt Fehler unterwegs an `reportError` (Log und Dialog). Für einen Lade-Fehler, der in der Seite angezeigt wird, will man aber keinen Dialog, denn es geht nichts verloren (Core-Regel 1.1). Für „loggen ohne Dialog, Anzeige in der Seite“ gibt es keine Regel und keine Hilfe; deshalb loggt heute keine Seite ihre Lade-Fehler.
- Doppeln wir die Fehleranzeige? Nein. Geregelt sind nur Dialoge und Banner (Core-Regel 1, `errors.md` Arten A/B/C). Für Anzeigen innerhalb einer Seite gibt es keine Regel und keinen öffentlichen Baustein: `NavigationNotice` und der Fallback von `ErrorBoundary` sind intern im Core, `ErrorBoundary` selbst ist nur für abgestürzte Bereiche. Deshalb hat jedes Plugin eigene Boxen gebaut. Die Task schließt diese Lücke; die zwei Core-Anzeigen werden Nutzer der Komponente (Thema 4). `RequirePatient` bleibt der Baustein für „kein Patient“-Hinweise (plugins.md), nutzt die Komponente aber innen.
- Wunsch des Owners: Am Ende muss in den development docs beschrieben sein, wie die Komponente benutzt wird, damit sie künftig wiederverwendet statt neu gebaut wird.

### Decided

- Thema 5: Das Loggen gehört nicht in TASK-111. Es wird im Core geregelt, unabhängig von der Anzeige: Wer den Fehler hat, loggt ihn. Was fehlt, ist eine Regel und ggf. eine Hilfe für „Lade-Fehler loggen ohne Dialog“. Dafür wird eine eigene Task vorgeschlagen (Anlage nach Freigabe).
- Doku: Zur Task gehören eine Schnittstellen-Doku `docs/development/interfaces/shared/<Komponente>.md`, eine Zeile im Katalog `interfaces/shared.md`, eine Zeile in der Verantwortungstabelle von `architecture/shared.md` und ein Eintrag in „Required on use“ (z. B. für `Alert` und `CircularProgress`), damit der Hook vor neuem Code auf die Komponente verweist.

### Open

- Freigabe der neuen Task zum Loggen von Lade-Fehlern (Titel, Parent EPIC-001)

## 2026-11-06 — Neuer Blick: Fehler zentral im Core

### Discussed

- Einwand des Owners: Der Core behandelt Fehler zentral und stellt die Interaktion mit dem Nutzer bereit. Schwere Fälle, die nicht übersehen werden dürfen, sind Modals, reine Infos sind Banner. Das ist umgesetzt (`reportError`, `modals`, `banners`, Verbindungsüberwachung) und damit die Fehlerbehandlung. Was wirklich fehlt, ist die Ladeanzeige.
- Abgleich mit dem Code: Für Speichern stimmt das seit TASK-110. Lade-Fehler laufen dagegen heute an diesem Weg vorbei. Die Plugins zeigen sie nur als eigenen Text in der Seite, ohne Log, ohne Modal oder Banner des Core; das widerspricht eigentlich Core-Regel 4.2. Die Anzeige von Lade-Fehlern in der Seite ist also keine Lücke im Core, sondern eine Umgehung durch die Plugins.
- Folge für TASK-111: Lade-Fehler gehen künftig an den Core (wie beim Speichern); die Komponente zeigt keine eigenen Fehlertexte. In der Seite bleibt die Ladeanzeige und, nach einem Fehler, nur ein Platzhalter mit „Erneut versuchen“ (Core-Regel 5.1 erlaubt den Knopf). Hinweise wie „kein Patient gewählt“ sind keine Fehler, sondern Inhalt der Seite.
- Damit werden die Entscheidungen zu Thema 1 (Fehler und Hinweise in der Komponente), Thema 2 (Fehler als Alert) und Thema 5 (eigene Log-Task) neu bewertet.

### Open

- Gehen Lade-Fehler künftig an den Core? Wenn ja: als Banner (Ereignis, mit Log) oder als Modal?
- Was zeigt die Fläche nach einem Lade-Fehler: nur einen Platzhalter mit „Erneut versuchen“?
- Gehören Hinweise (kein Patient, Formular unbekannt) noch in die Komponente?

## 2026-11-06 — Lade-Fehler: Banner oder Modal

### Discussed

- Offen vom 2026-11-06 (Lade-Fehler an den Core: Banner oder Modal?) beantwortet.
- Option A, Banner mit Log: rotes Banner als Ereignis, das sich selbst schließt; in der Fläche „Erneut versuchen“. Passt zu Core-Regel 1.1, weil nichts verloren geht und die leere Fläche nicht zu übersehen ist. Die Fehler-ID steht nur im Log.
- Option B, Modal mit Log: Dialog zum Wegklicken mit Fehler-ID. Passt nur bedingt zu Core-Regel 1.1, weil der Nutzer nichts verlieren kann.
- In beiden Fällen gleich: `unreachable` bekommt nichts zusätzlich (dafür gibt es das Banner der Verbindungsüberwachung), `unauthorized` nichts (Login-Seite), eine Meldung des Backends wird gezeigt und nicht geloggt.
- Empfehlung: A.

### Decided

- A: Lade-Fehler gehen an den Core und erscheinen als Banner (Ereignis, Schweregrad error, schließt sich selbst) mit Log-Eintrag. `unreachable` und `unauthorized` bekommen nichts zusätzlich; eine Meldung des Backends erscheint im Banner ohne Log. Die Fläche der Seite zeigt nur einen Platzhalter mit „Erneut versuchen“ und keinen eigenen Fehlertext.
- Damit überholt: Thema 2 (Fehler als `Alert` in der Seite) und der Fehlerteil von Thema 1. Die Komponente zeigt keine Fehlertexte mehr.

### Open

- Kommt der Core-Hook für Lade-Fehler in TASK-111 oder in eine eigene Task?
- Gehören Hinweise (kein Patient, Formular unbekannt) noch in die Komponente?
