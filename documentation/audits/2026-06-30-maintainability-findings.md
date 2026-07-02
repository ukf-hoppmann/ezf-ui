# Wartbarkeits- und Aufraeum-Audit: Befunde

Stand: 2026-06-30

Dieses Audit bewertet produktiven App-Code, Build-/Deploy-Konfiguration, Dokumentation und Repo-Artefakte. Testcode wurde nur als Kontext betrachtet. Security- und Testverbesserungen sind bewusst nicht Teil dieses Befunds.

## Baseline

- `npx tsc -b --pretty false`: erfolgreich, Exit-Code 0.
- ESLint maschinenlesbar ueber `npx eslint . --format json`: fehlgeschlagen, Exit-Code 1.
- ESLint-Summe: 202 Errors, 44 Warnings, 69 Dateien mit Meldungen, davon 94 Errors automatisch fixbar.
- Groesste ESLint-Regelcluster: `prefer-const` 75, `@typescript-eslint/no-explicit-any` 55, `react-hooks/exhaustive-deps` 25, `react-refresh/only-export-components` 19, `@typescript-eslint/no-unused-expressions` 13, `react-hooks/set-state-in-effect` 13, `react-hooks/rules-of-hooks` 10.
- Import-Graph ab `src/main.tsx`: 120 von 134 `src`-Code-Dateien erreichbar. Ausserhalb von `src/Tests` nicht erreichbar: `src/App.tsx`, `src/Views/Basics/BasicElements/BaseTable/Filter/AgGridFilterAdapter.ts`, `src/Views/Basics/BasicElements/BaseTable/UrlSearchParameterBuilder.ts`, `src/vite-env.d.ts`.
- `src/vite-env.d.ts` ist kein Loeschkandidat, weil es ein ambient Typfile fuer Vite ist.
- Working Tree war vor dem Audit bereits nicht clean: mehrere Dateien in `src/Redux`, `src/Tests` und RecursiveForms waren modifiziert, `src/Tests/RunTests.sh` war untracked. Die Befunde beziehen sich auf diesen aktuellen Working Tree.

## Priorisierte Befunde

### F1 - Sicher - ESLint ist rot und verdeckt echte Wartbarkeitssignale

Evidenz: `eslint.config.js:10` nutzt `js.configs.recommended` und `tseslint.configs.recommended`; der aktuelle ESLint-Lauf meldet 202 Errors und 44 Warnings.

Risiko/Wirkung: Solange die Baseline rot ist, sind neue Probleme schwer von Altlasten zu trennen. Besonders kritisch sind nicht die mechanischen `prefer-const`-Treffer, sondern Hook-Regelverletzungen und breite `any`-Typen.

Empfehlung: Lint-Arbeit in drei Bloecke trennen: mechanische Fixes, React-Hook-Korrekturen, Typgrenzen. Nicht alles in einem grossen Refactor mischen.

Naechster Schritt: Erst die sicher mechanischen `prefer-const`, `no-var`, `no-extra-boolean-cast` und `no-unused-expressions` bereinigen, danach Hook- und Typbefunde gezielt angehen.

### F2 - Sicher - Bedingte Hook-Aufrufe in Builder-Field-Komponenten

Evidenz: `BuilderStringField.tsx:18` und `BuilderDateTimeField.tsx:20` nutzen `props.dragFunction ?? useDraggable(...)`. ESLint meldet dasselbe Muster fuer acht Builder-Komponenten: Boolean, Date, DateTime, Enum, Float, Form, Integer, String.

Risiko/Wirkung: React Hooks muessen in jeder Render-Phase in derselben Reihenfolge laufen. Ein optionaler Hook-Aufruf kann bei Prop-Aenderungen zu falscher Hook-Zuordnung und schwer reproduzierbaren UI-Fehlern fuehren.

Empfehlung: `useDraggable` immer im Component Body aufrufen oder die Komponenten in draggable/nicht-draggable Varianten aufteilen. Die gemeinsame Darstellung kann als reine Presentational-Komponente ausgelagert werden.

Naechster Schritt: Ein Builder-Field-Muster refactoren und danach alle acht Feldtypen mechanisch angleichen.

### F3 - Sicher - Hooks und Komponenten werden ausserhalb stabiler Component-Grenzen verwendet

Evidenz: `OverviewRootLayout.tsx:23` definiert `sidebarElements` als normale Funktion und ruft darin `useTranslation` auf `:25`. `PatientTable.tsx:88` definiert `getColDefs`, ruft darin `useTranslation` auf `:89`. `NavigationBar.tsx:53` definiert `ThemeSwitch` innerhalb von `NavigationBar` und rendert es auf `:89`. `ProcessManagerMainView.tsx:62` definiert `ProcessManagerLayout` innerhalb der Komponente und rendert es auf `:92`.

Risiko/Wirkung: Hook-Regeln und React-Refresh-Grenzen werden unscharf. Ausserdem werden Komponenten bei jedem Render neu erzeugt, was State-Verlust, unnoetige Renders und schwerere Debugbarkeit beguenstigt.

Empfehlung: Aus normalen Funktionen entweder echte Hooks mit `use...`-Namen machen oder Hook-Werte im Parent lesen und als Parameter uebergeben. Innerhalb von Render-Funktionen definierte Komponenten auf Modulebene ziehen.

Naechster Schritt: Mit `PatientTable.getColDefs` und `OverviewRootLayout.sidebarElements` beginnen, weil diese direkte Hook-Regelverletzungen sind.

### F4 - Wahrscheinlich - Viele Effekte modellieren abgeleiteten State

Evidenz: `SideBar.tsx:69-73` setzt synchron State im Effekt. `TextField.tsx:35-37` berechnet Validitaet aus Props in State. `PatientCoreDataView.tsx:44-49` kopiert Patientendaten in lokale Felder und hat unvollstaendige Dependencies. `StepperButtons.tsx:41-50` setzt `isLastForm` und persisted State ueber Effekte.

Risiko/Wirkung: Abgeleiteter State kann stale werden, zusaetzliche Render ausloesen und Dependency-Warnungen erzeugen. Das ist besonders teuer in Formular- und Stepper-Flows.

Empfehlung: Werte wie `isLastForm` und Validitaet direkt oder per `useMemo` ableiten. Effekte nur fuer externe Synchronisierung nutzen, nicht als reine Berechnung.

Naechster Schritt: Pro Komponentengruppe ein Pattern festlegen: Feldvalidierung, Sidebar-Auswahl, Stepper-Status.

### F5 - Wahrscheinlich - BaseTable hat zwei konkurrierende Filter-Builder

Evidenz: `BaseTable.tsx:12` importiert `createFilterJSON` aus `JsonFilterBuilder.ts` und nutzt es auf `BaseTable.tsx:86-98`. Parallel existiert `Filter/AgGridFilterAdapter.ts:14-18`, das `TableFilterJsonBuilder.ts` nutzt. Der Import-Graph findet keine eingehende produktive Nutzung fuer `AgGridFilterAdapter.ts`.

Risiko/Wirkung: Die neuere typisierte Filterlogik kann unbemerkt veralten, waehrend die produktive Tabelle weiterhin den alten Builder nutzt. Dadurch entsteht Doppelpflege fuer dieselbe Backend-Query-Form.

Empfehlung: Eine Filter-Pipeline festlegen. Entweder die neue `Filter/`-Struktur an `BaseTable` anschliessen und `JsonFilterBuilder.ts` ersetzen, oder die neue Struktur als abgebrochene Migration entfernen.

Naechster Schritt: Ein Golden-Sample fuer Patiententabelle und Prozessuebersicht definieren und beide Builder dagegen vergleichen, bevor geloescht oder migriert wird.

### F6 - Wahrscheinlich - `ProcessBuilderContext` ist ein zu grosser Provider mit zu vielen Verantwortungen

Evidenz: `ProcessBuilderContext.tsx` hat 601 Zeilen. Der Context-Typ buendelt Prozess-, Formular-, Feld-, Navigation- und Preview-Zustaende in `:39-68`. Die Implementierung umfasst Prozesswechsel `:116-131`, Formularnavigation `:141-303`, Feldoperationen `:313-547` und den kompletten Context-Wert `:553-583`.

Risiko/Wirkung: Jede Aenderung am Context-Wert kann viele Consumer invalidieren. Die eigentliche Tree-Logik ist schwer isoliert pruefbar und Loesch-/Move-Operationen sind verteilt.

Empfehlung: Prozessbaum-Operationen als reine Funktionen/Reducer kapseln und den Context in kleinere Oberflaechen teilen: Navigation, Prozessbaum, Feldaktionen, Preview.

Naechster Schritt: Zuerst reine Tree-Operationen aus dem Provider ziehen, ohne Verhalten zu aendern.

### F7 - Wahrscheinlich - `TemplateLoader` mischt API-Orchestrierung, Tree-Hydration und UI

Evidenz: `TemplateLoader.tsx:31-171` enthaelt Fetch-Helfer, `:194-240` die Button/Popover-Komponente, `:255-355` rekursives Full-Process-Building und `:392-433` die Popover-Liste.

Risiko/Wirkung: Aenderungen an API-Parametern, Hydration und UI liegen in einer Datei. Das erschwert Wiederverwendung und macht Lade-/Fehlerverhalten schwer konsistent.

Empfehlung: API-Query-Building und Prozess-Hydration in einen Hook oder Service auslagern; UI-Komponente nur Auswahl und Darstellung behandeln lassen.

Naechster Schritt: `buildFullProcess`, `fetchRootForm` und `fetchChildFormsRecursively` in ein nicht-visuelles Modul verschieben.

### F8 - Sicher - Produktionscode importiert Test-Helfer

Evidenz: Mehrere produktive Komponenten importieren aus `src/Tests/Selenium/GeneralHelper/SeleniumIds`, z. B. `TemplateLoader.tsx:12`, `PatientCoreDataView.tsx:13`, `StepperButtons.tsx:13`, `PatientOverviewHeader.tsx:11`, `RecursiveFormChildView.tsx:25`, `SearchPatientField.tsx:9`.

Risiko/Wirkung: Der produktive Build-Graph haengt an einer Testordnerstruktur. Das erschwert spaeteres Aufraeumen von Tests und vermischt Test-Infrastruktur mit App-Kontrakten.

Empfehlung: Selenium-/E2E-Test-IDs als produktionsneutrale UI-Konstanten in einen shared Ordner verschieben, z. B. `src/General/TestIds` oder `src/Views/Basics/TestIds`.

Naechster Schritt: Erst nur den Speicherort verschieben, ohne ID-Werte zu aendern.

### F9 - Sicher - `src/App.tsx` und wahrscheinlich `src/App.css` sind nicht mehr produktiver Entrypoint

Evidenz: `src/main.tsx:12-18` rendert `RouterProvider` direkt. `src/App.tsx:1-15` definiert eine zweite RouterProvider-Komponente, wird aber im Import-Graph ab `src/main.tsx` nicht erreicht. `src/App.css:1-5` wird nur von `App.tsx` importiert.

Risiko/Wirkung: Doppelter Entrypoint erzeugt falsche Orientierung fuer neue Aenderungen und veraltet in Dokumentation/Diagrammen.

Empfehlung: Nach finaler Bestaetigung `App.tsx` und `App.css` entfernen oder `main.tsx` wieder bewusst ueber `App` fuehren. Der aktuelle Zustand spricht eher fuer Entfernen.

Naechster Schritt: Vor Entfernung `rg "App.css|from './App'|from \"./App\""` und `npx tsc -b` erneut ausfuehren.

### F10 - Sicher - Getrackte leere BED-Datei ist ein Artefakt-Kandidat

Evidenz: `Twist_Exome_Core_Covered_Targets_hg38_padded_50bp_sorted.bed` ist 0 Byte gross und wird von `git ls-files` als getrackte Datei ausgegeben.

Risiko/Wirkung: Eine leere fachliche Datendatei sieht wie produktiver Input aus, hat aber keinen Inhalt. Das kann Deployment-/Domaenenannahmen verschleiern.

Empfehlung: Fachlich klaeren, ob die Datei ein Platzhalter sein soll. Wenn nein, entfernen; wenn ja, mit kurzer README/Kommentar dokumentieren.

Naechster Schritt: Domain-Owner bestaetigen lassen, ob diese BED-Datei noch benoetigt wird.

### F11 - Sicher - Ignorierte lokale Build-/Report-Artefakte sind vorhanden

Evidenz: `.gitignore:29-32` ignoriert `stats.html`, `dist/` und `mochawesome-report/`. Lokal vorhanden sind `stats.html` mit ca. 2.2 MB, `dist/` und `mochawesome-report/`. Ausserdem liegen mehrere `.DS_Store`-Dateien lokal, z. B. im Root und unter `documentation/`.

Risiko/Wirkung: Nicht getrackt, aber Arbeitsverzeichnis und Suchergebnisse werden lauter. Das ist kein Repo-Fehler, aber eine wiederkehrende Reibung bei Audits.

Empfehlung: Keine Repo-Aenderung noetig. Lokal bei Bedarf separat bereinigen; fuer kuenftige Audits Suchbefehle weiter mit Ignore-Patterns laufen lassen.

Naechster Schritt: Optionaler lokaler Cleanup nur nach separater Freigabe.

### F12 - Manuell pruefen - Dependency-Liste enthaelt Drift-Kandidaten

Evidenz: `package.json:39-40` enthaelt `react-router` und `react-router-dom`. `npm ls react-router react-router-dom` zeigt `react-router@8.0.1` direkt und `react-router-dom@7.18.0` mit eigenem `react-router@7.18.0`. Statische Textsuche findet keine Nutzung von `react-router-dom`, `buffer` oder `@testing-library/react` ausserhalb von `package*.json`.

Risiko/Wirkung: Unnoetige Dependencies vergroessern Installations- und Update-Oberflaeche. Besonders die Router-Doppelung kann spaeter zu Versionsverwirrung fuehren.

Empfehlung: Nicht blind entfernen. `react-router-dom`, `buffer` und `@testing-library/react` jeweils separat pruefen. `@emotion/styled` ist trotz fehlender direkter Imports wahrscheinlich MUI-Peer-Dependency und kein guter Loeschkandidat.

Naechster Schritt: Fuer jeden Kandidaten eine kleine Dependency-PR: Package entfernen, Lockfile aktualisieren, `npx tsc -b` und relevante App-Starts/Builds pruefen.

### F13 - Sicher - README ist noch das Vite-Template

Evidenz: `README.md:1-50` beschreibt "React + TypeScript + Vite" und generische ESLint-Hinweise statt Projektzweck, Setup, Konfiguration und Deployment.

Risiko/Wirkung: Neue Entwickler bekommen falsche Orientierung; echte Projektablaeufe sind stattdessen in `script_collections.txt` und Shell-Skripten verteilt.

Empfehlung: README ersetzen durch Projektueberblick, lokale Entwicklung, Env-Konzept, Build-/Deploy-Kommandos, bekannte Audit-Baseline.

Naechster Schritt: README in einem separaten Dokumentations-Task neu schreiben.

### F14 - Wahrscheinlich - Build-Tooling erzeugt Analyseartefakte standardmaessig

Evidenz: `configs/vite/vite_base.config.ts:12-15` bindet `rollup-plugin-visualizer` immer ein. Lokal liegt `stats.html` vor und `.gitignore:30` ignoriert es. In `vite_prod.config.ts:21-39` steht ein auskommentierter alter Config-Block.

Risiko/Wirkung: Builds erzeugen Nebenartefakte, die nicht immer gebraucht werden. Auskommentierte alte Config erhoeht die Unsicherheit, welche Deployment-Variante gilt.

Empfehlung: Visualizer nur per Flag/Mode aktivieren und auskommentierte Alt-Konfiguration entfernen, sobald die aktive Konfiguration bestaetigt ist.

Naechster Schritt: Entscheiden, ob `stats.html` fuer regulaere Builds gewuenscht ist oder nur fuer Analyse-Laeufe.

### F15 - Wahrscheinlich - Debug-Ausgaben und temporaere Kommentare sind noch im produktiven Code

Evidenz: `Routes.tsx:19-20` loggt Env-Informationen beim Route-Aufbau. `AgGridFilterAdapter.ts:27-28` loggt Filter- und SortModel. `StepperButtons.tsx:55-56` enthaelt einen `IBREAK`/`SAVE DONT WORK`-Kommentar.

Risiko/Wirkung: Debug-Ausgaben verwischen Produktionslogs und Kommentare koennen falschen aktuellen Zustand suggerieren.

Empfehlung: Debug-Ausgaben entweder entfernen oder ueber den bestehenden Logger mit Level steuern. Temporaere Kommentare in echte TODOs mit Kontext umwandeln oder entfernen.

Naechster Schritt: Debug-/TODO-Pass nach den sicheren Loeschkandidaten durchfuehren.

### F16 - Wahrscheinlich - Zentrale Typen sind zu breit oder uneinheitlich

Evidenz: `ProcessManagerEntities.ts:102` nutzt `String` statt `string`, `:110` nutzt `any[]`. `FilterEntities.ts:15` typisiert `required` als `any[]`. `ModalRegistry.ts:4-10` und `:26` nutzen breit typisierte Callback-Maps.

Risiko/Wirkung: Weil diese Typen stark importiert werden, verbreitet sich Unschaerfe in viele Komponenten. Das erschwert sichere Refactors und klare API-Grenzen.

Empfehlung: Typgrenzen an den zentralen DTOs zuerst verbessern, aber nicht zusammen mit UI-Refactors.

Naechster Schritt: Kleine Typ-PR fuer `FilterEntities` und `ProcessManagerEntities`, danach ModalRegistry separat.

### F17 - Manuell pruefen - Dokumentationsartefakte wirken teilweise stale

Evidenz: `documentation/class diagrams/Full_Folder_Structure.mmd` referenziert `App.tsx`, waehrend `main.tsx` direkt rendert. `documentation/class diagrams/blub.mmd` ist getrackt und der Dateiname transportiert keinen Zweck. README ist noch Template.

Risiko/Wirkung: Stale Diagramme koennen neue Entwickler in falsche Modulpfade fuehren.

Empfehlung: Dokumentation nach Code-Cleanup neu generieren oder nicht mehr gepflegte Diagramme entfernen.

Naechster Schritt: Diagramme erst nach Entrypoint- und Filter-Entscheidung aktualisieren.

## Nicht-Loeschkandidaten trotz Signal

- `src/vite-env.d.ts`: vom Import-Graph nicht erreichbar, aber als Vite-Typdatei normal.
- `mochawesome`: wird in `.github/workflows/Seleniumtest.yml`, `script_collections.txt` und `src/Tests/mocha.opts` referenziert.
- `@emotion/styled`: keine direkten App-Imports, aber MUI nutzt es als Peer/Runtime-Abhaengigkeit.
