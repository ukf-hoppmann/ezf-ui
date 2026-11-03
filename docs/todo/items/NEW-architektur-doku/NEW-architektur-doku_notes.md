# NEW-architektur-doku — Architektur- und Schnittstellen-Doku besser gliedern und Lücken schließen

## State

- Goal/Status: Bestandsaufnahme der Lücken erledigt; noch nichts besprochen oder entschieden (2026-11-03).
- Next step: Mit dem Owner die Themen in der Reihenfolge des Themenplans besprechen, beginnend mit Thema 1 (Regel 11 ergänzen).
- Open:
  - Thema 1: Welche Core-Dienste Regel 11 zusätzlich nennt (`usePageHeader`, `viewPath`, Verbindungsverlust, Anmeldung, Theme, `useFeature`) (2026-11-03)
  - Thema 2: Ob Regel 11 auch für `src/shared` gilt (`DataTable`) (2026-11-03)
  - Thema 3: Ob eine Regel 11.3 verlangt, vor einem Eigenbau die öffentlichen APIs der Plugins zu prüfen (2026-11-03)
  - Thema 4: Wohin die dauerhaften Entscheidungen aus „Legacy findings“ der Scope `migration` wandern (2026-11-03)
  - Thema 5: Gliederung der Techdoku in Core und einzelne Plugins (2026-11-03)
- Decided:
  - Eigener Task für die Gliederung der Architektur-Doku; die Bestandsaufnahme vom 2026-11-03 steht hier in den Notizen (2026-11-03)
- References: `docs/development/architecture.md` (Regel 11), `docs/development/architecture/migration.md`, `docs/techdocs/architecture.md`, `docs/techdocs/interfaces.md`; `TASK-081` (Herkunft von Regel 11), `EPIC-003`

State confirmed after entry 2026-11-03 — Bestandsaufnahme und Themenplan (185bd9dac33c)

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
