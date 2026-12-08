# STORY-012 — Spec: Selenium für Systemtests einrichten

(Erste Fassung als TASK-021_spec.md vom 2026-10-20; überarbeitet 2026-12-08.)

## Ziel

Systemtests laufen im Browser gegen die laufende App. Der erste Test prüft: Tab wählen, Sidebar-Eintrag wählen, Seite neu laden, Ansicht unverändert. Der Projektverantwortliche passt wichtige Einstellungen an einer Stelle an und sieht in einer dünnen Starterschicht, welche Tests es gibt.

## Festlegungen

- Läufer ist Vitest; Browseransteuerung mit `selenium-webdriver` und `@types/selenium-webdriver` (freigegeben). Kein mocha, kein `chromedriver`-Paket (Selenium Manager holt die Treiber, ein Treiber im `PATH` wird genutzt).
- Browser: Chrome und Firefox.
- Zwei Modi mit denselben Tests:
  - lokal beim Projektverantwortlichen gegen App, Backend und DB unter `https://et.localhost` (Vorgabe der Basis-URL); die App wird vorausgesetzt und nicht vom Test gestartet;
  - in der Cloud headless in Chrome gegen den Dev-Server und ein Replay-Backend aus `tests/fixtures/backend/` (TASK-142).
- Anmeldung: Erscheint `core.login-page`, klickt der Test `core.login-button`; das Backend meldet ohne Zugangsdaten an.
- Daten: die Testpatienten aus EZF-Backend `docs/TestCases`; Systemtests lesen sie nur. Tests, die speichern, legen eigene Patienten mit PIZ `98xxxxxx` an. Empfohlene Fälle: James Bond `00700700` (Standard), Sham Phoo `05687261` und Klara Fall `05687262` (mehrdeutige Suche), Ann Geber `00000000` (führende Nullen), Pippilotta … Langstrumpf `15282096` (überlanger Name), Null Pointer `12312345` (HumGen-Template), Para Noid `30116626` (Organoids, inaktive Prozesse, Unterformulare).
- Elemente werden nur über Test-IDs gefunden (Regel 7); Zustände werden an diesen Elementen gelesen (z. B. `aria-selected`, `aria-current`). Die Test-IDs werden direkt aus den `testIds.ts` der Besitzer importiert (ohne React). Fehlt eine Test-ID, kommt sie in den Code des Besitzers (Regel 7.3).
- Systemtests laufen nicht in `npm test`, sondern mit `npm run test:system`.

## Aufbau

Ordner `tests/implementation/system/`:

- **`settings.ts`:** eine Funktion `systemTestSettings()`, die alle Einstellungen zurückgibt; der Projektverantwortliche ändert nur hier:
  - `browsers` (`"chrome"`, `"firefox"` oder beide), Vorgabe `["chrome"]`
  - `headless`, Vorgabe `false`
  - `baseUrl`, Vorgabe `https://et.localhost`
  - `run`: Namen der Tests, die laufen; leer heißt alle
  - `keepBrowserOpen`, Vorgabe `false`
  - `screenshotOnFailure`, Vorgabe `true` (Ablage außerhalb des Repos oder in einem ignorierten Ordner)
  - `waitSeconds` (Wartezeit auf Elemente), Vorgabe `10`
  - `slowDownMs` (Pause zwischen Schritten zum Zuschauen), Vorgabe `0`
  - Umgebungsvariablen dürfen einzelne Werte überschreiben (für die Cloud, TASK-142); ohne sie gelten die Werte der Funktion.
- **`systemTests.test.ts`, Starter:** die einzige Testdatei. Sie listet die Tests als Name → kurze Beschreibung und Szenario-Funktion und übergibt die Liste an `runSystemTests`. `runSystemTests` legt je Browser und Test einen Vitest-Test an, überspringt Tests, die nicht in `run` stehen, öffnet vor jedem Test einen Browser und schließt ihn danach (außer `keepBrowserOpen`), Screenshot bei Fehler.
- **`scenarios/`:** ein Testablauf pro Datei, eine exportierte Funktion `(app: App) => Promise<void>`; Szenarien bestehen aus Bausteinen und enthalten keine Einstellungen und keine Selenium-Details.
- **`steps/`:** wiederverwendbare Bausteine als Funktionen, die `app` bekommen. `App` enthält den WebDriver und die Einstellungen. `browser.ts`: Browser starten und schließen, Element per Test-ID finden, warten, klicken, Text eingeben, `slowDownMs` beachten. Fachliche Bausteine je Datei (`login.ts`, `navigation.ts`, später `patientSearch.ts` …). Ein Baustein, den mehrere Szenarien brauchen, wird nicht kopiert.

## Erste Tests

- `login`: App öffnen, anmelden, Tab-Leiste `core.tab-bar` sichtbar.
- `navigationReload`: anmelden, Tab „Prozesse“ (`core.nav-tab.process-manager.processes`), Sidebar-Eintrag „Builder“ (`core.sidebar-item.process-manager.processes.process-builder.editor`), Seite neu laden; danach dieselbe Adresse, Tab `aria-selected="true"`, Sidebar-Eintrag `aria-current="page"`, `process-builder.editor-page` sichtbar.

## Dokumentation

`tests/README.md` beschreibt: Voraussetzungen (laufende App und Backend, installierte Browser), Aufruf, `settings.ts` mit allen Einstellungen, wie ein neuer Test als Szenario und Starter-Eintrag hinzukommt, und die Regel, bei jedem Systemtest zu prüfen, ob die Test-IDs mitgeplant sind. Der Hinweis „noch keine Tests“ entfällt.
