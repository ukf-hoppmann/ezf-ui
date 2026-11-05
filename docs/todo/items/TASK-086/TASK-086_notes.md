# TASK-086 — Architektur- und Schnittstellen-Doku besser gliedern und Lücken schließen

## State

- Goal/Status: Architektur gegliedert, Schnittstellen-Doku für Core, Shared und Plugins angelegt und eingebunden; wartet auf Bestätigung (2026-11-05).
- Next step: Owner bestätigt den Abschluss (2026-11-05)
- Open:
  - Kürzung von `docs/techdocs/interfaces.md` über den Harness (Owner) (2026-11-05)
- Decided:
  - Eigener Task für die Gliederung der Architektur-Doku (2026-11-03)
  - Hierarchie für Architektur und Schnittstellen, feste Verweise statt Kopien (2026-11-05)
  - Aufbau der Scopes: `core`, `shared` für `src/**`, `plugins`, je Plugin eine Scope, Formular-Engine-Regeln auch für den Builder (2026-11-05)
  - Regeln 3, 4, 6, 10, 11 wandern in die Scopes; Nummern nicht wiederverwendet (2026-11-05)
  - `docs/techdocs/interfaces.md` wird zum Überblick gekürzt, Umbau über den Harness (2026-11-05)
  - Vorgehen: erst Architektur, dann Schnittstellen Bereich für Bereich (2026-11-05)
  - Architektur-Dateien freigegeben, Zeile „Dialogs“ präzisiert (2026-11-05)
  - Fehlerbehandlung bei Anfragen: `TASK-110`; Lade-/Fehleranzeige in `src/shared`: `TASK-111` (2026-11-05)
- References: `docs/development/architecture.md` und `architecture/**`, `docs/techdocs/interfaces.md`; `TASK-081`, `TASK-110`, `TASK-111`, `EPIC-003`; Harness 0.13.0

State confirmed after entry 2026-11-05 — Schnittstellen-Doku der Plugins, Abschluss (7171a185364a)

## 2026-11-03 — Bestandsaufnahme und Themenplan

### Discussed

- Anlass: Der Schutz vor ungespeicherten Änderungen im Core stand nicht in den Architekturregeln und wäre bei der Planung des Builders fast übersehen worden. Er ist inzwischen über Regel 11 „Core services“ eingetragen (aus `TASK-081`). Frage des Owners: Gibt es weitere relevante Implementierungen, die in der Architektur nicht beschrieben sind? Ziel: Sie sollen bei künftiger Planung automatisch berücksichtigt werden.
- Abgleich der öffentlichen APIs von `src/core/index.ts`, `src/shared/index.ts` und der Plugins sowie der „Wichtigen Entscheidungen“ in `docs/techdocs/architecture.md` mit den Regeln. Ergebnis als Themenplan:

**Thema 1 – Core-Dienste, die in Regel 11 fehlen**

| Dienst | Was er festlegt | Wo es bisher steht |
|---|---|---|
| `usePageHeader` | Die Seite füllt die Kopfzeile über einen Core-Hook; Plugins bauen keine eigene Kopfzeile. | Nur „Legacy findings“ der Scope `migration` und Techdoku |
| `viewPath` | Pfade zu eigenen Ansichten kommen vom Core; keine Pfade von Hand (`'/' + …`). | Nur „Legacy findings“; Regel 11 nennt nur `useViewLink` |
| Verbindungsverlust (`createConnectionMonitor`) | Plugins wiederholen Anfragen nicht selbst und zeigen keinen eigenen Hinweis auf Verbindungsverlust; ein Knopf „Erneut versuchen“ ist erlaubt. | Nur Techdoku |
| Anmeldung (`useAuth`, `AuthGuard`) | Keine eigenen Login-Prüfungen oder Guards; kein eigenes Leeren von Caches bei Login und Logout, die Seite lädt neu. | Techdoku und „Legacy findings“ |
| Theme | Farben nur aus dem MUI-Theme, keine festen Werte. | Nur Techdoku |
| `useFeature` | Regel 3.6 sagt nur „a hook of `core`“; der Name fehlt. | Regel 3.6 |

Der Code hält sich bereits daran: keine festen Farbwerte, kein `fetch`, kein `console.*`, kein eigenes `beforeunload` in den Plugins. `useNavigate` nutzt der ProcessManager direkt, aber nur mit Links aus `useViewLink`; der Datenverlust-Schutz greift dabei.

**Thema 2 – Geteilte Bausteine in `src/shared`**

- Regel 11 gilt nur für den Core. `DataTable` (ag-grid hinter einer Facade, Adapter austauschbar) ist dieselbe Art von Dienst; ein künftiges Plugin könnte sonst ag-grid direkt einbinden.
- Vorschlag: Regel 11.1 auf „core or shared“ erweitern und `DataTable` nennen.

**Thema 3 – Was Plugins anderen Plugins anbieten**

- Die Regeln 4.3 und 5.1 sagen nur allgemein „use the owner's public API“; bei der Planung sieht man nicht, was es schon gibt:
  - `patient`: `useCurrentPatient`, `usePatientActions`, `RequirePatient` (einheitliche Meldungen ohne Patient), `PatientField` für die Kopfzeile.
  - `process-manager`: die Formular-Engine (`FormView`, `fieldRegister`, `validateForm`, `ProcessTreeView`). Relevant für den Builder (`EPIC-003`); bisher nur in den Notizen von `EPIC-003` festgehalten.
- Vorschlag: Regel 11.3 „Before a plugin builds a function itself, the public APIs of the plugins it may require are checked (`docs/techdocs/interfaces.md`); an existing one is used or extended, not duplicated.“ Keine Aufzählung von Plugins in der Regel, weil sie sich ändern.

**Thema 4 – Dauerhafte Entscheidungen in der temporären Scope `migration`**

- `architecture/migration.md` wird nach dem Umbau gelöscht. Ihre Tabelle „Legacy findings“ enthält aber Entscheidungen, die bleiben sollen:
  - Die URL ist die Wahrheit; einen Patienten wählen heißt mit `piz` navigieren; keine Pfade von Hand (`TASK-047`, `TASK-046`).
  - `patient` kennt keine abhängigen Plugins; diese reagieren selbst auf einen Patientenwechsel (`STORY-006`).
  - Formular-Engine: Validierung liefert den Grund je `field_id`; Regex nur bei gefülltem Wert; Muster als Text in den Daten; Labels von Unterformular-Einträgen fertig aus dem Gerippe (`TASK-064`, `TASK-066`). Wichtig für den Builder.
  - 401/407 melden ab; nach Login und Logout lädt die Seite neu.
- Vorschlag: Allgemeine Punkte in die Hauptregeln (zum Teil über Thema 1). Für die Formular-Engine eine eigene Scope, z. B. `form-engine`, mit Pfaden auf `src/plugins/process-manager/**` und den künftigen Ordner des Builders, damit sie auch bei der Planung des Builders automatisch gelesen wird.

**Thema 5 – Gliederung der Techdoku: Core gegenüber Plugins (Idee des Owners)**

- Anlass: `docs/techdocs/interfaces.md` hat schon rund 740 Zeilen; Core-APIs, `shared` und die Plugins `patient` und `process-manager` stehen alle darin. Mit jedem Plugin wächst die Datei weiter.
- Idee des Owners: Core und einzelne Plugins unterscheiden. Jedes Plugin dokumentiert seine API getrennt vom Rest, damit nicht ein riesiges Markdown entsteht.
- Erste Optionen (noch nicht bewertet):
  - A: Je Plugin eine eigene Datei unter `docs/techdocs/plugins/<plugin-id>.md` (oder `interfaces/<plugin-id>.md`); `interfaces.md` behält Core und Shared und verweist auf die Plugin-Dateien.
  - B: Die Doku liegt beim Plugin selbst, z. B. `src/plugins/<plugin-id>/README.md`; sie wandert mit dem Plugin und wird beim Ändern des Plugins mitgesehen.
  - C: Wie A, zusätzlich Core in mehrere Dateien nach Bereich (Navigation, Store/API, Meldungen, Logging).
- Zu beachten: Das Harness kennt feste Dokumente (`[techdocs].documents` in `.claude-harness/config.toml`: `architecture`, `interfaces`, `configuration`, `operations`) und prüft Änderungen über sie. Eine Aufteilung muss dazu passen oder als Konflikt mit dem Harness geklärt werden (Skill `harness-conflicts`).
- Gleiches Muster für die Architekturregeln: Das Harness kennt schon Scopes mit Pfadmustern. Eine Scope je Plugin (`src/plugins/<id>/**`) wird automatisch gelesen, sobald dessen Dateien geändert werden; so könnten plugin-eigene Regeln (z. B. die der Formular-Engine, Thema 4) ohne Aufblähen der Hauptdatei bleiben.

**Nebenbei**

- `interfaces.md` nennt eine bekannte Lücke: Der ProcessManager nutzt `scope: "query"` noch nicht. Bis dahin können Patientenwechsel über das Patientenfeld und der Zurück-Knopf dort Eingaben ohne Rückfrage verwerfen. Keine Regel-Lücke, aber dasselbe Thema.

### Decided

- Für die Gliederung der Architektur-Doku gibt es einen eigenen Task; die Bestandsaufnahme steht hier.

### Open

- Thema 1: Welche Core-Dienste Regel 11 zusätzlich nennt.
- Thema 2: Ob Regel 11 auch für `src/shared` gilt.
- Thema 3: Ob eine Regel 11.3 die Prüfung der Plugin-APIs vor einem Eigenbau verlangt.
- Thema 4: Wohin die dauerhaften „Legacy findings“ wandern; ob eine Scope `form-engine` entsteht.
- Thema 5: Gliederung der Techdoku in Core und Plugins (A, B oder C); Klärung mit den festen Dokumenten des Harness.

## 2026-11-05 — Hierarchische Gliederung und Harness 0.13.0

### Discussed

- Prüfung der Regeln (Gespräch 2026-11-04/05): Was der Core übernimmt, wo Plugins sich eintragen und welche geteilten Bausteine es gibt, steht fast nur in der Techdoku; dadurch wird Entschiedenes versehentlich anders gelöst. Beispiel: `usePatientSave`, `useFormSave` und `useCopyEntry` zeigen Fehler unterwegs nur als `modals.alert` ohne Log, `useTemplateSave` meldet sie richtig über `reportError`.
- Idee des Owners: hierarchische Doku (allgemeine Datei verweist auf Bereiche, Bereiche auf einzelne Teile) für Architektur und Schnittstellen, mit dem Ziel, dass die AI garantiert das Passende und wenig Unnötiges liest; dazu ein Katalog der geteilten Bausteine. Weil das Harness das nicht konnte (flache Scopes, feste Techdocs-Liste, keine Verweise), wurde zuerst das Harness erweitert (Prompt vom 2026-11-05).
- Harness 0.13.0 bringt: Scopes in Unterordnern (höchstens zwei Ebenen), Spalte `Required reading` je Scope, Tabelle `Required on use` (Bezeichner im neuen Code erzwingen das Lesen einer Datei), Schnittstellen-Doku für die AI auf Englisch unter `docs/development/interfaces.md` + `interfaces/**` mit Katalogen je Besitzer (Skill `harness-interfaces`), Vorlage `scope.md` mit Tabelle der Zuständigkeiten, Erinnerung über `[development].public_api`, Katalog-Prüfung beim Planen (Skill `harness-decomposition`). Die Techdoku bleibt Doku für Menschen auf Deutsch; Dopplungen sind vorerst erlaubt.
- Damit ist Thema 5 neu gestellt: Die Aufteilung betrifft die Schnittstellen-Doku der AI unter `docs/development/`, nicht `docs/techdocs/interfaces.md`.

### Decided

- Hierarchische Struktur für Architektur und Schnittstellen; Architektur sagt was wohin gehört und was Pflicht ist, die Schnittstellen sagen wie; feste Verweise statt Kopien (Owner, 2026-11-04).
- Je Plugin eine eigene Scope neben einer allgemeinen für Plugins (Owner, 2026-11-04).
- Katalog der geteilten Bausteine mit Verweis aus der Architektur (Owner, 2026-11-05).
- Fehler, die das Backend meldet, werden nur angezeigt; Fehler unterwegs (401, 5xx, keine Antwort …) behandelt und loggt die UI, wenn möglich: `TASK-110` (Owner, 2026-11-05).
- Gemeinsame Komponente für Lade- und Fehlerzustände einer Seite in `src/shared`: `TASK-111` (Owner, 2026-11-05).
- Nebenbefund Eingabeverlust bei Abmeldung während der Arbeit als eigener Task (Owner, 2026-11-05).
- Harness zuerst umbauen, dann die Struktur hier (Owner, 2026-11-05); erledigt mit Harness 0.13.0.

### Open

- Konkreter Aufbau der Scopes, `Required reading`, `Required on use` und der Schnittstellen-Dateien (Vorschlag 2026-11-05).
- Was mit `docs/techdocs/interfaces.md` geschieht (behalten, kürzen oder auf die englische Doku verweisen).
- Themen 1 bis 4 vom 2026-11-03 werden im Vorschlag auf die neue Struktur verteilt.

## 2026-11-05 — Aufbau entschieden, Entwurf der Architektur

### Discussed

- Vorschlag: Scopes `core` und `shared` für `src/**` (Plugin-Code muss wissen, was es schon gibt), `plugins` für Plugins und die Teile von Core und App, die den Vertrag umsetzen, je Plugin eine Scope; die Regeln der Formular-Engine in `plugins/process-manager` gelten auch für den Builder. Pflichtlektüre nur die kurzen Kataloge, Details über Verweise; `Required on use` auch für die Eigenbau-Alternativen (`useBlocker`, `beforeunload`, `fetch`, `Snackbar`).
- Entwurf geschrieben: `architecture.md` als Index (Regeln 0, 1, 2, 5, 7, 8, 9 bleiben mit ihren Nummern, neu Regel 12 „Reuse before building“), `architecture/core.md` (Zuständigkeiten, Regeln aus 10 und 11, Fehler bei Anfragen, Verbindung und Anmeldung, i18n), `architecture/shared.md`, `architecture/plugins.md` (Regeln aus 3, 4, 6, dazu „URL ist die Wahrheit“ und „Plugin kennt nur seine requires“), `architecture/plugins/patient.md`, `plugins/process-manager.md`, `plugins/process-builder.md`. Bleibende „Legacy findings“ der Scope `migration` nennen ihre neue Regel.
- Die Spalte `Details` verweist vorerst auf die Abschnitte von `docs/techdocs/interfaces.md`; `Required reading` und `Required on use` bleiben leer, bis die englischen Schnittstellen-Dateien existieren (der Harness verlangt vorhandene Dateien).

### Decided

- Aufbau wie vorgeschlagen, auch `core`/`shared` für `src/**` und die Formular-Engine-Regeln für den Builder (Owner, 2026-11-05).
- `docs/techdocs/interfaces.md` wird zu einem Überblick für Menschen gekürzt, der auf die englischen Dateien verweist; den Umbau dafür geht der Owner im Harness an (Owner, 2026-11-05).
- Regeln 3, 4, 6, 10 und 11 wandern in die Scopes `plugins` und `core` (Owner, 2026-11-05); ihre Nummern im Index werden nicht wiederverwendet (Vorschlag, damit alte Verweise nicht falsch zeigen).
- Vorgehen: erst die Architektur-Dateien zur Freigabe, dann die Schnittstellen-Dateien Bereich für Bereich (Owner, 2026-11-05).

### Open

- Freigabe des Entwurfs der Architektur-Dateien.
- Danach: Verweise auf alte Regelnummern in Code und Doku nachziehen; Schnittstellen-Dateien und Kataloge, dann `Required reading`, `Required on use` und `public_api` füllen.

## 2026-11-05 — Entwurf freigegeben

### Discussed

- Frage des Owners zur Spalte „Others don't“: warum verbieten, was der Code heute nicht tut? Antwort: Jede Zeile hat in „Others do“ die fertige Lösung; das Verbot nennt den naheliegenden Eigenbau und was dabei schiefgeht (z. B. eigener Dialog ohne Warteschlange, `fetch` ohne 401/407 und Verbindungsverlust, `useBlocker` neben dem Blocker des Core). Die Namen dienen später für `Required on use`. Eine Suche in `src/plugins` und `src/shared` fand keinen dieser Eigenbauten.

### Decided

- Die Zeile „Dialogs“ in `core.md` ist präzisiert: Dialoge mit eigenem Inhalt über `modals.confirmWithBody`, reicht das nicht, wird `modals` erweitert; kein eigener MUI-`Dialog` (Owner, 2026-11-05).
- Der Entwurf der Architektur-Dateien ist freigegeben (Owner, 2026-11-05).
- Verweise auf die alten Regeln 3, 4, 6, 10 im Code, in Tests und in der Techdoku zeigen jetzt auf die Scopes (Form „rule plugins 1.5“, „Regel core 1“).

### Open

- Schnittstellen-Dateien für den Core unter `docs/development/interfaces/`, danach Shared und Plugins.

## 2026-11-05 — Schnittstellen-Doku für Core und Shared

### Discussed

- Englische Schnittstellen-Doku für die AI angelegt: Index `docs/development/interfaces.md`, Katalog `interfaces/core.md` mit Dateien je Dienst (`modals`, `banners`, `errors`, `logging`, `unsaved-changes`, `navigation`, `connection`, `auth`, `store`, `plugins`, `config`, `i18n-theme`), Katalog `interfaces/shared.md` mit `table` und `tree`. Inhalt aus `docs/techdocs/interfaces.md` übertragen und gekürzt, nur das Wie.
- `core.md` und `shared.md` verweisen jetzt auf diese Dateien. Pflichtlektüre (`Required reading`): die Kataloge `interfaces/core.md` und `interfaces/shared.md` für `src/**`. `Required on use` in den Scopes `core` und `shared`: die Dienste selbst und die Eigenbau-Alternativen (`Dialog`, `Snackbar`, `useBlocker`, `beforeunload`, `fetch`, `console.*`, `AgGridReact`, `SimpleTreeView` …) verlangen das Lesen der zugehörigen Datei.
- `[development].public_api` in `.claude-harness/config.toml` auf `src/core/index.ts`, `src/shared/index.ts`, `src/plugins/*/index.ts` gesetzt.
- Geprüft mit den Funktionen des Harness: keine Fehler in Scopes und `Required on use`, keine toten Links.

### Decided

- Keine neuen Entscheidungen; Umsetzung nach den Beschlüssen vom 2026-11-05.

### Open

- Schnittstellen-Doku der Plugins (`patient`, `process-manager`, `process-builder`) und ihre Kataloge; danach `Required reading` der Plugin-Scopes und die Verweise in `plugins.md`.
- Kürzung von `docs/techdocs/interfaces.md` macht der Owner über den Harness.

## 2026-11-05 — Schnittstellen-Doku der Plugins, Abschluss

### Discussed

- Englische Schnittstellen-Doku der Plugins angelegt: je Plugin ein Katalog (`interfaces/plugins/patient.md`, `process-manager.md`, `process-builder.md`) und darunter die Teile (`patient/current-patient.md`, `patient/pages.md`; `process-manager/form-engine.md`, `process-tree.md`, `pages.md`; `process-builder/editor.md`). Inhalt aus `docs/techdocs/interfaces.md` übertragen und auf das Wie gekürzt; alle genannten Namen per Suche im Code bestätigt.
- Eingebunden: Die Plugin-Scopes haben ihren Katalog als Pflichtlektüre; `plugins.md` verweist auf die Kataloge und hat `Required on use` für die öffentliche API von `patient` und `process-manager` (z. B. `FormView`, `validateForm`, `useCurrentPatient`, `TemplatePicker`). Index `interfaces.md` vollständig.
- Prüfung mit den Funktionen des Harness: Scopes und `Required on use` fehlerfrei, keine toten Links. Pflichtlektüre beim ersten Ändern: 7 Dateien für ein Plugin ohne eigene Scope, 9 für `patient`, 11 für `process-builder`.
- Abgleich mit den Abschlusskriterien: (1) Lücken der Bestandsaufnahme als Regeln, Scopes und Kataloge eingetragen; (2) bleibende „Legacy findings“ nennen ihre neue Regel, der Rest gilt nur für den Umbau; (3) Gliederung entschieden und umgesetzt, der Konflikt mit den festen Dokumenten des Harness ist durch Harness 0.13.0 gelöst (englische Doku für die AI unter `docs/development/`). Die Kürzung von `docs/techdocs/interfaces.md` macht der Owner über den Harness.

### Decided

- Status `Awaiting confirmation` (Abschlusskriterien erfüllt, Bestätigung durch den Owner offen).

### Open

- Bestätigung durch den Owner.
- Kürzung von `docs/techdocs/interfaces.md` (Owner, über den Harness).
