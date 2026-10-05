# TASK-015 — Konzept Navigation und Slots klären und spezifizieren

## 2026-10-01 — Bestand und zu klärende Fragen

### Discussed

- Stand im neuen Code: kein Router installiert; Hauptbereich von `RootLayout` leer; `PluginDefinition` hat nur `i18n`. Nutzbar sind die Registry (aktive Plugins in Reihenfolge von `requires`), `ErrorBoundary` mit Herkunft, `reportError` und i18n-Namensräume je Plugin.
- Vorlage Hauptrouten (für TASK-016): `react-router` mit `createBrowserRouter`, feste Routen in `src_old/Views/Basics/Navigation/Routes.tsx` (Overview, Details, ProcessBuilder, Login, Weiterleitung von `/`), Flag `disabled`, `RequireAuth` um jede Route; Tabs in `src_old/Views/Basics/Navigation/NavigationBar.tsx` aus `isNavlink`, gewählter Tab aus `location.pathname`; dazu Avatar-Menü (About, Account, Superset), Sprachumschalter und Hell/Dunkel.
- Vorlage Sidebar (für TASK-017): `src_old/Views/Basics/BasicElements/SidebarLayout/` (`SidebarRootLayout`, `SideBar`) mit Liste aus Text, Icon und Komponente; Nutzer `DetailViewRootLayout.tsx`, `OverviewRootLayout.tsx`. Der erste Eintrag wurde automatisch gewählt. Kopfbereich je Unteransicht über `setHeaderView`.
- Altlasten (Migrationsregel 2.2): Sidebar-Auswahl nur im Komponenten-State, nicht in der URL (verstößt gegen Regel 4.2); Overview-Pfad aus vielen optionalen Parametern; Flag `disabled` durch die Aktivierung überflüssig; `setHeaderView` als durchgereichte Prop wäre ein eigener Slot-Typ (Migrationsregel 3.2, nicht jetzt); Navigation über `'/' + routeInformations.x.path` greift auf fremde Routen zu.
- Aus STORY-004 bereits entschieden: Eine Fehlergrenze je Plugin-Seite fängt einen fehlgeschlagenen Lazy Import ab und meldet ihn über das Logging.

### Open

- Entscheidung über die Altlasten; danach Eintrag in die Tabelle „Legacy findings“ von `docs/development/architecture/migration.md`.
- Neue Abhängigkeiten (Regel 9): `react-router` (laut Legacy findings ohne `react-router-dom`); `@mui/icons-material`, falls Navigationseinträge Icons tragen.
- URL-Schema: Vorschlag `/<plugin-id>/<unterroute>` (keine Kollisionen, passt zum Namensraum). Filter als Parameter des besitzenden Plugins; der Patient (PIZ) gehört eher dem Core, siehe Eintrag vom 2026-10-02.
- Slot-Beitrag und `requires`: Ein Unterplugin braucht den Slot-Typ des Hosts und damit den Host in `requires`; dann wird es mit dem Host inaktiv (durch STORY-003 abgedeckt). Ist ein Beitrag zu einem Slot ohne `requires` erlaubt oder wird er abgelehnt?
- Reihenfolge von Tabs und Sidebar-Einträgen (Feld `order`, Reihenfolge in der Config oder alphabetisch); Ziel von `/`; was ein Host ohne gewählte Unterroute zeigt (früher der erste Eintrag).
- Tote Links: URL eines abgeschalteten oder fehlgeschlagenen Plugins (z. B. Lesezeichen) – Seite „nicht gefunden“, Weiterleitung oder Hinweis?
- Abgrenzung zu STORY-005: Login-Route und Routenschutz (früher `RequireAuth`) gehören zu Auth; STORY-004 muss den Schutz später zentral einhängen lassen.
- Was in der App-Leiste bleibt: Sprachumschalter, Hell/Dunkel, Avatar-Menü – Core oder später; ein Menü-Slot wäre ein weiterer Slot-Typ (Migrationsregel 3.2).
- Test-IDs (Regel 7) für dynamisch erzeugte Tabs und Sidebar-Einträge: Schema passend zu `<owner-id>.<element>`, z. B. `core.nav-tab` plus Plugin-ID.
- Dialog-Demo `?demo=dialogs`: als eigene Entwicklungsroute statt Query-Parameter?
- „Übersteht ein Neuladen“: Nachweis in Vitest mit dem Router oder als Selenium-Funktionstest?

## 2026-10-02 — Weitere Fragen aus den Nachbar-Stories

### Discussed

- Beim Abgleich mit STORY-005, STORY-006 und EPIC-002 bis EPIC-004 kamen vier Punkte hinzu, die das URL-Schema und den Vertrag für Hauptrouten betreffen.

### Open

- Externe Links: Laut altem Code öffnen externe Tools einen Patienten direkt per URL (`/Details?piz=…`); die Overview liest `newPatient`, `firstName`, `lastName`, `piz`, `sex`, `dob` aus der URL (`src_old/Views/PatientManager/DetailView/ProcessManager/ProcessManagerMainView.tsx`, `src_old/Views/PatientManager/Overview/PatientOverview/PatientOverviewMainView.tsx`). Wer ruft diese URLs auf, und müssen sie weiter funktionieren (z. B. Weiterleitung von den alten Pfaden)?
- Patient in der URL: STORY-006 verlangt, einen Patienten wie in `src_old` per PIZ in der URL zu öffnen; der Patient ist eine Core-Domäne, die mehrere unabhängige Plugins nutzen (ProcessManager, VariantFilter). Der Parameter gehört damit eher dem Core als einem Plugin. Ausgearbeitet wird er in TASK-001; das URL-Schema muss Platz dafür lassen.
- Echte Plugins auf zwei Navigationsebenen: Im alten Code hatten Overview (Patienten, Prozesse) und Details (Prozesse eines Patienten) je einen Tab mit eigener Sidebar; beide gehören künftig zu `process-manager`. Möglich: mehrere Hauptrouten je Plugin, Overview und Details zusammenlegen, oder Details als Ebene unter der Overview mit Patient in der URL. Außerdem wird der ProcessBuilder (früher eigener Tab) laut EPIC-003 ein Sidebar-Eintrag im ProcessManager – bewusste Änderung der Bedienung?
- Navigation zwischen Plugins: Früher sprang die Patiententabelle über `'/' + routeInformations.singlePatient.path` in die Details; künftig z. B. vom VariantFilter zum Patienten im ProcessManager. Entweder bietet der Besitzer Links zu seinen Ansichten in seiner öffentlichen API an (nur mit `requires`), oder der Core bietet eine Aktion wie „Patient öffnen“, auf die das zuständige Plugin reagiert. Hängt mit der Frage zum Patienten in der URL zusammen.

## 2026-10-02 — Erste Entscheidungen

### Discussed

- Die offenen Fragen wurden als Liste mit Vorschlägen vorgelegt. Der Projektverantwortliche hat einen Teil beantwortet und möchte den Rest Bereich für Bereich und ausführlicher erklärt durchgehen.

### Decided

- Neue Abhängigkeit `react-router` (Laufzeit) ist freigegeben; `react-router-dom` wird nicht verwendet.
- `@mui/icons-material` kommt vorerst nicht dazu; Navigationseinträge tragen zunächst nur Text. Icons erst mit einem echten Nutzer.
- URL-Schema grundsätzlich: Pfad beginnt mit der Plugin-ID; Filter sind Query-Parameter des Besitzers der Ansicht. Feinschliff wegen mehrerer Routen je Plugin siehe unten.
- Die alten URL-Parameter (`piz`, `newPatient` mit Patientendaten) werden nicht übernommen und es gibt keine Weiterleitungen von den alten Pfaden. Beide wurden nur in der Entwicklung genutzt (Abkürzung zum Patienten; Neuanlage durch andere Tools, eine Art API).
- Plugins geben an, welche Komponente wo eingehängt wird. Ein Plugin darf mehrere Hauptrouten und mehrere Unterrouten beitragen. Kein fester Zusammenhang „ein Plugin = ein Tab“.
- Ein Redesign der Oberfläche (z. B. Overview und Details zusammenlegen) ist möglich, aber ein eigener Task, nicht Teil von STORY-004.
- Der Core bekommt eigene Funktionalität; die Patienten werden voraussichtlich Teil des Cores (siehe TASK-001). Der Core kann damit selbst Ansichten beitragen.

### Open

- Ein allgemeines Schema für Einstiegs-URLs mit Parametern (Abkürzung zu einer Ansicht, Aktionen für andere Tools wie „Patient anlegen“): wie lassen sich solche Möglichkeiten systematisch anbieten, wenn sie gebraucht werden?
- URL-Aufbau bei mehreren Haupt- und Unterrouten je Plugin.
- Beitrag zu einem Slot eines Plugins, das nicht in `requires` steht.
- Reihenfolge, Startroute, tote Links, Test-IDs dynamischer Einträge, Abgrenzung zu Auth und App-Leiste, Dialog-Demo, Nachweis Neuladen, Altlasten: werden noch einmal einzeln erklärt.

## 2026-10-02 — Bereich 1: Neue Pakete (erneut erklärt)

### Discussed

- Für Sidebar-Einträge und Tabs gab es zwei Wege: (A) der Host gibt eine Box vor und das Plugin zeichnet den Inhalt selbst; (B) das Plugin liefert Text und Icon, der Host zeichnet einheitlich. A gibt mehr Freiheit, aber uneinheitliches Aussehen, unklare Zuständigkeit für Zustände (ausgewählt, Fokus, Hover), keine späteren Varianten wie eingeklappte Sidebar und mehr Code beim Start. Der alte Code arbeitete wie B (`itemText`, `icon`).

### Decided

- `react-router` bestätigt (Laufzeit), ohne `react-router-dom`.
- Weg B für Sidebar-Einträge und Tabs: Das Plugin liefert einen Übersetzungsschlüssel für den Text und eine Icon-Komponente, die es selbst wählt; der Host bzw. Core zeichnet den Eintrag einheitlich mit allen Zuständen. Eigene Inhalte (z. B. Zähler) erst als zusätzliches Feld mit einem echten Nutzer.
- `@mui/icons-material` (Laufzeit) ist freigegeben. Das ersetzt die Entscheidung „vorerst keine Icons“ vom selben Tag; Beiträge zur Navigation haben ein Icon.

## 2026-10-02 — Bereich 2a: Wie ein Plugin etwas einhängt

### Discussed

- Alter Code: `RootLayout` (Navigationsleiste + Outlet); die Hauptrouten Overview und Details nutzen `SidebarRootLayout` (Kopfzeile `HeaderElement`, Sidebar, Inhalt), der ProcessBuilder eine eigene Seite ohne Sidebar. Die Kopfzeile gehört zum Sidebar-Layout und wird von der gerade gewählten Unteransicht über `setHeaderView` befüllt (z. B. `PatientOverviewHeader`, `ProcessOverviewHeader`, `ProcessManagerHeader`). `PatientOverviewMainView` hat zusätzlich eine rechte Seitenansicht (`setRightSideView`).
- Der Projektverantwortliche schlägt vor, Bereiche der Layouts (Kopfzeile, Sidebar, später mehr) über Hooks oder Ähnliches von den Plugins befüllen zu lassen.

### Decided

- Der Core hängt nur ein. Wo und wie ein Plugin etwas beiträgt, entscheidet das Plugin selbst in seiner Definition; ein Beitrag besteht aus Stelle (Slot), Name, Text (Übersetzungsschlüssel), Icon und Seite (Lazy Import). Wie viele Haupt- und Unterrouten ein Plugin hat, entscheidet nicht der Core. Auch der Core kann so beitragen.
- Eine Hauptroute hat entweder eine Seite oder eine Sidebar (Option A). Mit Sidebar erklärt sie eine eigene Stelle `<owner-id>.<name>`; der Host trägt seine eigenen Einträge dort genauso ein wie fremde Plugins. Der Core zeichnet das Sidebar-Layout einheitlich.

### Open

- Kopfzeile (früher `setHeaderView`) und weitere Bereiche der Layouts: Befüllen per Hook durch die aktive Seite?

## 2026-10-02 — Bereich 2a: Kopfzeile und Layouts

### Discussed

- Zwei Arten, Bereiche zu befüllen: Navigation (Tabs, Sidebar-Einträge) muss vor dem Laden der Seiten bekannt sein und steht deshalb in der Definition (Regel 3.5); Inhalte der aktiven Seite (Kopfzeile, später z. B. rechte Seitenansicht) hängen vom Zustand der Seite ab und werden per Hook gesetzt.
- Der Projektverantwortliche schlägt statt zweier fester Layouts ein einziges modulares Unterlayout vor, dessen Bereiche (Kopfzeile, Sidebar, später z. B. Fußzeile) das Plugin je Hauptroute an- und abschaltet.

### Decided

- Die Layouts sind nur Layout. Befüllt werden ihre Bereiche von der aktiven Seite; die Kopfzeile per Core-Hook (z. B. `usePageHeader`), ohne Durchreichen von Props. Eine Seite befüllt nur ihre eigene Kopfzeile.

## 2026-10-02 — Bereich 2a: Ausnahme von Migrationsregel 3.2

### Discussed

- Der Kopfzeilen-Bereich mit Hook ist ein zusätzlicher Mechanismus, für den es in STORY-004 nur das Beispiel-Plugin als Nutzer gibt; Migrationsregel 3.2 würde ihn erst mit EPIC-002 erlauben. Der Nutzer ist absehbar (alle alten Overview- und Details-Ansichten haben eine Kopfzeile).

### Decided

- Einmalige Ausnahme von Migrationsregel 3.2: App-Rahmen und Unterlayout mit Kopfzeilen-Bereich und Hook werden jetzt in STORY-004 definiert und gebaut; spätere Anpassung ist möglich. Die Regel selbst bleibt unverändert.
- Der Kopfzeilen-Bereich soll in TASK-016 aufgenommen werden; die Änderung von Ziel und Abschlusskriterien von TASK-016 erfolgt beim Schreiben der Specs.

## 2026-10-02 — Bereich 2a: Modulares Unterlayout

### Decided

- Es gibt ein einziges Unterlayout unter den Tabs, gezeichnet vom Core. Die Hauptroute legt in ihrer Definition mit Schaltern fest, welche Bereiche es hat: `header` (Kopfzeile, Platz wird sofort reserviert, Inhalt per Hook von der angezeigten Seite) und `sidebar` (zweite Navigationsebene; dann hat die Hauptroute keine eigene Seite, der Inhalt ist der gewählte Eintrag). Alle vier Kombinationen sind erlaubt.
- Die Schalter gehören der Hauptroute; Sidebar-Einträge fremder Plugins können die Kopfzeile befüllen, aber nicht an- oder abschalten.
- Weitere Bereiche (z. B. `footer`, rechte Seitenansicht) kommen als weitere Schalter, wenn sie gebraucht werden.

## 2026-10-02 — Bereich 2b: URLs

### Decided

- URL-Form A: Jeder Teil des Pfads beginnt mit der ID dessen, der ihn beiträgt, ohne Ausnahmen, z. B. `/process-manager/overview`, `/process-manager/overview/process-manager/patients`, `/process-manager/overview/process-builder/editor`, `/core/patients`. Kollisionen sind damit ausgeschlossen.
- Der Pfad bestimmt die Ansicht; Query-Parameter für den Zustand einer Ansicht (z. B. Filter) gehören der Seite, die sie liest. Der Core verwaltet sie in STORY-004 nicht. Ein systematisches Schema für Einstiegs-URLs mit Parametern ist ein eigener Punkt (Bereich 5).

### Open

- Vorschlag des Projektverantwortlichen zu Sidebar-Beiträgen und Abhängigkeiten: neben `requires` (bevorzugt, hart prüfbar) auch optionale Abhängigkeiten und Teile (Plugin aus unabhängiger Hauptroute und abhängigem Teil; fällt der abhängige Teil aus, lädt der Rest trotzdem). Machbarkeit und Umfang werden geprüft.

## 2026-10-02 — Bereich 2b: Abhängigkeiten von Sidebar-Beiträgen

### Discussed

- Drei Arten von Abhängigkeit: `requires` (hart; Plugin ganz aus, wenn der Host fehlt), `optional` (weich; Beitrag wird still übergangen, kein Import vom Host möglich), `parts` (Teile mit eigenem `requires` und eigener Einstiegsdatei; fällt ein abhängiger Teil aus, läuft der Rest). `parts` bräuchte Änderungen an Manifest-Schema, Registry (Status je Teil), ESLint-Regel und Katalog. Das Verhalten von `parts` lässt sich heute schon mit einem zweiten Plugin erreichen (z. B. `process-builder-pm` mit `requires: ["process-builder", "process-manager"]`).
- Ungeprüfte Felder nur „vorbereiten“ wurde verworfen: Ein angenommenes, aber wirkungsloses Feld verhält sich still anders als erwartet.

### Decided

- Jetzt nur `requires`, hart geprüft. Ein Beitrag in die Stelle eines Plugins, das nicht in `requires` steht, ist ein Fehler im Plugin und wird gemeldet. Tabs (Stelle des Cores) brauchen kein `requires`.
- `optional` und `parts` stehen als geplante Erweiterungen in der Spec, mit dem Hinweis auf das zweite Plugin als heutigen Weg für `parts`. Gebaut werden sie mit einem echten Nutzer.

## 2026-10-02 — Bereich 3a: Reihenfolge

### Discussed

- Die Reihenfolge der Plugins in `config.json` taugt nicht: `plugins` ist ein JSON-Objekt, dessen Schlüsselreihenfolge formal keine Bedeutung hat; außerdem kann ein Plugin mehrere Tabs haben und der Core trägt selbst bei. Alternativen waren eine Zahl `order` im Beitrag oder nur eine feste Regel.

### Decided

- Die Reihenfolge der Tabs steht als Liste in der App-Config unter `navigation`, Schlüssel ist die Stelle (`core.main`), Einträge in URL-Form (z. B. `process-manager/overview`). Nicht aufgeführte Einträge folgen danach nach fester Regel: Core zuerst, dann Plugins nach ID, innerhalb eines Plugins in Definitionsreihenfolge. Unbekannte oder inaktive Einträge in der Liste werden übersprungen (Warnung im Log im Entwicklungsmodus). Ohne `navigation` gilt nur die feste Regel.
- Sidebar-Einträge nutzen denselben Mechanismus mit dem Namen der Sidebar-Stelle als Schlüssel (z. B. `process-manager.overview`). Feste Regel dort: zuerst die eigenen Einträge des Hosts in Definitionsreihenfolge, danach fremde Einträge nach Plugin-ID.

## 2026-10-02 — Bereich 3b: Start

### Decided

- Startansicht unter `navigation.start` in der App-Config (URL-Form, auch ein Sidebar-Eintrag möglich). Fehlt sie oder ist die Ansicht nicht verfügbar, geht es zum ersten Tab (Warnung im Entwicklungsmodus). Umleitungen ersetzen den Eintrag im Browserverlauf.
- Ohne jeden Tab zeigt der Core im Inhaltsbereich einen Hinweis, dass keine Ansichten verfügbar sind.
- Ein Tab mit Sidebar ohne gewählten Eintrag leitet zum ersten Eintrag nach der Reihenfolge aus Bereich 3a um (ersetzend).
- Leere Sidebar: Der Tab bleibt sichtbar, im Inhaltsbereich steht ein Hinweis, im Log eine Warnung.

## 2026-10-02 — Bereich 4: Tote Links und Webserver

### Discussed

- Fälle einer Adresse ohne Ansicht: unbekannt, Plugin abgeschaltet, Plugin fehlgeschlagen oder blockiert, Sidebar-Eintrag fehlt bei aktivem Host. Der Core erkennt den Besitzer am ersten Pfadteil und den Zustand aus der Registry.
- Webserver geprüft: Entwicklung (`EZF-Docker/config/proxy/nginx.conf`) leitet alles an den Vite-Dev-Server weiter, der unbekannte Pfade standardmäßig mit `index.html` beantwortet. Produktion (`EZF-Docker/config/frontend/nginx.conf`) hat bereits `try_files $uri $uri/ /index.html`. `config.json` wird absolut über `/config.json` geladen, Vite nutzt `base` `/`; tiefe Pfade funktionieren damit.

### Decided

- Log bei toten Links: unbekannte Adresse und abgeschaltetes Plugin als `info` mit der aufgerufenen Adresse; fehlgeschlagene Plugins werden nicht erneut gemeldet (schon beim Start gemeldet).
- Keine Änderung an nginx nötig.

### Open

- Darstellung toter Links: Hinweisseite im App-Rahmen, und wie viele unterschiedliche Texte. Der Projektverantwortliche möchte die Komplexität klein halten.

## 2026-10-02 — Bereich 4: Darstellung toter Links

### Discussed

- Aufwand: eine Auffang-Route, eine Funktion „Besitzer und Zustand einer Adresse“ (wird für Startansicht und Reihenfolge ohnehin gebraucht) und eine Hinweis-Komponente; keine Voraussetzungen in Backend oder nginx. Varianten mit einem, zwei oder drei Texten.

### Decided

- Hinweisseite im App-Rahmen (Tabs bleiben) mit Knopf zur Startseite und zwei Texten: „gibt es nicht“ (kein Besitzer mit dieser ID oder keine Ansicht dieses Namens) und „derzeit nicht verfügbar“ (Besitzer abgeschaltet, fehlgeschlagen oder blockiert).
- Fehlt nur ein Sidebar-Eintrag bei aktivem Host, bleibt die Sidebar sichtbar und der Hinweis steht im Inhaltsbereich.

## 2026-10-02 — Bereich 5: Einstiegs-URLs

### Discussed

- Abkürzungen gehen mit 2.6/2.7 schon; für andere Tools fehlen Stabilität gegenüber inneren Adressen, ein Überblick über Außen-Schnittstellen und eine Prüfung der Parameter.
- Datenschutz: Query-Parameter landen in Browserverlauf, Lesezeichen und den Zugriffslogs von nginx und Proxys. Ein Umweg über das Backend wurde vorgeschlagen und abgelehnt.

### Decided

- Zielkonzept benannte Einstiege: Core oder Plugin melden einen Einstieg mit Parameter-Schema an; erreichbar unter `/core/link/<owner-id>/<name>`; der Core prüft die Parameter und leitet zur Ansicht oder Aktion weiter. Nicht Teil von STORY-004; gebaut mit dem ersten echten Nutzer. Das URL-Schema aus 2.6 lässt dafür schon Platz.
- Ein Einstieg legt nie selbst etwas an oder ändert etwas; er öffnet die Ansicht und füllt höchstens ein Formular vor. Gespeichert wird erst durch den Nutzer.
- Einstiege sind ausdrücklich eine API über die URL: Andere Tools verlinken die App mit Daten (z. B. zum Vorbereiten einer Patienten-Neuanlage), ohne dass die Backends verbunden werden müssen. Personendaten in den Parametern sind damit gewollt.

### Open

- Wie Personendaten in Einstiegs-URLs aus Server-Logs herausgehalten werden (Vorschlag: Fragment statt Query).
- Wo das Konzept im Backlog landet (eigene Story unter EPIC-001 oder nur Erwähnung in der Spec).

## 2026-10-02 — Bereich 5: Daten in Einstiegs-URLs

### Discussed

- Unterschied zwischen Daten in Anfragen/Antworten (per TLS übertragen, von nginx standardmäßig nicht geloggt) und Daten in der URL (Pfad und Query stehen standardmäßig im Zugriffslog). Backend und nginx stehen unter eigener Kontrolle; der Projektverantwortliche sieht das nicht als kritisch.

### Decided

- Daten zum Vorausfüllen stehen im Fragment (`#`); die App liest sie, prüft sie und entfernt das Fragment danach aus der Adresszeile. Kennungen und Zustand (z. B. PIZ, Filter) stehen als Query (`?`).
- Kein Punkt für EPIC-006.

## 2026-10-02 — Bereich 5: Ablage im Backlog

### Decided

- Das Einstiegs-Konzept steht in STORY-011 „Einstiegs-URLs für andere Tools“ unter EPIC-001 (nicht erforderlich für den Parent; abhängig von TASK-001 und STORY-004).
- EPIC-006 „Sprint“ wurde als Sammelstelle für Punkte angelegt, die der Projektverantwortliche im Sprint mit dem Team klärt.

## 2026-10-02 — Bereich 5: `?` und `#`

### Decided

- Geplant wird nur mit `#` für Daten zum Vorausfüllen. Kennungen und Zustand einer Ansicht bleiben als Query (`?`); alles ins Fragment zu verlegen widerspricht der HTTP-Struktur und der Bedeutung von `?` im Router.
- Patientendaten in Zugriffslogs (App-Links, Backend-Suche per GET-Filter) klärt der Projektverantwortliche im Team: TASK-018 unter EPIC-006.

## 2026-10-02 — Bereich 6: Test-IDs

### Discussed

- Tabs und Sidebar-Einträge zeichnet der Core; es gibt beliebig viele, bekannt erst zur Laufzeit, und der Core kennt die Plugins nicht. Alternativen: alles in den zweiten Teil der ID (nicht eindeutig, da Bindestriche in IDs und Namen vorkommen) oder gemeinsame ID plus zweites Attribut (verstößt gegen Regel 7.1).

### Decided

- Der Core exportiert Funktionen, die die IDs pro Beitrag bauen, z. B. `coreTestIds.navTab("process-manager", "overview")` → `core.nav-tab.process-manager.overview` und `coreTestIds.sidebarItem("process-manager.overview", "process-builder", "editor")` → `core.sidebar-item.process-manager.overview.process-builder.editor`.
- Regel 7.2 in `docs/development/architecture.md` ist geändert (freigegeben): Pro Beitrag erzeugte Elemente hängen die Identität des Beitrags als weitere durch Punkte getrennte Teile an; der Besitzer exportiert eine Funktion, die diese IDs baut.
- Feste Elemente (Hinweise, Knopf zur Startseite, Kopfzeile, Sidebar) bekommen normale zweiteilige Konstanten.

## 2026-10-02 — Bereich 7a: Auth und App-Leiste

### Discussed

- Alter Code: `RequireAuth` um jede Route einzeln, `/login` ohne Schutz; App-Leiste mit Tabs, Sprachumschalter, Hell/Dunkel und Avatar-Menü (Account, About, Superset).

### Decided

- Alle Ansichten von Core und Plugins hängen im Router unter einem gemeinsamen Knoten (dem App-Rahmen). STORY-005 legt den Schutz einmal um diesen Knoten; Plugins kümmern sich nicht selbst darum. Die Anmeldeseite liegt außerhalb (z. B. `/core/login`). STORY-004 baut keinen Platzhalter für den Schutz.
- Die App-Leiste bringt in STORY-004 nur Titel und Tabs.
- Sprachumschalter und Hell/Dunkel: TASK-019 unter EPIC-001. Avatar-Menü mit Account, About und Superset: TASK-020 unter STORY-005. Ob Superset ein fester Core-Eintrag oder ein Plugin-Beitrag in einen Menü-Slot wird, entscheidet sich dort.

## 2026-10-02 — Bereich 7b: Dialog-Demo und Nachweis Neuladen

### Decided

- Die Dialog-Demo wird die Route `/core/dev/dialogs`, nur im Entwicklungsmodus registriert, ohne Tab, im normalen App-Rahmen. `?demo=dialogs`, `src/app/dev/demoRoute.ts` und sein Test entfallen; `tests/README.md` wird angepasst. Dass die Demo später ganz aus dem Code muss, steht in den Notizen von EPIC-002.
- „Übersteht ein Neuladen“ wird in STORY-004 mit Vitest nachgewiesen: Der Router startet mit einer festen Adresse, die Ansicht muss allein daraus entstehen. Ein echter Neuladen-Test im Browser kommt mit TASK-021 „Selenium für Systemtests einrichten“ unter EPIC-001.

## 2026-10-02 — Bereich 7c: Altlasten und Sprünge zwischen Plugins

### Discussed

- Sprünge im alten Code: Doppelklick in `PatientTable.tsx:54` und `ProcessOverviewMainView.tsx:66` führt per `navigate('/' + routeInformations.singlePatient.path)` in die Details. Beide liegen künftig im selben Plugin `process-manager`; echte Sprünge zwischen Plugins entstehen erst mit EPIC-004. Der Patient wird vorher in den Store gelegt (`setCurPatient`), die URL nennt ihn nicht.

### Decided

- Sechs Altlasten stehen als Zeilen in „Legacy findings“ von `docs/development/architecture/migration.md` (freigegeben): Sidebar-Auswahl nur im State, Overview-Pfad mit optionalen Parametern, `disabled`, `isNavlink`, `setHeaderView`, `RequireAuth` je Route.

### Open

- Wie Sprünge in andere Ansichten künftig gebaut werden (Hilfsfunktion des Cores für eigene Pfade, Link-Funktionen des Besitzers mit `requires`, Einstiege aus STORY-011 für unabhängige Plugins). Der Projektverantwortliche wollte zuerst sehen, wo es solche Sprünge bisher gab.
- Dass der Patient vor dem Sprung nur im Store liegt und nicht in der URL steht, ist bei TASK-001 als offene Frage vermerkt.

## 2026-10-02 — Bereich 7c: Sprünge in andere Ansichten

### Discussed

- Sprünge im alten Code: Doppelklick in `PatientTable.tsx:54` und `ProcessOverviewMainView.tsx:66` führt per von Hand gebautem Pfad in die Details. Beide liegen künftig innerhalb von `process-manager`; einen Sprung zwischen zwei Plugins gibt es heute nicht, er könnte erst mit EPIC-004 entstehen.

### Decided

- Der Core bietet eine Hilfsfunktion, die aus Stelle, Besitzer und Name den Pfad nach URL-Form A baut; Tabs, Sidebar und Plugins nutzen sie für eigene Ansichten. Gebaut in STORY-004.
- Sprünge zwischen Plugins werden jetzt nicht entschieden. Die Spec nennt als geplante Erweiterung die gesehenen Möglichkeiten (Link-Funktionen des Ziel-Plugins bei `requires`, Einstiege aus STORY-011 für unabhängige Plugins); entschieden wird mit dem ersten echten Fall.

## 2026-10-02 — Stand: Specs zur Durchsicht

### Discussed

- Specs für TASK-016 und TASK-017 sind geschrieben; Ziel und Abschlusskriterien von TASK-016, TASK-017 und STORY-004 sind angepasst.

### Open

- Durchsicht der Specs durch den Projektverantwortlichen, geplant in der Woche ab 2026-10-05. Ohne ausdrückliche Besprechung ergänzt und zu prüfen: reservierte Namen `link`, `login`, `dev` unter `/core/…` (Dialog-Demo `/core/dev/dialogs`); Ladeanzeige; „Erneut versuchen“ lädt die Seite wirklich neu; Umleitungen behalten keine Query-Parameter; Name der Sidebar-Stelle `<owner-id>.<tab-name>`; ganzes Plugin `failed` mit neuem Code `contribution-invalid` bei Sidebar-Beitrag ohne `requires` oder in eine unbekannte Stelle; `sidebar: true` bis TASK-017 ungültig; Beispiel-Plugins `example` (Tab, später Tab `hub` mit Eintrag `start`) und `example-addon` (Eintrag `panel`).
- Danach: TASK-015 auf Awaiting confirmation; Commit von `docs/development/architecture.md`, `docs/development/architecture/migration.md` und Backlog im Hauptcheckout.

## 2026-10-05 — Durchsicht der Specs: Gruppe 1 (URLs)

### Discussed

- Reservierte Namen unter /core/…: Nur dev wird reserviert, und zwar als Präfix /dev/<owner-id>/<name> statt /core/dev, damit auch Plugins Entwicklungsansichten anzeigen können (z. B. /dev/filter/…). Die Dialog-Demo liegt unter /dev/core/dialogs.
- Query-Parameter bei Umleitungen: bleiben wie in der Spec (nicht erhalten), wird bei Bedarf neu angegangen.

### Decided

- Die Plugin-ID dev ist reserviert (wie core).
- link und login werden nicht jetzt reserviert, sondern in STORY-011 und STORY-005 festgelegt.
- Wie Plugins Entwicklungsansichten beitragen, wird mit dem ersten echten Fall entschieden.

## 2026-10-05 — Durchsicht der Specs: Korrektur zu Gruppe 1

### Discussed

- Missverständnis: link und login sollen sehr wohl als Namen unter /core/… gesperrt werden.

### Decided

- Gesperrt sind die Namen link und login unter /core/… (Core-Beiträge dürfen sie nicht verwenden). dev wird nicht als Name unter /core gesperrt, sondern als Plugin-ID reserviert; Entwicklungsrouten liegen unter /dev/<owner-id>/<name>.

## 2026-10-05 — Durchsicht der Specs: Gruppen 2 und 3

### Discussed

- Ladeanzeige: eine zentrale, minimale Komponente des Cores (Fortschrittskreis, übersetzter Text, Test-ID), ohne Verzögerung; Verfeinerungen kommen in EPIC-007 „Später und im Blick“ (neu angelegt als Merkliste für Ideen, Beobachtungen und Vorgemerktes, bleibt dauerhaft offen).
- „Erneut versuchen“ in der Fehlergrenze lädt die Seite wirklich neu (Import erneut anstoßen).
- Name der Sidebar-Stelle: <owner-id>.<tab-name>.
- Fehlerfall bei Sidebar-Beitrag ohne requires auf den Host oder zu unbekannter Stelle.

### Decided

- Zentrale minimale Ladeanzeige bleibt in der Spec von TASK-016.
- „Erneut versuchen“ lädt wirklich neu.
- Stellenname <owner-id>.<tab-name> mit Punkt als Trennzeichen.
- Ungültiger Sidebar-Beitrag macht das ganze Plugin failed mit Code contribution-invalid (laut, nicht still).

## 2026-10-05 — Durchsicht der Specs: Gruppe 4 und Abschluss

### Discussed

- sidebar: true bis TASK-017: ungültig (definition-invalid), Sperre entfällt mit TASK-017.
- Beispiel-Plugins example (Tab mit Seite und Kopfzeile; in TASK-017 zusätzlich Tab hub mit Eintrag start) und example-addon (requires example, Eintrag panel in example.hub).

### Decided

- Beides wie in den Specs beschrieben. Damit sind alle ohne Besprechung ergänzten Punkte durchgesehen; die Specs von TASK-016 und TASK-017 sind vom Projektverantwortlichen freigegeben.
