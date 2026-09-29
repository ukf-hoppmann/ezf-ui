# STORY-001 — Spec: Neustart-Gerüst mit leerer App-Shell

Grundlage: `docs/development/architecture.md` (Regeln 0–8) und Scope
`migration` (`docs/development/architecture/migration.md`). Entscheidungen:
`STORY-001_notes.md`.

## Ergebnis

Ein neues `src` mit den Schichten `app` und `core` startet eine leere
App-Shell. Der bisherige Stand liegt unverändert in `src_old`, die alte
Tool-Konfiguration in `src_old/misc/`.

## Umfang

### Alter Stand

- Der Inhalt des bisherigen `src/` liegt in `src_old/`.
- In `src_old/misc/` liegen: `package.json`, `package-lock.json`,
  `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`,
  `eslint.config.js`, `index.html`, `configs/vite/*`,
  `script_collections.txt`, `.codex/`.
- Gelöscht: `DOCKERFILE` im Wurzelverzeichnis, `.devcontainer/`.
- Unverändert: `Docker/`, `00-run_docker.sh`, `01-deploy.sh`, `start.sh`,
  `updateVersion.ts`, `.dockerignore`, `.prettierrc`, `public/favicon/`.

### Neue Tool-Konfiguration

- `package.json`: Name `ezf-ui`, Version wie bisher; Skripte `dev`,
  `run_docker` (von `start.sh` genutzt), `build`, `lint`, `test`. Nur Pakete,
  die der neue Code oder die Werkzeuge brauchen, getrennt nach
  `dependencies` und `devDependencies`; `ts-command-line-args` für
  `updateVersion.ts`.
- TypeScript-Konfiguration für `src`, `tests` und `configs`.
- ESLint ignoriert `dist` und `src_old`.
- Vite-Konfiguration unter `configs/vite/`: Basis und Docker-Dev (Host
  `0.0.0.0`, Polling); Vitest-Konfiguration ebenda.
- `index.html` mit Einstieg `src/app/main.tsx`, bisherigem Favicon und Titel.
- `.gitignore` ohne Einträge für die alten Test- und Audit-Artefakte.

### Core

- i18n: eigene i18next-Instanz, Namensraum `core`, Sprachen de, en, fr,
  Fallback de, Spracherkennung im Browser. Minimale Texte (App-Titel).
- Theme: MUI-Standard-Theme mit hellem und dunklem Farbschema.
- `RootLayout`: AppBar mit App-Titel, leerer Hauptbereich für spätere Routen.
- Test-IDs des Core nach Regel 7: `core.root-layout`, `core.app-bar`,
  `core.main`.
- Öffentliche API ausschließlich über `src/core/index.ts`.

### App

- `src/app/main.tsx` initialisiert i18n und rendert das `RootLayout` mit
  Theme; importiert nur die öffentliche API des Core.

### Tests

- Vitest-Tests unter `tests/implementation/unit/` für i18n (Sprache,
  Fallback) und `RootLayout` (Test-IDs, Titel).
- `tests/README.md` mit den Befehlen für die Implementierungstests und einem
  Hinweis, wie die alten Selenium-Tests in `src_old` gestartet würden.

## Nicht im Umfang

- Laden und Prüfen der Config (`STORY-003`).
- Router und Navigation (`STORY-004`), Store, API und Auth (`STORY-005`).
- ESLint-Prüfung der Importgrenzen (`STORY-002`).
- UKF-Farbschema und Übernahme alter Übersetzungen.
- Systemtests mit Selenium.

## Abnahme

- `src_old` wird weder gebaut noch importiert.
- Nach frischem `npm install` laufen `tsc -b`, `eslint .`, `npm test` und
  `npm run build` fehlerfrei.
- Die App startet im Browser mit AppBar und Titel ohne Konsolenfehler;
  `?lng=en` zeigt den englischen Titel.
- `docs/techdocs` und `README.md` beschreiben Aufbau und Befehle.
