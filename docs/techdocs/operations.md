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
- Die App lädt beim Start `/config.json` (Quelle: `public/config.json`, steht
  in der `.gitignore`). Jede Umgebung braucht eine gültige Datei: die Vorlage
  `configs/config.example.json` nach `public/config.json` kopieren, mindestens
  nötig ist `{ "plugins": {} }`; Felder siehe `configuration.md`. Fehlt sie oder ist
  sie ungültig, startet die App nicht und zeigt einen Hinweis.

## Fehlerbilder

| Symptom | Ursache | Behebung |
|---|---|---|
| Beim Start erscheint „Die Anwendung ist falsch konfiguriert“ und sonst nichts | `config.json` fehlt, ist leer, kein JSON, schemawidrig oder nennt ein Plugin, das es im Build nicht gibt | Code und Fehlerliste in den technischen Details lesen (`config-unreachable`, `config-not-json`, `config-invalid`, `config-unknown-plugin`), Datei korrigieren, Seite neu laden |
| Nach dem Start erscheint „Einige Funktionen sind nicht verfügbar …“ | ein Plugin ist kaputt (Manifest, `index.ts`, `requires`) oder sein Import ist fehlgeschlagen; die genannten betroffenen Plugins sind deshalb inaktiv, der Rest läuft | Code und Grund je Plugin in den technischen Details lesen (Codes siehe `interfaces.md`, „Plugins“); mit der Fehler-ID den Log-Eintrag finden |
| Vitest meldet `--localstorage-file was provided without a valid path` | Hinweis von Node 25 beim Start der jsdom-Umgebung | harmlos, keine Aktion nötig |
| `tsc`: `Cannot find type definition file for 'vite/client'` bzw. `'node'` | `node_modules` ist leer oder unvollständig | `npm ci` auf der aktuellen Plattform |
| Vite oder Vitest: `Cannot find native binding` bzw. `Cannot find module '@rolldown/binding-…'` | `node_modules` wurde auf der anderen Plattform installiert (Container Linux, Mac darwin) | auf der aktuellen Plattform `npm ci` ausführen; ein einfaches `npm i` ergänzt die fehlende native Variante nicht |
