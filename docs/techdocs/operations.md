# Betrieb

## Deployment

- `npm run build` prüft die Typen (`tsc -b`) und baut mit
  `configs/vite/vite.config.ts` nach `dist/`.
- `Docker/DOCKERFILE` baut die App in einer Node-Stufe (`npm install`,
  `npm run build`) und liefert `dist/` mit nginx aus.
  `Docker/Create_docker_image.sh` erstellt und veröffentlicht das Image.
- `01-deploy.sh` führt Merge, Build, Versionserhöhung (`updateVersion.ts`,
  Version in `package.json`), Commit und Push aus und baut auf Wunsch das
  Docker-Image (`-c`, `-p`).

## Laufender Betrieb

- Entwicklung im Container: `start.sh` führt `npm install` und
  `npm run run_docker` aus (Vite auf `0.0.0.0`, Datei-Polling).
- Die App lädt derzeit keine Laufzeit-Config; `public/config.json` wird vom
  neuen Code nicht gelesen.

## Fehlerbilder

| Symptom | Ursache | Behebung |
|---|---|---|
| Vitest meldet `--localstorage-file was provided without a valid path` | Hinweis von Node 25 beim Start der jsdom-Umgebung | harmlos, keine Aktion nötig |
