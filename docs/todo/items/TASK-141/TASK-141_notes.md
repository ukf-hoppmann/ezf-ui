# TASK-141 — Selenium-Grundgerüst und erster Systemtest

## State

- Goal/Status: Plan vorgestellt; Basis-URL und erster Ablauf entschieden; Aufbau der Tests (Einstellungen, Bausteine, Starter) vorgeschlagen.
- Next step: Projektverantwortlicher bestätigt den Aufbau, dann Umsetzung.
- Open:
  - Aufbau: Einstellungen in einer Funktion, Bausteine als Funktionen statt Page-Object-Klassen, Starter als Liste der Szenarien (2026-12-08)
- Decided:
  - Vorgabe der Basis-URL ist https://et.localhost (2026-12-08)
  - Erster Test: Tab „Prozesse“, Sidebar-Eintrag „Builder“, Neuladen, Ansicht unverändert (2026-12-08)
  - Tests modular: wiederverwendbare Bausteine (Login, Navigation, Patientensuche …), dünne Starterschicht mit kurzer Beschreibung je Test (2026-12-08)
- References: Spec ../STORY-012/STORY-012_spec.md; alte Tests auf Branch modularRefactor unter src_old/Tests/Selenium

State confirmed after entry 2026-12-08 — Plan, Basis-URL, erster Ablauf, Aufbau (f1ba5c18105f)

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
