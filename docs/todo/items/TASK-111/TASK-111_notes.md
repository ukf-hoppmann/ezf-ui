# TASK-111 — Wiederverwendbare Anzeige für Laden, Fehler und Hinweise einer Seite

## State

- Goal/Status: Klärung läuft; Themen 1 und 2 entschieden (2026-11-06)
- Next step: Owner entscheidet Thema 3 (Texte der Shared-Schicht) (2026-11-06)
- Open:
  - Thema 3: eigene Texte der Shared-Schicht (2026-11-06)
  - Thema 4: Core-Anzeigen mit umstellen? (2026-11-06)
  - Thema 5: Loggen von Lade-Fehlern (2026-11-06)
- Decided:
  - Umfang: Laden, Fehler mit optionalem Retry und Hinweise; Ziel und Kriterien angepasst (2026-11-06)
  - Aussehen: Fehler und Hinweise als `Alert` (error/info nach Art, nicht wählbar), Laden als Spinner mit Text (2026-11-06)
- References: src/plugins/process-manager/ProcessView.tsx, pages/ProcessesPage.tsx, pages/ProcessOverviewPage.tsx; src/plugins/patient/RequirePatient.tsx; src/plugins/process-builder/pages/EditorPage.tsx; src/core/navigation/LoadingIndicator.tsx, NavigationNotice.tsx; src/core/errors/ErrorBoundary.tsx; src/core/i18n/initI18n.ts; docs/development/architecture/shared.md

State confirmed after entry 2026-11-06 — Thema 2: Aussehen (bfd928c49bc0)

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
