# Umsetzungsplan TASK-016 (danach TASK-017)

Grundlage: `docs/todo/items/TASK-016/TASK-016_spec.md` und
`docs/todo/items/TASK-015/TASK-015_notes.md` (Entscheidungen). Die Spec ist
vom Projektverantwortlichen freigegeben. Bindende Regeln:
`docs/development/architecture.md` und `architecture/migration.md`.

Neuer Code liegt in `src/core/navigation/`; Tests unter `tests/implementation/`
in gespiegelter Struktur (Vitest). Nach jedem Abschnitt bauen und alle Tests
bestehen (`npm test`, `npm run lint`, `npm run build`).

## Festgelegte Schnittstellen

- `PluginDefinition.contributions?: Contribution[]`. `Contribution` ist vorerst
  nur `MainContribution`: `slot: "core.main"`, `name`, `title`, `icon`,
  `page: () => Promise<{ default: ComponentType }>`,
  `layout?: { header?: boolean; sidebar?: boolean }`.
- `viewPath(ownerId, name)` liefert `/<owner>/<name>`.
- App-Config `navigation`: `start?: string` und je Stelle (Schlüssel wie
  `core.main`) eine Liste `["<owner>/<name>"]`.
- `ErrorBoundary` bekommt `onRetry?: () => void`, das vor dem Zurücksetzen läuft.
- `coreTestIds.navTab(ownerId, name)` liefert `core.nav-tab.<owner>.<name>`.

## Abschnitte (TF = Test zuerst)

| § | Ziel | Berührt | Test | Stopp und fragen, wenn |
|---|---|---|---|---|
| 1 | Pakete `react-router` und `@mui/icons-material` installieren | `package.json`, Lockfile | kein TF; Build und Lint laufen | ein weiteres Paket nötig scheint (Regel 9) |
| 2 | Beiträge in `checkDefinition`: Felder, kebab-case, keine doppelten Namen je Stelle, `layout` nur bei `core.main`, `page` Pflicht, `sidebar: true` ungültig (`definition-invalid`). Plugin-ID `dev` reserviert (`id-invalid`). Core-Beiträge dürfen die Namen `link` und `login` nicht verwenden. | `core/plugins/types.ts`, `checkDefinition.ts`, `resolvePlugins.ts`, `definePlugin.ts` | TF, `checkDefinition.test.ts` | unklar ist, wo die Namensprüfung für Core-Beiträge sitzt |
| 3 | Config `navigation`: Schema, Typ, Validierung | `appConfig.schema.json`, `config/types.ts`, `validateAppConfig.ts` | TF, gültiger und ungültiger Abschnitt | das Schema `start` und Schlüssel mit Punkt nicht sauber vereint |
| 4 | Pfade und Test-IDs: `viewPath`, Pfad in Besitzer und Name zerlegen, `coreTestIds.navTab` und feste IDs | `core/navigation/paths.ts`, `testIds.ts` | TF | – |
| 5 | Reihenfolge und Startansicht: Tab-Reihenfolge nach Liste und fester Regel, Startansicht, Warnungen im Entwicklungsmodus | `core/navigation/order.ts` | TF, reine Funktionen | – |
| 6 | Ansichtszustand eines Pfads: vorhanden, „gibt es nicht“, „nicht verfügbar“, mit Log-Fall | `core/navigation/resolveView.ts` | TF, die drei Fälle der Tabelle der Spec | die Registry Zustände nicht liefert, die dafür gebraucht werden |
| 7 | Seite laden: `PageHost` mit Lazy Import, Ladeanzeige (eine zentrale Komponente, Fortschrittskreis, Test-ID) und `ErrorBoundary` je Seite. „Erneut versuchen“ erzeugt über `onRetry` einen neuen Lazy Import. | `core/navigation/PageHost.tsx`, `core/errors/ErrorBoundary.tsx` | TF, fehlschlagender Import, Neuversuch, Meldung mit `origin` | der Neuversuch ohne größeren Umbau der `ErrorBoundary` nicht geht |
| 8 | Unterlayout mit Hook `usePageHeader`; Platz der Kopfzeile bei `header: true` sofort reserviert; Warnung im Entwicklungsmodus bei `header: false` | `core/navigation/SubLayout.tsx` | TF | – |
| 9 | App-Rahmen ersetzt `RootLayout`: Titel, Tabs, Inhalt, `PluginErrorNotice`; Hinweis „keine Ansichten“; Auffang-Route mit den zwei Hinweisen und Knopf „Zur Startseite“; Texte in `de`, `en`, `fr` | `core/navigation/AppFrame.tsx`, Hinweis-Komponenten, Sprachdateien | TF mit Memory-Router | – |
| 10 | Router bauen aus Registry, Core-Beiträgen (leer) und Dev-Routen (`/dev/<owner>/<name>`); `/` leitet um (ersetzend); ein gemeinsamer Knoten für alle Ansichten | `core/navigation/createAppRouter.ts`, `core/index.ts` | TF, feste Start-URL | – |
| 11 | `src/app` anbinden: `main.tsx` nutzt den Router; Dialog-Demo unter `/dev/core/dialogs`, nur im Entwicklungsmodus; `demoRoute.ts` samt Test entfällt; `tests/README.md` anpassen | `app/main.tsx`, `app/dev/*`, `tests/README.md` | kein TF (Anbindung); bestehende Demo-Tests anpassen | – |
| 12 | Beispiel-Plugin `example` mit Tab, Seite und Kopfzeile (`header: true`, Hook), Texte in drei Sprachen | `plugins/example/` | Integrationstest: Tab sichtbar und gewählt, Seite unter ihrer URL | – |
| 13 | Integration: alle Nachweise der Spec, Techdocs (`interfaces`, `architecture`), Daily-Report | Tests, `docs/techdocs/*` | Gesamtlauf `npm test`, `npm run lint`, `npm run build` | etwas aus der Spec nicht nachweisbar ist |

Dimensions: Laden und Zustand §6, §7; Fachlogik §2, §5, §6; Schnittstellen §2,
§3, §4, §10; Oberfläche §7–§9, §12; Konfiguration §3; Fehlerbehandlung §7, §9;
Tests je Abschnitt; Doku §13; nicht berührt: Persistenz, Sicherheit, Migration.

## Arbeitsweise

- Stärke: `high` für §7 und §10 (Neuversuch beim Lazy Import, Router mit
  Umleitungen), sonst `medium`.
- Die Specs sind entschieden. Ergibt sich beim Bauen etwas Neues, das die Spec
  nicht regelt, wird nicht geraten: fragen und es als offenen Punkt notieren.
- Keine neuen Abhängigkeiten außer `react-router` und `@mui/icons-material`.
- `src_old` bleibt unverändert (Regel 0).
- Nach TASK-016 folgt TASK-017 (`docs/todo/items/TASK-017/TASK-017_spec.md`),
  das auf TASK-016 aufbaut; dafür gilt dieselbe Arbeitsweise, die Zerlegung in
  Abschnitte wird zu Beginn von TASK-017 geschrieben.
