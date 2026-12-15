# Wartbarkeits- und Aufraeum-Audit: Backlog

Stand: 2026-06-30

Dieses Backlog ist nach Umsetzungsrisiko und Abhaengigkeiten sortiert. Es beschreibt keine sofortigen Codeaenderungen, sondern konkrete Arbeitspakete fuer spaetere, freigegebene Schritte.

## Phase 0 - Audit-Baseline stabilisieren

### B0.1 - Baseline je PR sichtbar machen

Typ: Wartbarkeit

Aktionen:
- In jeder Cleanup-PR `npx tsc -b --pretty false` und `npm run lint` ausfuehren.
- Im PR-Text festhalten, ob sich die ESLint-Gesamtzahl verbessert.
- Lokale bestehende Aenderungen vor Cleanup-PRs sauber abgrenzen.

Akzeptanzkriterien:
- TypeScript bleibt gruen.
- ESLint-Fehlerzahl steigt nicht.
- Working-Tree-Aenderungen gehoeren klar zum jeweiligen Paket.

### B0.2 - Lint-Befunde in mechanisch und semantisch trennen

Typ: Wartbarkeit

Aktionen:
- Mechanisch: `prefer-const`, `no-var`, `no-extra-boolean-cast`, einfache `no-unused-expressions`.
- Semantisch: Hook-Regeln, `any`, Effect-Dependencies, ref-Zugriffe.
- Keine semantischen Hook-Fixes mit reinen Format-/Const-Fixes mischen.

Akzeptanzkriterien:
- Mechanische PR ist reviewbar ohne Verhaltensdiskussion.
- Hook-PRs enthalten fuer jede Aenderung eine kurze Verhaltensannahme.

## Phase 1 - Sichere Aufraeumkandidaten

### B1.1 - Unbenutzten Entrypoint klaeren: `App.tsx` und `App.css`

Typ: Unused Code

Evidenz:
- `main.tsx` rendert `RouterProvider` direkt.
- Import-Graph erreicht `src/App.tsx` nicht.
- `src/App.css` wird nur von `App.tsx` importiert.

Aktionen:
- Vorher erneut `rg "App.css|from './App'|from \"./App\""` laufen lassen.
- Wenn keine Nutzung auftaucht, `App.tsx` und `App.css` entfernen.
- Dokumentation/Diagramme danach anpassen, falls sie `App.tsx` referenzieren.

Akzeptanzkriterien:
- `npx tsc -b --pretty false` bleibt gruen.
- App startet weiter ueber `src/main.tsx`.
- Keine Dokumentation zeigt `App.tsx` als aktuellen Entrypoint.

### B1.2 - Leere BED-Datei fachlich entscheiden

Typ: Artefakt

Evidenz:
- `Twist_Exome_Core_Covered_Targets_hg38_padded_50bp_sorted.bed` ist 0 Byte gross und getrackt.

Aktionen:
- Domain-Owner fragen, ob die Datei noch gebraucht wird.
- Wenn nein: Datei entfernen.
- Wenn ja: Zweck dokumentieren und Inhalt/Quelle klaeren.

Akzeptanzkriterien:
- Leere fachliche Datei ist entweder entfernt oder dokumentiert.
- Keine App-/Deploy-Funktion haengt stillschweigend an einem leeren Placeholder.

### B1.3 - Lokale ignorierte Artefakte separat bereinigen

Typ: Lokaler Cleanup

Evidenz:
- Lokal vorhanden: `dist/`, `stats.html`, `mochawesome-report/`, mehrere `.DS_Store`.
- Diese Pfade sind ignoriert und nicht getrackt.

Aktionen:
- Nur nach separater Freigabe lokal loeschen.
- Keine Repo-Aenderung notwendig.

Akzeptanzkriterien:
- `git status --ignored --short` ist leiser.
- Keine getrackten Dateien werden geloescht.

## Phase 2 - Boundary- und Migration-Altlasten

### B2.1 - Selenium-IDs aus `src/Tests` herausziehen

Typ: Architekturgrenze

Evidenz:
- Produktionskomponenten importieren `SeleniumIds` aus `src/Tests/Selenium/GeneralHelper/SeleniumIds`.

Aktionen:
- Neuen produktionsneutralen Ort fuer Test-ID-Konstanten anlegen.
- Imports in produktivem Code und Tests auf denselben neuen Ort umstellen.
- Werte der IDs unveraendert lassen.

Akzeptanzkriterien:
- Kein produktiver Code importiert aus `src/Tests`.
- Selenium-Tests behalten dieselben Selektoren.
- TypeScript bleibt gruen.

### B2.2 - Filter-Builder-Entscheidung treffen

Typ: Migration/Unused Code

Evidenz:
- Produktiv nutzt `BaseTable` den alten `JsonFilterBuilder`.
- `Filter/AgGridFilterAdapter.ts` und `TableFilterJsonBuilder.ts` sind nicht produktiv angebunden.

Aktionen:
- Zwei Golden-Samples definieren: Patiententabelle und Prozessuebersicht.
- Alten und neuen Builder gegen dieselben AG-Grid-Inputs vergleichen.
- Entscheidung: neue Pipeline anschliessen oder neue Pipeline entfernen.

Akzeptanzkriterien:
- Es gibt nur noch eine produktive Filter-Pipeline.
- Nicht genutzte Filterdateien sind entfernt oder eindeutig als naechste Migration dokumentiert.
- Backend-Query-String bleibt fuer bestehende Tabellen kompatibel.

### B2.3 - Dependency-Drift paketweise pruefen

Typ: Dependency Cleanup

Evidenz:
- `react-router-dom` wird nicht importiert, bringt aber `react-router@7.18.0` neben direktem `react-router@8.0.1` mit.
- `buffer` und `@testing-library/react` haben keine Textreferenzen im aktuellen Scope.

Aktionen:
- Je Kandidat eigene kleine PR.
- Package entfernen, Lockfile aktualisieren.
- `npx tsc -b`, `npm run lint` und App-Start pruefen.

Akzeptanzkriterien:
- Keine doppelte Router-Version, wenn `react-router-dom` wirklich ungenutzt ist.
- Entfernte Pakete tauchen nicht mehr in `npm ls --depth=0` auf.
- Keine Runtime- oder Build-Regression.

## Phase 3 - React-Hook- und State-Korrekturen

### B3.1 - Builder-Field-Komponenten Hook-sicher machen

Typ: React Correctness

Evidenz:
- Acht Builder-Field-Komponenten rufen `useDraggable` bedingt ueber `props.dragFunction ?? useDraggable(...)` auf.

Aktionen:
- Einheitliches Component-Muster einfuehren.
- `useDraggable` immer aufrufen oder Drag-Logik in Wrapper-Komponente kapseln.
- Gemeinsame Darstellung extrahieren, damit Feldtypen nicht achtmal divergieren.

Akzeptanzkriterien:
- Keine `react-hooks/rules-of-hooks`-Fehler fuer Builder-Fields.
- Drag-and-drop im ProcessBuilder funktioniert unveraendert.

### B3.2 - Hooks aus normalen Funktionen entfernen

Typ: React Correctness

Evidenz:
- `sidebarElements` und `getColDefs` rufen `useTranslation` ausserhalb von React-Komponenten/custom Hooks auf.

Aktionen:
- `useTranslation` in Parent-Komponenten lesen.
- Uebersetzungsfunktion oder fertige Labels an Helper uebergeben.
- Helper ohne Hooks als reine Funktionen belassen.

Akzeptanzkriterien:
- Keine Hook-Regelfehler in `OverviewRootLayout` und `PatientTable`.
- Sprachenwechsel bleibt funktionsfaehig.

### B3.3 - Abgeleiteten State reduzieren

Typ: Wartbarkeit/Performance

Evidenz:
- `SideBar`, Feldkomponenten, `PatientCoreDataView`, `StepperButtons` und weitere Komponenten setzen synchron State in Effekten.

Aktionen:
- Abgeleitete Werte direkt berechnen oder per `useMemo`.
- Effekte nur fuer externe Synchronisierung nutzen.
- Dependency-Arrays vollstaendig machen oder Effekte entfernen.

Akzeptanzkriterien:
- `react-hooks/set-state-in-effect` sinkt deutlich.
- Kein Formular verliert Eingaben durch unbedachte Reinitialisierung.

## Phase 4 - Groessere Strukturverbesserungen

### B4.1 - `ProcessBuilderContext` in kleinere Einheiten zerlegen

Typ: Architektur

Aktionen:
- Reine Tree-Operationen aus dem Provider extrahieren.
- Context-Wert in Navigation, Prozessbaum, Feldaktionen und Preview aufteilen.
- Consumer schrittweise auf kleinere Hooks umstellen.

Akzeptanzkriterien:
- Provider-Datei ist deutlich kleiner und enthaelt weniger direkte Tree-Mutation.
- Reine Operationen koennen ohne React-Kontext ausgefuehrt werden.
- Keine Verhaltensaenderung im Builder-Workflow.

### B4.2 - `TemplateLoader` in Hydration-Service und UI-Komponenten teilen

Typ: Architektur

Aktionen:
- Fetch-Parameter-Building und `buildFullProcess` aus UI-Datei verschieben.
- Popover/Buttons als reine UI-Komponenten belassen.
- Fehlerverhalten fuer Fetches zentral festlegen.

Akzeptanzkriterien:
- Template-Auswahl bleibt gleich.
- Prozess-Hydration ist ohne Popover/UI nutzbar.
- Datei enthaelt nicht mehr gleichzeitig API-Orchestrierung, Rekursion und Darstellung.

### B4.3 - README und Diagramme aktualisieren

Typ: Dokumentation

Aktionen:
- README durch projektspezifisches Setup ersetzen.
- Stale Diagramme nach Entrypoint-/Filter-Cleanup aktualisieren oder entfernen.
- `script_collections.txt` entweder in README integrieren oder als bewusstes Cheatsheet dokumentieren.

Akzeptanzkriterien:
- README erklaert Projektzweck, lokale Entwicklung, Env-Dateien, Build, Deploy.
- Keine Dokumentation zeigt entfernte Dateien als aktuelle Struktur.
- Ad-hoc-Skripte sind nicht die einzige Quelle fuer wichtige Kommandos.

## Phase 5 - Epic 5: Sammlung weiterer Backlog-Tasks

Sammel-Epic fuer zusaetzliche Tasks, die nach dem Audit dazukommen. Weitere Eintraege werden hier als B5.x ergaenzt.

### B5.1 - Prozessoverview: keine leere Startseite

Typ: Funktional/UX

Evidenz:
- Die Prozessoverview (`ProcessOverviewMainView`) zeigt initial eine leere Ansicht, solange kein Prozess-Template ausgewaehlt ist.

Aktionen:
- Ursache klaeren: Warum ist die Ansicht ohne gewaehltes Template leer?
- Sinnvollen Startzustand definieren (z. B. Standard-Template vorauswaehlen, Daten direkt laden oder einen klaren Hinweis/Auswahl-Prompt anzeigen).
- Leeren Zustand (kein Template, keine Treffer) bewusst gestalten statt eine leere Tabelle zu rendern.

Akzeptanzkriterien:
- Beim ersten Oeffnen der Prozessoverview ist die Seite nie leer.
- Der Nutzer sieht entweder Daten oder einen verstaendlichen Hinweis, was als Naechstes zu tun ist.
- Bestehende Filter-/Template-Auswahl funktioniert unveraendert.
