# Test-, CI- und Release-Audit fuer ezf-ui

Datum: 2026-07-01
Scope: aktueller Worktree inklusive uncommitted Aenderungen. Fokus auf Test-Wartbarkeit, CI-Gates, npm-Skripte, Typecheck, Lint, Build-/Release-Signale und Selenium-Teststruktur.

Nicht ausgefuehrt: Selenium/E2E-Tests, `npm test`, Vite-Builds, Formatter oder Codegen. Grund: Die Selenium-Tests benoetigen Browser/App/Backend und koennen Testdaten schreiben; Builds wuerden Artefakte erzeugen. Ausgefuehrt wurden nur lesende Inspektionen sowie Typecheck/Lint ueber die lokal vorhandenen Tooling-Dateien.

## Durchgefuehrte Pruefungen

- `tsc -b --pretty false`: erfolgreich, keine Ausgabe.
- `eslint .`: fehlgeschlagen mit 246 Problemen, davon 202 Errors und 44 Warnings.
- Inspektion von `package.json`, GitHub Actions Workflow, Vite-Konfiguration, Selenium-Tests, Helpern, Testdaten und vorhandenen Test-Stubs.
- Hinweis zur Audit-Umgebung: `node`, `npm` und `npx` waren in der Shell nicht direkt im `PATH`; TypeScript und ESLint wurden deshalb mit dem gebuendelten Node-Runtime-Pfad ausgefuehrt.

## Top-Findings

### 1. `npm test` ist als Release-Gate aktuell nicht belastbar

- Kategorie: Test-Infrastruktur / Release-Gate
- Impact: Hoch
- Datei/Zeile: `package.json:19`, `src/Tests/Selenium/login.spec.mjs:6`, `src/Tests/Selenium/login.spec.mjs:31`, `src/Tests/Selenium/patientAliquots.spec.mjs:7`
- Begruendung: Das Testskript fuehrt nur `src/Tests/Selenium/*.mjs` aus. Darunter liegen Dateien, die im aktuellen Worktree offensichtlich nicht lauffaehig sind: `login.spec.mjs` importiert `./Components/Pages.ts`, die im Testbaum nicht vorhanden ist, und verwendet `config.username`/`config.password` ohne sichtbare Definition. `patientAliquots.spec.mjs` ruft `testHelper.getConstants()` auf, obwohl die aktuelle `TestHelper`-Klasse diese Methode nicht bereitstellt. Damit ist `npm test` kein verlaesslicher Signalgeber fuer Releases.

### 2. Der einzige GitHub-Workflow ist manuell und schuetzt Pull Requests nicht

- Kategorie: CI-Abdeckung
- Impact: Hoch
- Datei/Zeile: `.github/workflows/Seleniumtest.yml:2`, `.github/workflows/Seleniumtest.yml:3`, `.github/workflows/Seleniumtest.yml:6`, `.github/workflows/Seleniumtest.yml:9`
- Begruendung: Push- und Pull-Request-Trigger sind auskommentiert; aktiv ist nur `workflow_dispatch`. Dadurch laufen die Selenium-Checks nicht automatisch bei Aenderungen und koennen Regressionen vor Merge/Release nicht blockieren.

### 3. Der CI-Workflow startet keine erkennbare Testumgebung

- Kategorie: CI-Zuverlaessigkeit
- Impact: Hoch
- Datei/Zeile: `.github/workflows/Seleniumtest.yml:20`, `.github/workflows/Seleniumtest.yml:21`, `.github/workflows/Seleniumtest.yml:23`, `src/Tests/Selenium/GeneralHelper/TestHelper.ts:45`
- Begruendung: Der Workflow installiert Dependencies und startet danach direkt Mocha gegen Selenium. Es ist kein Schritt sichtbar, der die Vite-App unter `http://localhost:5173`, ein Backend oder notwendige Testdaten bereitstellt. Die Tests erwarten diese lokale URL aber fest. Das macht den Workflow entweder nicht reproduzierbar oder von nicht dokumentierter externer Vorbedingung abhaengig.

### 4. CI prueft weder Lint noch Typecheck noch Build

- Kategorie: Release-Gate-Abdeckung
- Impact: Hoch
- Datei/Zeile: `.github/workflows/Seleniumtest.yml:20`, `.github/workflows/Seleniumtest.yml:23`, `package.json:12`, `package.json:17`
- Begruendung: Der Workflow fuehrt nur einen selektiven Mocha-Befehl aus. Die vorhandenen Skripte fuer Lint und Build werden nicht eingebunden, und es gibt kein eigenes Typecheck-Skript. Damit koennen TypeScript-, ESLint- oder Build-Regressionen unbemerkt bleiben, obwohl diese Checks fuer Release-Faehigkeit zentral sind.

### 5. ESLint ist aktuell rot und enthaelt mehr als Stilprobleme

- Kategorie: Lint-Gate / Codequalitaet
- Impact: Hoch
- Datei/Zeile: `package.json:17`, `src/Tests/Selenium/OverviewTests.ts:37`, `src/Tests/Selenium/OverviewTests.ts:61`, `src/Tests/Selenium/Components/SeleniumPatientOverview.ts:88`
- Begruendung: `eslint .` endet mit 202 Errors und 44 Warnings. Im Testbereich gibt es konkrete Beispiele wie die Komma-Verkettung nach einem `it`-Block in `OverviewTests.ts`, die als unbenutzter Ausdruck gewertet wird, sowie eine nutzlose Datumsumwandlung in `SeleniumPatientOverview.ts`. Da der Lint-Status rot ist und nicht in CI laeuft, ist der Check aktuell weder als lokales noch als automatisiertes Qualitaetssignal nutzbar.

### 6. Typecheck ist zwar gruen, aber nicht als eigener schneller Check modelliert

- Kategorie: Tooling / Entwicklerfeedback
- Impact: Mittel
- Datei/Zeile: `package.json:12`, `package.json:13`, `package.json:14`, `.github/workflows/Seleniumtest.yml:23`
- Begruendung: `tsc -b --pretty false` ist erfolgreich, aber es gibt kein separates `typecheck`-Skript. Typecheck ist nur in den Build-Skripten enthalten, und diese werden im Workflow nicht aufgerufen. Dadurch fehlt ein klarer, schneller und CI-faehiger Typecheck-Einstiegspunkt.

### 7. Testauswahl ist fragmentiert und deckt nicht den sichtbaren Testbestand ab

- Kategorie: Test-Orchestrierung
- Impact: Mittel bis hoch
- Datei/Zeile: `package.json:19`, `.github/workflows/Seleniumtest.yml:23`, `src/Tests/RunTests.sh:1`, `src/Tests/RunTests.sh:2`, `src/Tests/Selenium/createNewPatient.spec.js:5`
- Begruendung: Es gibt mindestens drei parallele Ausfuehrungswege: `npm test` fuer `.mjs`, den Workflow fuer genau `OverviewTests.ts --grep "filter"` und ein separates Shell-Skript fuer zwei TypeScript-Greps. Die generierte `.js`-Selenium-Datei wird von `npm test` nicht erfasst. Dadurch ist unklar, welche Tests Teil des offiziellen Release-Signals sind.

### 8. Selenium-Tests sind standardmaessig headful und lokal ausgerichtet

- Kategorie: CI-Kompatibilitaet / Flakiness
- Impact: Mittel bis hoch
- Datei/Zeile: `src/Tests/Selenium/GeneralHelper/TestHelper.ts:45`, `src/Tests/Selenium/GeneralHelper/TestHelper.ts:46`, `src/Tests/Selenium/OverviewTests.ts:23`, `src/Tests/Selenium/DetailTests.ts:18`
- Begruendung: Der zentrale Default ist `headless: false`, und die TypeScript-Suites uebergeben explizit `headless: false`. Das passt zu manueller lokaler Fehlersuche, ist aber als Default fuer CI riskant, weil Headless-Ausfuehrung dort normalerweise die stabilere und reproduzierbarere Betriebsart ist.

### 9. Fehlgeschlagene Tests koennen den Prozess endlos blockieren

- Kategorie: CI-Stabilitaet
- Impact: Hoch
- Datei/Zeile: `src/Tests/Selenium/OverviewTests.ts:28`, `src/Tests/Selenium/OverviewTests.ts:32`, `src/Tests/Selenium/GeneralHelper/TestHelper.ts:222`, `src/Tests/Selenium/GeneralHelper/TestHelper.ts:225`
- Begruendung: `OverviewTests` setzt `keepBrowserOpen: true`. Wenn ein Test fehlschlaegt, wartet `prepareAfterEach` mit `await new Promise(() => {})` endlos. Da der Workflow gerade `OverviewTests.ts` ausfuehrt, kann ein Fehler in CI zu einem haengenden Job statt zu einem klaren roten Ergebnis fuehren.

### 10. Viele Selenium-Interaktionen beruhen auf festen Sleeps statt Zustands-Waits

- Kategorie: Flakiness / Wartbarkeit
- Impact: Mittel
- Datei/Zeile: `src/Tests/Selenium/GeneralHelper/HelperFunctions.ts:32`, `src/Tests/Selenium/GeneralHelper/HelperFunctions.ts:39`, `src/Tests/Selenium/Components/SeleniumPatientOverview.ts:13`, `src/Tests/Selenium/Components/SeleniumPatientOverview.ts:55`, `src/Tests/Selenium/OverviewTests.ts:109`
- Begruendung: Zentrale Helper und Page Objects warten haeufig mit festen Zeiten, bevor Elemente gesucht oder Aktionen ausgefuehrt werden. Das macht Tests langsamer und anfaellig fuer Timing-Unterschiede zwischen lokalem Rechner, CI und Backend-Antwortzeiten.

### 11. E2E-Tests schreiben feste Testdaten ohne erkennbare Isolation oder Cleanup

- Kategorie: Testdaten / Seiteneffekte
- Impact: Hoch
- Datei/Zeile: `src/Tests/Selenium/GeneralHelper/TestHelper.ts:60`, `src/Tests/Selenium/GeneralHelper/TestHelper.ts:95`, `src/Tests/Selenium/OverviewTests.ts:49`, `src/Tests/Selenium/OverviewTests.ts:55`, `src/Tests/Selenium/DetailTests.ts:37`, `src/Tests/Selenium/DetailTests.ts:47`, `src/Tests/Selenium/createNewPatient.spec.js:43`
- Begruendung: Die Tests verwenden feste Patienten- und Prozessdaten und legen Patienten bzw. Prozessdaten an. Ein isolierter Testdatenraum, eindeutige Test-IDs pro Lauf oder Cleanup ist nicht sichtbar. Das erhoeht das Risiko, dass Testlaeufe voneinander abhaengen, Daten mehrfach anlegen oder durch Altzustand false positives/false negatives erzeugen.

### 12. Test-IDs sind an App-Code und Produktionsbuild gekoppelt

- Kategorie: Testbarkeit / Modulgrenzen
- Impact: Mittel
- Datei/Zeile: `src/Views/PatientManager/Overview/PatientOverview/PatientOverviewHeader.tsx:11`, `src/Views/Basics/FunctionalElements/TemplateLoader.tsx:12`, `src/Views/PatientManager/Overview/PatientOverview/PatientCoreDataView/PatientCoreDataView.tsx:13`, `src/Views/PatientManager/DetailView/ProcessManager/FormComponents/StepperButtons.tsx:13`, `src/Tests/Selenium/GeneralHelper/SeleniumIds.ts:33`
- Begruendung: Produktiver App-Code importiert Selenium-IDs direkt aus `src/Tests`. Dadurch haengt der App-Build an Dateien im Testbaum. Das macht Refactorings am Testaufbau riskanter und verwischt die Grenze zwischen Produktionscode und Test-Hilfsstruktur.

### 13. Selektoren sind stark an AG-Grid-Interna und generierte Label-Pfade gebunden

- Kategorie: Test-Wartbarkeit / Fragilitaet
- Impact: Mittel
- Datei/Zeile: `src/Tests/Selenium/Components/SeleniumPatientOverview.ts:56`, `src/Tests/Selenium/Components/SeleniumPatientOverview.ts:74`, `src/Tests/Selenium/patientAliquots.spec.mjs:111`, `src/Tests/Selenium/patientAliquots.spec.mjs:143`, `src/Tests/Selenium/GeneralHelper/SeleniumIds.ts:61`, `src/Tests/Selenium/GeneralHelper/SeleniumIds.ts:77`
- Begruendung: Die Tests greifen direkt auf AG-Grid-Strukturen wie `.ag-header-cell`, `.ag-popup`, `col-id` und `data-ref` zu. Zusaetzlich kodieren Selenium-IDs lange Prozess-/Feldlabel-Pfade. Kleine UI-, Grid- oder Label-Aenderungen koennen dadurch viele Tests brechen, ohne dass sich fachliches Verhalten geaendert hat.

### 14. `patientAliquots.spec.mjs` referenziert nicht zentral definierte IDs

- Kategorie: Test-Korrektheit
- Impact: Hoch fuer `npm test`
- Datei/Zeile: `src/Tests/Selenium/patientAliquots.spec.mjs:52`, `src/Tests/Selenium/patientAliquots.spec.mjs:56`, `src/Tests/Selenium/patientAliquots.spec.mjs:71`, `src/Tests/Selenium/patientAliquots.spec.mjs:166`, `src/Tests/Selenium/GeneralHelper/SeleniumIds.ts:33`
- Begruendung: Die Datei verwendet flache Keys wie `recursiveFormActions`, `aliquotIdFormField`, `recursiveFormSavedIndicator` und `processFormStep`. Die aktuelle zentrale ID-Struktur unter `SeleniumIds` ist aber verschachtelt und enthaelt diese Keys nicht auf dieser Ebene. In Kombination mit Finding 1 ist das ein konkretes Risiko, dass `npm test` schon vor einer fachlichen Assertion scheitert.

### 15. Mocha-Konfiguration und Shell-Hilfen wirken veraltet

- Kategorie: Test-Tooling-Wartbarkeit
- Impact: Niedrig bis mittel
- Datei/Zeile: `src/Tests/mocha.opts:3`, `src/Tests/mocha.opts:8`, `src/Tests/RunTests.sh:1`, `src/Tests/RunTests.sh:2`
- Begruendung: `mocha.opts` enthaelt neben Reporter-Optionen eine komplette Shell-Befehlszeile mit `clear && npx mocha ...`, was keine saubere Mocha-Option ist. `RunTests.sh` enthaelt zwei lose `npx mocha`-Befehle ohne Shebang, Fehlerbehandlung oder erkennbare Einbindung in `package.json`. Das beguenstigt driftende lokale Testwege.

## Einschaetzung

Das groesste Risiko liegt nicht darin, dass gar keine Tests existieren, sondern dass die vorhandenen Signale nicht eindeutig, nicht automatisiert und teilweise nicht lauffaehig sind. Fuer Release-Sicherheit waeren zuerst die offiziellen Gates zu klaeren: ein lauffaehiges `npm test`, ein separater Typecheck, ein gruener Lint-Status und ein CI-Workflow, der diese Gates automatisch und reproduzierbar ausfuehrt.

Danach sollte die Selenium-Schicht stabilisiert werden: Headless-/CI-Defaults, keine endlosen Debug-Waits, isolierte Testdaten, weniger feste Sleeps und weniger Kopplung an AG-Grid-Interna. Die Testabdeckung fuer Prozess-/Formularlogik sollte perspektivisch nicht allein von E2E-Tests abhaengen; der vorhandene `ProcessManager.test.tsx` ist aktuell nur ein leerer Stub und liefert kein nutzbares Feedback.
