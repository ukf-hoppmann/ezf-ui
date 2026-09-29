# ezf-ui

Web-Oberfläche zum Backend von ET: React, TypeScript, Vite und MUI.

Die UI wird gerade als schlanker Core mit zur Laufzeit zuschaltbaren Plugins
neu aufgebaut. Der bisherige Stand liegt nur noch als Vorlage in `src_old/`
und wird weder gebaut noch importiert. Aufbau: [Architektur](docs/techdocs/architecture.md);
verbindliche Regeln: [docs/development/architecture.md](docs/development/architecture.md).

## Voraussetzungen

- Node.js mit npm (entwickelt mit Node 25)

## Befehle

| Befehl | Wirkung |
|---|---|
| `npm install` | Abhängigkeiten installieren |
| `npm run dev` | Dev-Server auf `http://localhost:5173` |
| `npm run run_docker` | Dev-Server für den Docker-Container (auf allen Interfaces, mit Polling) |
| `npm run build` | Typprüfung und Produktions-Build nach `dist/` |
| `npm run preview` | Den Build lokal ausliefern |
| `npm run lint` | ESLint über das Projekt (ohne `src_old`) |
| `npm test` | Implementierungstests mit Vitest; Details in [tests/README.md](tests/README.md) |

Die Sprache der Oberfläche wird aus dem Browser erkannt und lässt sich mit
`?lng=de|en|fr` in der URL setzen.

Build, Docker und Deployment: [Betrieb](docs/techdocs/operations.md).
