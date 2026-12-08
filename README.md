# ezf-ui

Web-Oberfläche zum Backend von ET: React, TypeScript, Vite und MUI.

Die UI wird gerade als schlanker Core mit zur Laufzeit zuschaltbaren Plugins
neu aufgebaut. Der bisherige Stand liegt nur noch als Vorlage in `src_old/`
und wird weder gebaut noch importiert. Aufbau: [Architektur](docs/techdocs/architecture.md);
verbindliche Regeln: [docs/development/architecture.md](docs/development/architecture.md).

## Voraussetzungen

- Node.js ab 23.6 mit npm (entwickelt mit Node 25). ESLint lädt die
  TypeScript-Regeln in `configs/eslint/` ohne Build; das kann Node erst ab
  dieser Version.

## Befehle

| Befehl | Wirkung |
|---|---|
| `npm install` | Abhängigkeiten installieren (mit dem Store kamen `@reduxjs/toolkit` und `react-redux` hinzu: nach dem Wechsel auf diesen Stand einmal `npm ci` ausführen; ebenso für `ag-grid-community`, `ag-grid-react` und `@ag-grid-community/locale` der geteilten Tabelle) |
| `npm run dev` | Dev-Server auf `http://localhost:5173` |
| `npm run run_docker` | Dev-Server für den Docker-Container (auf allen Interfaces, mit Polling) |
| `npm run build` | Typprüfung, ESLint und Produktions-Build nach `dist/`; bricht bei Typ- oder Lint-Fehlern ab |
| `npm run preview` | Den Build lokal ausliefern |
| `npm run lint` | ESLint über das Projekt (ohne `src_old`), einschließlich der Importgrenzen aus den Architekturregeln |
| `npm test` | Implementierungstests mit Vitest; Details in [tests/README.md](tests/README.md) |
| `npm run test:system` | Systemtests im Browser (Selenium) gegen die laufende App; Voraussetzungen und Einstellungen in [tests/README.md](tests/README.md#systemtests-selenium) |
| `npm run test:system:replay` | dieselben Systemtests ohne echtes Backend: Replay-Server (Mitschnitte aus `tests/fixtures/backend/`) und App starten mit dem Testlauf, Chrome headless; in der Cloud mit `SYSTEM_TEST_CHROMEDRIVER`, siehe [tests/README.md](tests/README.md#replay-modus-cloud) |

Die Sprache der Oberfläche wird aus dem Browser erkannt und lässt sich mit
`?lng=de|en|fr` in der URL setzen.

Jede Ansicht hat eine eigene Adresse der Form `/<Besitzer>/<Name>` (z. B.
`/example/overview`) und übersteht ein Neuladen; `/` führt zur Startansicht.

Ohne Anmeldung zeigt die App nur eine Login-Seite; Anmelden und Abmelden laufen
über das Backend. Zum Entwickeln werden zwei Dateien gebraucht, beide aus den
Vorlagen in `configs/`: `public/config.json` (Backend-Adresse `api.url`, Logging;
Vorlage `config.example.json`) und `public/plugins.json` (welche Plugins laufen;
Vorlage `plugins.example.json`). `config.json` steht in der `.gitignore`;
`plugins.json` liegt im Git, weil sie nichts Geheimes enthält (später kommt die
Auswahl aus dem Backend). Die UI wird
über `https://et.localhost` aufgerufen (siehe [Betrieb](docs/techdocs/operations.md)).

Im Dev-Server zeigt `/dev/core/dialogs` (z. B. `http://localhost:5173/dev/core/dialogs`)
eine Seite, die Hinweise, Rückfragen, die Dialog-Warteschlange und
`reportError` per Button auslöst. Sie ist nicht im Produktions-Build enthalten.

Build, Docker und Deployment: [Betrieb](docs/techdocs/operations.md).
