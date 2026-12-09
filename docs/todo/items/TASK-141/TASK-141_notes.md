# TASK-141 — Selenium-Grundgerüst und erster Systemtest

## State

- Goal/Status: Abgeschlossen; vom Projektverantwortlichen bestätigt (2026-12-09).
- Next step: keiner.
- Open:
  - keine
- Decided:
  - Vorgabe der Basis-URL ist https://et.localhost (2026-12-08)
  - Erster Test: Tab „Prozesse“, Sidebar-Eintrag „Builder“, Neuladen, Ansicht unverändert (2026-12-08)
  - Tests modular: wiederverwendbare Bausteine (Login, Navigation, Patientensuche …), dünne Starterschicht mit kurzer Beschreibung je Test (2026-12-08)
  - Aufbau: settings.ts mit einer Funktion, Bausteine als Funktionen unter steps/, Szenarien unter scenarios/, Starter systemTests.test.ts; Details in der Spec (2026-12-08)
  - Umsetzung immer in neuen Sitzungen mit Sonnet (2026-12-08)
  - Umgesetzt wie in der Spec; SYSTEM_TEST_* überschreiben einzelne Einstellungen; Läufer ohne React-Plugin, Umgebung node (2026-12-08)
  - Lokaler Lauf `npm run test:system` gegen et.localhost grün (Projektverantwortlicher) (2026-12-09)
- References: Spec ../STORY-012/STORY-012_spec.md; alte Tests auf Branch modularRefactor unter src_old/Tests/Selenium

State confirmed after entry 2026-12-09 — Abschluss bestätigt (5d4a5af773db)

## 2026-12-08 — Plan, Basis-URL, erster Ablauf, Aufbau

### Discussed

- Plan in fünf Abschnitten vorgestellt (Läufer, Starter, Browser-Hilfe und erster Test, Doku, Integration).
- Die App läuft beim Projektverantwortlichen laut Mitschnitten unter https://et.localhost, nicht unter http://localhost:5173 wie in der Spec.
- Der Projektverantwortliche wünscht: Browser, Headless und andere wichtige Einstellungen in einer Funktion, die er einfach anpasst; wiederverwendbare Bausteine statt Wiederholung; eine dünne Starterschicht, die die Tests mit kurzer Beschreibung sammelt.
- Die alten Tests (src_old/Tests/Selenium) sind auf development gelöscht (a77f570a), liegen aber noch auf dem Branch modularRefactor: TestHelper mit TEST_CONSTANTS und prepareBrowser, Page-Object-Klassen (BasePage, SeleniumPatientOverview), HelperFunctions, Suiten mit browsersToTest.
- Vorschlag: settings.ts mit einer Funktion für alle Einstellungen; Bausteine unter steps/ als Funktionen; Szenarien unter scenarios/; ein Starter systemTests.test.ts mit der Liste der Szenarien und Auswahl über die Einstellungen.

### Decided

- Basis-URL https://et.localhost als Vorgabe (Projektverantwortlicher).
- Erster Test über Prozesse → Builder (Projektverantwortlicher).
- Modularer Aufbau mit Bausteinen und dünnem Starter (Projektverantwortlicher).

### Open

- Bestätigung der konkreten Form des Aufbaus.

## 2026-12-08 — Aufbau bestätigt

### Discussed

- Vorschlag aus dem vorigen Eintrag mit Beispielen für settings.ts, Starter und Szenario.

### Decided

- Offen vom 2026-12-08 (Form des Aufbaus) erledigt: Aufbau wie vorgeschlagen; Bausteine als Funktionen, nicht als Page-Object-Klassen (Projektverantwortlicher). Die Spec der Story ersetzt den Starter start.ts durch settings.ts und systemTests.test.ts.
- Die Umsetzung läuft in neuen Sitzungen mit dem Modell Sonnet (Projektverantwortlicher).

### Open

- keine

## 2026-12-08 — Umsetzung in der Cloud-Sitzung

### Discussed

- Aufbau nach der Spec umgesetzt: `configs/vite/vitest.system.config.ts`, `npm run test:system`, `tests/implementation/system/` mit `settings.ts`, `steps/` (`browser`, `login`, `navigation`, `runSystemTests`), `scenarios/` (`login`, `navigationReload`) und Starter `systemTests.test.ts`; Doku in `tests/README.md`, `README.md`, `docs/techdocs/operations.md`.
- Abweichungen und Feinheiten: Der lokale Zweig `development` war veraltet und wurde auf `origin/development` gesetzt. Die Vitest-Konfiguration erbt nicht von `vite.config` (kein React-Plugin nötig, Umgebung `node`). `acceptInsecureCerts` wird vor `forBrowser` gesetzt, weil `withCapabilities` die Fähigkeiten ersetzt. Der Sidebar-Slot im Szenario ist `process-manager.processes` (aus der Test-ID der Spec abgeleitet). Alle benötigten Test-IDs gab es schon; an `src/` wurde nichts geändert.
- Geprüft in der Cloud: `npm test` (228 Dateien, 2768 Tests grün, 16 übersprungen), `npx tsc -b` und `npx eslint .` ohne Fehler. `npm run test:system` mit Dev-Server und `SYSTEM_TEST_HEADLESS=true`: Die Tests starten, scheitern aber vor dem Laden der App, weil der ChromeDriver im PATH (147) nicht zu Chrome (158) passt und Selenium Manager den passenden Treiber wegen des Proxys nicht laden kann. `SYSTEM_TEST_RUN=login` lässt `navigationReload` als übersprungen erscheinen; ein unbekannter Browser in `SYSTEM_TEST_BROWSERS` wird gemeldet.
- Nicht geprüft: Browserstart, Laden der App, Anmeldung, die Szenarien selbst, Firefox.

### Decided

- TASK-141 bleibt `In progress`; Abschlusskriterium 5 (grüner Lauf lokal) ist offen.

### Open

- Lokaler Lauf beim Projektverantwortlichen; Fehler im Gerüst oder in den Selektoren zeigen sich erst dort.

## 2026-12-09 — Lokaler Lauf grün

### Discussed

- Der Projektverantwortliche meldet: `npm run test:system` (gegen https://et.localhost) und `npm run test:system:replay` (TASK-142) laufen lokal grün.

### Decided

- Offen vom 2026-12-08 (lokaler Lauf) erledigt: Abschlusskriterium 5 erfüllt; TASK-141 auf Awaiting confirmation.
- Der Treiber-Hinweis für die Cloud gehört zu TASK-142 und ist dort weiter offen.

### Open

- Ob auch Firefox lokal gelaufen ist, ist nicht gemeldet.

## 2026-12-09 — Abschluss bestätigt

### Discussed

- Der Projektverantwortliche bestätigt den Abschluss.

### Decided

- Status Completed, ins Archiv verschoben (Projektverantwortlicher, 2026-12-09).

### Open

- keine
