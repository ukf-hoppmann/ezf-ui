# TASK-141 — Selenium-Grundgerüst und erster Systemtest

## State

- Goal/Status: In Arbeit; Aufbau entschieden, Spec der Story aktualisiert.
- Next step: Umsetzung in einer neuen Sitzung mit Sonnet.
- Open:
  - keine
- Decided:
  - Vorgabe der Basis-URL ist https://et.localhost (2026-12-08)
  - Erster Test: Tab „Prozesse“, Sidebar-Eintrag „Builder“, Neuladen, Ansicht unverändert (2026-12-08)
  - Tests modular: wiederverwendbare Bausteine (Login, Navigation, Patientensuche …), dünne Starterschicht mit kurzer Beschreibung je Test (2026-12-08)
  - Aufbau: settings.ts mit einer Funktion, Bausteine als Funktionen unter steps/, Szenarien unter scenarios/, Starter systemTests.test.ts; Details in der Spec (2026-12-08)
  - Umsetzung immer in neuen Sitzungen mit Sonnet (2026-12-08)
- References: Spec ../STORY-012/STORY-012_spec.md; alte Tests auf Branch modularRefactor unter src_old/Tests/Selenium

State confirmed after entry 2026-12-08 — Aufbau bestätigt (cc0fecd125ce)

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
