# ezf-ui – Entwicklung

Für Entwickler. Deployment und Betrieb stehen in [README.md](README.md).

## Einrichten

- Node.js ab 23.6 mit npm (entwickelt mit Node 25). ESLint lädt die
  TypeScript-Regeln in `configs/eslint/` ohne Build; das kann Node erst ab
  dieser Version.
- `npm ci` ausführen. Nach einem Wechsel der Plattform (Mac ↔ Linux/Container,
  gleiches `node_modules`) auf der aktuellen Plattform neu installieren, sonst
  fehlen native Bindings (`Cannot find native binding`).
- Config: Vorlagen `configs/config.example.json` → `public/config.json` und
  `configs/plugins.example.json` → `public/plugins.json` (beide sind im Repo
  getrackt und auf jedem Rechner sofort da; `config.json` darf nichts Geheimes
  enthalten; `api.url` ggf. anpassen).
- Die UI wird über `https://et.localhost` aufgerufen (nginx der Instanz im
  Repository `EZF-Docker`), nicht über `localhost:5173`, damit das
  Anmelde-Cookie zum Backend passt.
- Entwicklung im Container: `start.sh` (`npm ci`, dann `npm run run_docker`).

## Befehle

| Befehl | Wirkung |
|---|---|
| `npm run dev` | Dev-Server auf `http://localhost:5173` |
| `npm run run_docker` | Dev-Server für den Container (alle Interfaces, Polling) |
| `npm run build` | `tsc -b`, ESLint, Produktions-Build nach `dist/`; bricht bei Typ- oder Lint-Fehlern ab |
| `npm run preview` | Build lokal ausliefern |
| `npm run lint` | ESLint, einschließlich der Importgrenzen aus den Architekturregeln |
| `npm test` | Unit- und Integrationstests (Vitest) |
| `npm run test:functional` | funktionale Tests (Vitest) |
| `npm run test:system` | Systemtests (Selenium) gegen die laufende App und das echte Backend |
| `npm run test:system:replay` | Systemtests ohne Backend: Replay-Server und App starten mit dem Testlauf, Chrome headless |

Im Dev-Server zeigt `/dev/core/dialogs` eine Seite, die Hinweise, Rückfragen, die
Dialog-Warteschlange und `reportError` per Button auslöst. Sie ist nicht im
Produktions-Build enthalten.

## Projektstruktur

| Ordner | Inhalt |
|---|---|
| `src/core/` | Core: Config, Anmeldung, Navigation, Store, Logging, Modals, i18n, Theme |
| `src/plugins/` | je Ordner ein Plugin mit `plugin.json` und `index.ts` (`patient`, `process-manager`, `process-builder`, `molecular-data`, dazu `example`, `example-addon`, `layout-*`) |
| `src/shared/` | geteilte Bausteine (Tabelle, Baum, Ladezustand) |
| `src/app/` | Start, Plugin-Katalog, Verdrahtung |
| `src_old/` | alter Stand, nur Vorlage; wird weder gebaut noch importiert |
| `configs/` | Vite-, Vitest- und ESLint-Konfiguration, Vorlagen für `config.json`/`plugins.json` |
| `tests/` | alle Tests, Hilfen und Mitschnitte |
| `docs/` | `techdocs/` (Doku für Menschen), `development/` (verbindliche Regeln, Schnittstellen, Pläne), `todo/`, `daily/` |
| `Docker/`, `01-deploy.sh`, `00-run_docker.sh` | Image und Deployment |

Aufbau: [Architektur](docs/techdocs/architecture.md). Verbindliche Regeln:
[docs/development/architecture.md](docs/development/architecture.md) (u. a. Regel 7:
Test-IDs, Regel 8: Testwerkzeuge).

## Configs

### Laufzeit-Config der App

| Datei | Zweck | Schema | Vorlage |
|---|---|---|---|
| `public/config.json` | `api`, `logging`, `banners`, `links`; immer geladen | `src/core/config/appConfig.schema.json` | `configs/config.example.json` |
| `public/plugins.json` | `plugins`, `navigation`; erst nach der Anmeldung geladen | `src/core/config/pluginSelection.schema.json` | `configs/plugins.example.json` |

Alle Felder, Typen und Vorgaben: [Konfiguration](docs/techdocs/configuration.md).
Zum Entwickeln nützlich: `logging.outputs.console.level` (`debug` zeigt alles) mit
`origins` je Plugin, `api.connection.*` (Verhalten bei Verbindungsverlust) und
`plugins.<id>.features` zum Ein-/Ausschalten einzelner Seiten.

### Build- und Test-Config

| Datei | Wofür |
|---|---|
| `configs/vite/vite.config.ts` | Dev-Server und Build |
| `configs/vite/vite_dev_docker.config.ts` | Dev-Server im Container |
| `configs/vite/vitest.config.ts` | Unit- und Integrationstests (`npm test`) |
| `configs/vite/vitest.functional.config.ts` | funktionale Tests |
| `configs/vite/vitest.system.config.ts` | Systemtests, inkl. `globalSetup` für den Replay-Modus |
| `configs/eslint/` | ESLint und die Regel `architecture/boundaries` (Importgrenzen) |
| `tests/implementation/system/settings.ts` | Einstellungen der Systemtests (siehe unten) |
| `tests/fixtures/config/config.json` | `config.json` im Replay-Modus (`api.url` wird auf den Replay-Server gesetzt) |

## Tests

Die vollständige Beschreibung steht in [tests/README.md](tests/README.md). Hier
das Wichtigste.

### Arten

| Art | Ort | Aufruf |
|---|---|---|
| Unit | `tests/implementation/unit/` (spiegelt `src/`) | `npm test` |
| Integration | `tests/implementation/integration/` | `npm test` |
| System (Selenium) | `tests/implementation/system/` | `npm run test:system` / `test:system:replay` |
| Funktional | `tests/functional/<funktion>/` | `npm run test:functional` |

Einzelnes testen:

```bash
npx vitest run --config configs/vite/vitest.config.ts tests/implementation/unit/core
npx vitest --config configs/vite/vitest.config.ts          # Watch-Modus
npm run test:functional -- error_shown_to_user
```

### Selenium-Tests starten

**Echtes System:** App und Backend laufen bereits (Vorgabe `https://et.localhost`);
der Test startet nichts. Chrome oder Firefox muss installiert sein, den Treiber
holt Selenium Manager. Die Anmeldung braucht keine Zugangsdaten.

```bash
npm run test:system
SYSTEM_TEST_BASE_URL=http://localhost:5173 SYSTEM_TEST_HEADLESS=true SYSTEM_TEST_RUN=login npm run test:system
```

**Replay (ohne Backend, z. B. Cloud):** Ein Replay-Server spielt die Mitschnitte
aus `tests/fixtures/backend/` ab, ein Vite-Dev-Server wird vom Testlauf gestartet.

```bash
npm run test:system:replay
SYSTEM_TEST_CHROMEDRIVER=/pfad/zu/chromedriver npm run test:system:replay   # Cloud
```

Anfragen ohne Mitschnitt bekommen 404 und stehen am Ende des Laufs im Terminal.
Neue Mitschnitte entstehen aus HAR-Dateien mit
`node tests/helpers/systemBackend/harToFixtures.ts <HAR> [--backend <host>]`
(Details und ChromeDriver in der Cloud: [tests/README.md](tests/README.md#replay-modus-cloud)).

### Einzelne Selenium-Tests ausführen

Die Auswahl läuft über `SYSTEM_TEST_RUN` (kommagetrennt). Die Namen sind die
Schlüssel in `tests/implementation/system/systemTests.test.ts`: `login`,
`navigationReload`, `patientTable`, `patientRowActions`, `patientSearch`,
`patientLink`, `patientMasterData`, `builderCreateAll`, `builderRemoveRestore`, `builderJsonView`.

```bash
SYSTEM_TEST_RUN=patientSearch npm run test:system
```

```bash
SYSTEM_TEST_RUN=patientSearch,patientMasterData npm run test:system
```

Mit anderem Browser:

```bash
SYSTEM_TEST_BROWSERS=chrome SYSTEM_TEST_RUN=patientMasterData npm run test:system
```

Dauerhaft: in `settings.ts` `run: ["patientSearch"]` setzen (leer = alle).
Zum Debuggen `keepBrowserOpen: true` (Browser bleibt offen) und `slowDownMs`
(Pause nach jedem Schritt); bei einem Fehler liegt ein Screenshot in
`test-results/system/`.

### Einstellungen der Systemtests

Zentral in `systemTestSettings()` in `tests/implementation/system/settings.ts`;
Umgebungsvariablen überschreiben die Werte ohne Dateiänderung.

| Einstellung | Vorgabe | Umgebungsvariable | Bedeutung |
|---|---|---|---|
| `browsers` | `["chrome"]` | `SYSTEM_TEST_BROWSERS` | `chrome`, `firefox` oder beide |
| `headless` | `false` | `SYSTEM_TEST_HEADLESS` | ohne sichtbares Fenster |
| `baseUrl` | `https://et.localhost` | `SYSTEM_TEST_BASE_URL` | Adresse der laufenden App (im Replay-Modus ersetzt) |
| `replay` | `false` | `SYSTEM_TEST_REPLAY` | Replay-Server und App selbst starten |
| `chromeDriver` | `""` | `SYSTEM_TEST_CHROMEDRIVER` | Pfad zu einem passenden ChromeDriver |
| `run` | `[]` (alle) | `SYSTEM_TEST_RUN` | nur diese Tests laufen (kommagetrennt) |
| `keepBrowserOpen` | `false` | – | Browser nach dem Test offen lassen |
| `screenshotOnFailure` | `true` | – | Screenshot nach `test-results/system/` |
| `waitSeconds` | `10` | – | Wartezeit auf Elemente |
| `slowDownMs` | `0` | – | Pause nach jedem Schritt, zum Zuschauen |

### Liste der Tests

Systemtests (Selenium), Starter `tests/implementation/system/systemTests.test.ts`:

| Name | Prüft |
|---|---|
| `login` | App öffnen, anmelden, Tab-Leiste sichtbar |
| `navigationReload` | Tab „Prozesse“, Eintrag „Builder“, Neuladen: gleiche Adresse, Tab und Eintrag aktiv, Seite sichtbar |
| `patientTable` | Tab „Übersicht“, erste Zeile der Patiententabelle anklicken, Neuladen: `piz` in der Adresse und Zeile weiter markiert |
| `patientRowActions` | Übersicht: Doppelklick und Menü-Aktion „In Prozessen öffnen“ öffnen die Prozesse, der Stift die Stammdaten |
| `patientSearch` | Kopfzeile: Teil der PIZ, dann Teil des Namens eintippen, Treffer wählen: `piz` in der Adresse, Feld zeigt den Patienten |
| `patientLink` | Patient per Link öffnen, Neuladen, Tab und Sidebar wechseln: `piz` bleibt, `edit` fällt weg |
| `patientMasterData` | Neuen Patienten anlegen, Stammdaten ändern, speichern: Kopfzeile und Tabelle zeigen den Stand; gegen das echte System vorher die Datenbank zurücksetzen |
| `builderCreateAll` | Builder, Vorlage „Organoids“: jeden Feldtyp und ein Unterformular anlegen und beschriften, JSON-Ansicht des Entwurfs prüfen, speichern |
| `builderRemoveRestore` | Builder, Vorlage „Organoids“: Feld und Unterformular entfernen, in „Entfernt“ sehen, Feld wiederherstellen; Auswahlen und Bool-Voreinstellung setzen; JSON mit „Entfernte anzeigen“; speichern |
| `builderJsonView` | Builder, Vorlage „Organoids“, „JSON“: Karten und Baum, Formular ein- und ausklappen, Suche, „Im JSON zeigen“, Schließen ohne Änderung |

Funktionale Tests:

| Funktion | Szenario | Prüft |
|---|---|---|
| `dialogs` | `error_shown_to_user` | `reportError` zeigt Titel, Meldung und Details im Dialog und schreibt denselben Eintrag ins Log |

Die vollständige, aktuelle Liste samt Parametern steht in
[tests/README.md](tests/README.md). Die Unit- und Integrationstests (über 200
Dateien) liegen in der Ordnerstruktur von `src/` unter `tests/implementation/`.

### Neuen Systemtest anlegen

1. Fehlende Bausteine in `steps/<thema>.ts` ergänzen.
2. Ablauf in `scenarios/<name>.ts` schreiben (`async (app: App) => …`).
3. In `systemTests.test.ts` mit Name und Beschreibung eintragen.

Elemente werden nur über `data-testid` gefunden (Regel 7); fehlt eine ID, kommt
sie in den Code des Besitzers, nicht als anderer Selektor in den Test.

## Release und Deployment

- `01-deploy.sh`: Merge (`-b <Branch>`), Build, Versionserhöhung (`-v major|minor|patch|deploy`,
  `updateVersion.ts`), Commit (`-m`) und Push; `-d` deployt ohne Merge und
  Versionserhöhung; `-c` baut zusätzlich das Docker-Image und lädt es hoch,
  `-p` baut es ohne Hochladen.
- `Docker/Create_docker_image.sh`: baut und veröffentlicht das Image
  (`-e dev|test|prod`, `-p` ohne Push).
- Release-Version der Dokumentation: `docs/VERSION`.

## Typische Fehler

| Symptom | Behebung |
|---|---|
| `tsc`: `Cannot find type definition file for 'vite/client'` | `npm ci` |
| `Cannot find native binding` / `@rolldown/binding-…` | `npm ci` auf der aktuellen Plattform |
| ChromeDriver: `only supports Chrome version …` | Treiber aus dem `PATH` entfernen oder `SYSTEM_TEST_CHROMEDRIVER` setzen |
| Vitest: `--localstorage-file was provided without a valid path` | harmlos (Node 25) |

Mehr: [Betrieb, Fehlerbilder](docs/techdocs/operations.md#fehlerbilder).

## Dokumentation

| Wo | Was |
|---|---|
| [docs/techdocs/](docs/techdocs/) | Architektur, Schnittstellen, Konfiguration, Betrieb (für Menschen) |
| [docs/development/](docs/development/) | verbindliche Architekturregeln, Schnittstellen für die KI, Pläne |
| `docs/todo/` | Backlog (Epics, Stories, Tasks) |
| `docs/daily/` | Tagesberichte |
