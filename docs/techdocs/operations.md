# Betrieb

## Deployment

- `npm run build` prüft die Typen (`tsc -b`), führt ESLint aus (einschließlich
  der Architekturregeln) und baut mit `configs/vite/vite.config.ts` nach
  `dist/`. Ein Typ- oder Lint-Fehler bricht den Build ab, damit auch im
  Deploy-Skript und im Docker-Build.
- `Docker/DOCKERFILE` baut die App in einer Node-Stufe (`npm install`,
  `npm run build`) und liefert `dist/` mit nginx aus.
  `Docker/Create_docker_image.sh` erstellt und veröffentlicht das Image.
- `01-deploy.sh` führt Merge, Build, Versionserhöhung (`updateVersion.ts`,
  Version in `package.json`), Commit und Push aus und baut auf Wunsch das
  Docker-Image (`-c`, `-p`).

## Laufender Betrieb

- Entwicklung im Container: `start.sh` führt `npm ci` und
  `npm run run_docker` aus (Vite auf `0.0.0.0`, Datei-Polling). Der Container
  bindet das Projekt ein und nutzt dasselbe `node_modules` wie der Mac;
  nach einem Wechsel der Plattform muss neu installiert werden (siehe
  Fehlerbilder).
- Die App lädt beim Start `/config.json` (Quelle: `public/config.json`) und, wenn der
  Nutzer angemeldet ist, `/plugins.json` (Quelle: `public/plugins.json`); beide
  liegen im Git (`config.json` darf nichts Geheimes enthalten). Jede Umgebung
  braucht zwei gültige Dateien: im Deployment die Vorlagen
  `configs/config.example.json` und `configs/plugins.example.json` nach
  `public/` kopieren und anpassen; in der Entwicklung sind sie aus dem Repo da. Mindestens nötig sind `{ "api": { "url": "…" } }` und
  `{ "plugins": {} }`; Felder siehe `configuration.md`. Fehlt eine oder ist
  sie ungültig, startet die App nicht und zeigt einen Hinweis.
- `api.url` ist die vollständige Adresse des Backends. Die Weiterleitung des
  Backends nach dem Login (`redirectafterlogin`) muss auf die Adresse der UI
  zeigen, und UI und Backend müssen unter derselben Domain liegen, damit das
  Anmelde-Cookie mitgesendet wird. In der lokalen Entwicklung läuft das über
  den nginx der Instanz (Repository `EZF-Docker`): `https://et.localhost` führt
  zum Vite-Server im Container `frontend`, `https://backend.et.localhost` zum
  Backend; in `public/config.json` steht dann `"url": "https://backend.et.localhost"`.
  Die UI deshalb über `https://et.localhost` aufrufen, nicht über `localhost:5173`.

## Fehlerbilder

| Symptom | Ursache | Behebung |
|---|---|---|
| Beim Start erscheint „Die Anwendung ist falsch konfiguriert“ und sonst nichts | `config.json` oder `plugins.json` fehlt, ist leer, kein JSON, schemawidrig, oder `plugins.json` nennt ein Plugin, das es im Build nicht gibt | Code und Fehlerliste in den technischen Details lesen (`config-unreachable`, `config-not-json`, `config-invalid`, `config-unknown-plugin`), Datei korrigieren, Seite neu laden |
| Beim Start steht das Layout mit der Warnung „Keine Verbindung zum Server“ und sonst nichts, die Zahl der Versuche steigt | das Backend antwortet auf `/isAuthenticated` nicht oder mit einem anderen Status als 200, 401, 407; oft ist `api.url` falsch oder das Backend läuft nicht | `api.url` und Backend prüfen; die App startet von selbst, sobald das Backend antwortet (Abstand `api.connection.retryIntervalSeconds`), ein Neuladen ist nicht nötig |
| Während der Arbeit erscheint die Warnung „Keine Verbindung zum Server“, später die Login-Seite mit „Sie wurden abgemeldet, weil die Verbindung zum Server verloren ging“ | das Backend antwortet auf `/isAuthenticated` nicht; nach `api.connection.logoutAfterSeconds` ohne Erfolg meldet die App lokal ab | Backend prüfen, danach erneut anmelden; die Warnung verschwindet von selbst, sobald ein Test klappt |
| Es erscheint nur die Login-Seite, obwohl man angemeldet war | das Anmelde-Cookie fehlt (UI und Backend unter verschiedenen Domains, Cookie abgelaufen) oder eine Anfrage bekam 401/407 | erneut anmelden; Domains prüfen (siehe oben) |
| Nach dem Start erscheint „Einige Funktionen sind nicht verfügbar …“ | ein Plugin ist kaputt (Manifest, `index.ts`, `requires`) oder sein Import ist fehlgeschlagen; die genannten betroffenen Plugins sind deshalb inaktiv, der Rest läuft | Code und Grund je Plugin in den technischen Details lesen (Codes siehe `interfaces.md`, „Plugins“); mit der Fehler-ID den Log-Eintrag finden |
| Nach dem Start erscheint „Unbekannte Funktionen in der Konfiguration“ mit Einträgen wie `patient: tabel` | `plugins.json` enthält unter `plugins.<id>.features` einen Namen, den das Manifest des Plugins nicht deklariert (meist ein Tippfehler); die Funktion bleibt aus | Namen in `plugins.json` mit den `features` in `plugin.json` des Plugins vergleichen und korrigieren, danach die Seite neu laden. Deklarierte Features ohne Eintrag erscheinen nur im Backend-Log (Aktion `resolve-features`, Level `warn`) |
| Vitest meldet `--localstorage-file was provided without a valid path` | Hinweis von Node 25 beim Start der jsdom-Umgebung | harmlos, keine Aktion nötig |
| `tsc`: `Cannot find type definition file for 'vite/client'` bzw. `'node'` | `node_modules` ist leer oder unvollständig | `npm ci` auf der aktuellen Plattform |
| Vite oder Vitest: `Cannot find native binding` bzw. `Cannot find module '@rolldown/binding-…'` | `node_modules` wurde auf der anderen Plattform installiert (Container Linux, Mac darwin) | auf der aktuellen Plattform `npm ci` ausführen; ein einfaches `npm i` ergänzt die fehlende native Variante nicht |
| `npm run test:system`: `session not created: This version of ChromeDriver only supports Chrome version …` | der Treiber im `PATH` passt nicht zur Browserversion | den Treiber aus dem `PATH` entfernen (Selenium Manager lädt dann den passenden) oder aktualisieren; in der Cloud den passenden Treiber laden und `SYSTEM_TEST_CHROMEDRIVER` setzen; Details in [tests/README.md](../../tests/README.md#systemtests-selenium) |
| `npm run test:system:replay`: Ein Test scheitert, am Ende steht „Anfragen ohne Mitschnitt“ | der Ablauf ruft Endpunkte auf, die in `tests/fixtures/backend/` fehlen (Antwort 404) | den Ablauf gegen das echte System als HAR aufnehmen und mit `harToFixtures.ts` umwandeln; Details in [tests/README.md](../../tests/README.md#replay-modus-cloud) |
