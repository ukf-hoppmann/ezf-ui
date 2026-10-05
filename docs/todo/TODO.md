# Projekt-Backlog

Aktive Projektarbeit: offen, in Arbeit oder wartet auf eine Entscheidung des
Projektverantwortlichen. Erledigte und abgelehnte Einträge werden nach
`archive.md` verschoben; Notizen und Specs pro Eintrag liegen in `items/<ID>/`.

Format: Claude_Harness-Backlogformat Version 1. Die Regeln stehen im
`todo`-Skill des claude-harness-Plugins (`skills/todo/format.md`).

## Work items

- `EPIC-001` **Modulares Frontend: Core und Plugin-Infrastruktur**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Important.
  - Dependencies: None.
  - Goal: Ein neues `src` mit Core (Boot, Config, Routen, Store, Auth,
    Patient, Root-Layout), `shared`-Schicht und Plugin-Infrastruktur
    (Registry, Slots, Unterrouten, Aktivierung per JSON-Schema-geprüfter
    Config) nach `docs/development/architecture.md`; der bisherige Code
    liegt unverändert in `src_old`.
  - Completion criteria: `src` ist nach `src_old` verschoben und nichts
    importiert daraus; der Core importiert kein Plugin; ein Plugin lässt
    sich per Config an- und abschalten und die App läuft in jeder
    Kombination; eine ungültige Config wird beim Start mit klarer Meldung
    abgelehnt; die Abhängigkeitsregeln werden per ESLint geprüft und `tsc`
    sowie `eslint` laufen fehlerfrei.
  - Summary: Die UI wird wie das Backend aufgebaut: ein schlanker Kern und
    Plugins, die sich zur Laufzeit per Config an- und abschalten lassen. Der
    alte Code wandert nach `src_old`, der neue Aufbau startet von null.
  - Notes: `items/EPIC-001/EPIC-001_notes.md`.

- `EPIC-002` **ProcessManager als Plugin**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `EPIC-001`.
  - Goal: Das Plugin `process-manager` bietet die Funktionen der bisherigen
    Prozessverwaltung mit eigener Hauptroute, Unterrouten, eigenem State und
    eigenen API-Endpunkten nach den Architekturregeln.
  - Completion criteria: Prozess-Übersicht, Prozessliste, Formular-Stepper
    mit Speichern und Validierung sowie rekursive Unterformulare
    funktionieren wie in `src_old`; das Plugin ist abschaltbar, ohne dass
    die App bricht; es nutzt Core und andere Schichten nur über deren
    öffentliche API.
  - Summary: Die bisherige Prozessverwaltung (Prozess-Übersicht,
    Prozessliste, Formular-Stepper, Unterformulare) wird als erstes großes
    Plugin im neuen Aufbau umgesetzt. Die Formular-Engine wird vorher
    gesondert geplant.
  - Notes: `items/EPIC-002/EPIC-002_notes.md`.

- `EPIC-003` **ProcessBuilder als Plugin**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `EPIC-002`.
  - Goal: Das Plugin `process-builder` hängt sich als Unterroute an einen
    Slot des ProcessManagers und bietet den bisherigen Vorlagen-Editor.
  - Completion criteria: Vorlagen lassen sich wie in `src_old` anlegen,
    bearbeiten (Formulare, Felder, Optionen, Drag & Drop, Unterformulare),
    in der Vorschau prüfen und speichern; das Plugin deklariert
    `process-manager` in `requires` und nutzt nur dessen öffentliche API;
    ist der ProcessManager inaktiv, ist auch der Builder inaktiv.

- `EPIC-004` **VariantFilter-Plugin**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: VariantFilter.
  - Priority: Normal.
  - Dependencies: `EPIC-001`.
  - Goal: Ein neues Plugin `variant-filter` mit eigener Route, eigenem State
    und eigenen Komponenten, das auf den Patienten aus dem Core zugreift.
  - Completion criteria: Der fachliche Umfang ist in den Notizen oder einer
    Spec festgelegt und umgesetzt; das Plugin ist unabhängig vom
    ProcessManager an- und abschaltbar.

- `STORY-004` **Navigation und Slots**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-003`, `TASK-002`.
  - Goal: Hauptrouten und Navigationsleiste entstehen aus den aktiven
    Plugins; Plugins bieten eigene Slots an (Namensschema
    `<owner-id>.<name>`), die Sidebar ist die zweite Navigationsebene als
    Unterrouten des Host-Plugins. Umgesetzt wird nur der Slot-Typ
    „Unterroute in der Sidebar“; weitere Slot-Typen kommen mit ihrem ersten
    echten Nutzer.
  - Completion criteria: Ein Beispiel-Plugin mit Hauptroute und ein
    Unterplugin in dessen Sidebar-Slot werden angezeigt; jede Ansicht ist
    per URL erreichbar und übersteht ein Neuladen (Nachweis mit Vitest); ist
    das Host-Plugin inaktiv, verschwindet auch das Unterplugin ohne Fehler.
  - Summary: Plugins erscheinen automatisch in der Navigation, und kleine
    Plugins können sich in große einhängen.
  - Notes: `items/STORY-004/STORY-004_notes.md`.

- `STORY-005` **Store, API und Auth im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`, `TASK-002`.
  - Goal: Plugins hängen eigene Store-Slices (unter ihrer Plugin-ID) und
    API-Endpunkte an den Core an; der Core stellt die Basis-API mit
    Behandlung von 401/407 und den LDAP-Login bereit.
  - Completion criteria: Ein Beispiel-Plugin nutzt eigenen State und einen
    eigenen Endpunkt; ist es inaktiv, fehlt sein Slice im Store; eine
    401-Antwort leitet auf den Login um; Login und Logout funktionieren wie
    in `src_old`.
  - Summary: Store, API-Anbindung und Anmeldung werden in den Core gebracht.
  - Notes: `items/STORY-005/STORY-005_notes.md`.

- `STORY-006` **Fachliche Domänen im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-005`.
  - Goal: Der Core hat einen einheitlichen, schlanken Aufbau für fachliche
    Daten, die mehrere voneinander unabhängige Plugins brauchen (State,
    Endpunkte und öffentliche API je Domäne, exportiert über
    `core/index.ts`). Der Patient ist die erste Domäne.
  - Completion criteria: Die Patienten-Domäne ist nach diesem Aufbau
    umgesetzt; Plugins nutzen sie nur über die öffentliche API des Core; ein
    Patient lässt sich wie in `src_old` per PIZ in der URL öffnen.
  - Summary: Der Kern bekommt einen festen Platz für Daten, die mehrere
    Plugins teilen. Als Erstes kommt der Patient dorthin; welche
    Patientendaten das genau sind, klärt ein eigener Task.

- `TASK-001` **Patienten-Domäne klären und spezifizieren**
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Festlegen, welche Patientendaten der Core hält, wie sie geladen
    werden und wie Plugins den aktuellen Patienten auswählen und lesen; das
    Ergebnis ist die Spec von `STORY-006`.
  - Completion criteria: Die Spec von `STORY-006` liegt vor und ist vom
    Projektverantwortlichen freigegeben.
  - Summary: Es wird festgelegt, welche Patientendaten der Core hält und wie
    Plugins den aktuellen Patienten wählen und lesen.
  - Notes: `items/TASK-001/TASK-001_notes.md`.

- `TASK-012` **Prüfen, ob Log-Fälle vor dem Login fürs Backend relevant sind**
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Prospective.
  - Dependencies: `TASK-010`.
  - Goal: Perspektivisch prüfen, ob es Fehler oder Meldungen vor dem Login
    gibt (z. B. ungültige App-Config, Fehler beim Login, Backend nicht
    erreichbar), die im Backend-Log gebraucht werden. Falls ja, wird mit dem
    Backend geklärt, ob es Log-Meldungen ohne Token annehmen soll.
  - Completion criteria: Die Log-Fälle vor dem Login sind aufgelistet und
    bewertet; festgehalten ist, ob das Backend angepasst werden soll und,
    falls ja, was das Frontend dafür braucht.
  - Summary: Prüfen, ob Fehler vor dem Login im Backend-Log landen sollten.
  - Notes: `items/TASK-012/TASK-012_notes.md`.

- `EPIC-005` **Backend-Änderungen**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-30.
  - Area: Backend.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Sammelstelle für Änderungen am Backend, die das Frontend braucht.
    Das Backend wird separat vom Team umgesetzt, nicht von der KI; jede
    Änderung ist so beschrieben (Spec), dass sie im Sprint-Meeting
    eingeplant werden kann.
  - Completion criteria: Alle gesammelten Änderungswünsche sind im Backend
    umgesetzt oder bewusst verworfen, und das Frontend ist gegen das
    geänderte Backend geprüft.
  - Summary: Hier stehen alle Änderungen, die am Backend nötig sind, damit
    man sie an einer Stelle findet.

- `STORY-009` **Log-Endpunkt für das neue Log-Format erweitern**
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-30.
  - Area: Backend.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Endpunkt `persistLogFromUi` nimmt Log-Einträge im neuen Format
    des Frontends an (u. a. Fehler-ID, Zeit, Sitzungs-ID, Route, Herkunft,
    Nutzermeldung, Fehler, data) und speichert sie durchsuchbar, vor allem
    nach Sitzungs-ID und Fehler-ID. Beschreibung der Änderung in der Spec
    dieser Story; Frontend-Seite: TASK-010.
  - Completion criteria: Das Backend speichert Einträge im neuen Format;
    Suche nach Sitzungs-ID und Fehler-ID ist möglich; die Ausgabe ans
    Backend (TASK-010) ist im Funktionstest gegen das echte Backend geprüft.
  - Summary: Das Backend soll die neuen, ausführlicheren Log-Meldungen der
    Oberfläche annehmen und durchsuchbar speichern.
  - Spec: `items/STORY-009/STORY-009_spec.md`.

- `STORY-010` **Endpunkt zur Prüfung der Verbindung**
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-30.
  - Area: Backend.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Backend bietet einen leichten Endpunkt, mit dem das Frontend
    prüft, ob Backend erreichbar und Anmeldung gültig ist. Genutzt vom
    Verhalten bei Verbindungsverlust (STORY-005). Beschreibung der Änderung
    folgt mit der Planung von STORY-005.
  - Completion criteria: Der Endpunkt unterscheidet in seiner Antwort
    erreichbar und angemeldet, erreichbar und nicht angemeldet; die
    Beschreibung liegt als Spec vor; das Frontend nutzt ihn (STORY-005).
  - Summary: Ein einfacher Endpunkt, über den die Oberfläche prüfen kann, ob
    die Verbindung zum Server und die Anmeldung noch funktionieren.

- `TASK-015` **Konzept Navigation und Slots klären und spezifizieren**
  - Type: Task.
  - Parent: `STORY-004`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-01.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die offenen Fragen zu Routing, URL-Schema, Slot-Vertrag,
    Reihenfolge, toten Links, Test-IDs und Abgrenzung zu Auth (STORY-005)
    sind mit dem Projektverantwortlichen entschieden; für die
    Umsetzungs-Tasks liegen Specs vor.
  - Completion criteria: Die Entscheidungen stehen in den Notizen; die Tasks
    für Hauptrouten und Slots haben je eine Spec; über benötigte neue
    Abhängigkeiten (z. B. `react-router`) hat der Projektverantwortliche
    entschieden.
  - Summary: Vor dem Bau der Navigation wird geklärt und aufgeschrieben, wie
    Routen, URLs und Andockpunkte für Plugins aussehen.
  - Notes: `items/TASK-015/TASK-015_notes.md`.

- `TASK-016` **Hauptrouten, App-Rahmen und Unterlayout**
  - Type: Task.
  - Parent: `STORY-004`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-01.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-015`.
  - Goal: Plugins und Core tragen Hauptrouten bei, deren Seiten per Lazy
    Import geladen werden. Der Core baut daraus den App-Rahmen mit Titel und
    Tabs und zeigt jede Hauptroute in einem Unterlayout, dessen Kopfzeile
    die Hauptroute per Schalter anfordert und die aktive Seite per Hook
    befüllt. Pfade, Reihenfolge, Startansicht, tote Links und Test-IDs sind
    wie in der Spec aus TASK-015 geregelt.
  - Completion criteria: Das Beispiel-Plugin erscheint als Tab; seine Seite
    ist per URL erreichbar und übersteht ein Neuladen (Nachweis mit Vitest);
    ist es abgeschaltet, gibt es weder Tab noch Route und der Code der Seite
    wird nicht geladen; ein fehlgeschlagener Lazy Import wird gemeldet, ohne
    die App zu stören; die Kopfzeile lässt sich per Hook befüllen; die
    Dialog-Demo ist nur im Entwicklungsmodus unter `/core/dev/dialogs`
    erreichbar; das Verhalten entspricht der Spec aus TASK-015.
  - Summary: Jedes eingeschaltete Plugin bekommt automatisch einen Eintrag
    in der oberen Navigation und eine eigene Seite mit Adresse.
  - Notes: `items/TASK-016/TASK-016_notes.md`.
  - Spec: `items/TASK-016/TASK-016_spec.md`.

- `TASK-017` **Sidebar und Unterrouten**
  - Type: Task.
  - Parent: `STORY-004`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-01.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-016`.
  - Goal: Eine Hauptroute kann per Schalter eine Sidebar haben. Diese bietet
    eine Stelle `<owner-id>.<name>`, in die der Host selbst und Plugins mit
    dem Host in `requires` Unterrouten einhängen. Der Core zeichnet die
    Sidebar als zweite Navigationsebene.
  - Completion criteria: Ein zweites Beispiel-Plugin hängt sich in die
    Sidebar des ersten; seine Ansicht ist per URL erreichbar und übersteht
    ein Neuladen (Nachweis mit Vitest); ist das Host-Plugin inaktiv,
    verschwindet das Unterplugin ohne Fehler; ein Beitrag ohne `requires`
    auf den Host wird als Fehler gemeldet; das Verhalten entspricht der Spec
    aus TASK-015.
  - Summary: Kleine Plugins können sich als Eintrag in die Seitenleiste
    eines großen Plugins einhängen.
  - Notes: `items/TASK-017/TASK-017_notes.md`.
  - Spec: `items/TASK-017/TASK-017_spec.md`.

- `EPIC-006` **Sprint**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Team.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Sammelstelle für Punkte, die der Projektverantwortliche im Sprint
    mit dem Team klärt.
  - Completion criteria: Alle gesammelten Punkte sind im Sprint geklärt und
    die Ergebnisse in den betroffenen Backlog-Einträgen festgehalten.
  - Summary: Hier landen Fragen, die im Sprint mit dem Team besprochen
    werden.

- `STORY-011` **Einstiegs-URLs für andere Tools**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-001`, `STORY-004`.
  - Goal: Core und Plugins können benannte Einstiege anbieten, über die
    andere Tools die App per Link mit Daten öffnen (z. B. Patient öffnen,
    Neuanlage vorbereiten), ohne dass die Backends verbunden werden müssen.
  - Completion criteria: Ein Einstieg mit Parameter-Schema ist unter
    `/core/link/<owner-id>/<name>` erreichbar; der Core prüft die Parameter
    und öffnet die Zielansicht; Daten zum Vorausfüllen kommen aus dem
    Fragment und werden danach aus der Adresszeile entfernt; ein Einstieg
    speichert nie selbst etwas.
  - Summary: Andere Tools sollen unsere App per Link öffnen und dabei z. B.
    ein Formular für einen neuen Patienten vorausfüllen können.
  - Notes: `items/STORY-011/STORY-011_notes.md`.

- `TASK-018` **Patientendaten in URLs und Zugriffslogs mit dem Team klären**
  - Type: Task.
  - Parent: `EPIC-006`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Team.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Mit dem Team ist geklärt, ob und wie Patientendaten aus URLs
    (App-Links und Backend-Suche per GET-Filter) aus den Zugriffslogs
    herausgehalten werden.
  - Completion criteria: Das Ergebnis der Besprechung steht in den Notizen;
    nötige Änderungen (z. B. nginx-Log-Format, Backend-Suche per POST) sind
    als Backlog-Einträge angelegt oder bewusst verworfen.
  - Summary: Im Team besprechen, ob Patientendaten, die in Adressen stehen,
    in den Server-Logs landen dürfen und was dagegen getan wird.
  - Notes: `items/TASK-018/TASK-018_notes.md`.

- `TASK-019` **Sprachumschalter und Hell/Dunkel in der App-Leiste**
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`.
  - Goal: Der Nutzer kann in der App-Leiste die Sprache (Deutsch, Englisch,
    Französisch) und das Farbschema (hell, dunkel) umschalten, wie in
    `src_old/Views/Basics/Navigation/NavigationBar.tsx`.
  - Completion criteria: Sprache und Farbschema lassen sich in der
    App-Leiste umschalten und überstehen ein Neuladen; die Bedienelemente
    tragen Test-IDs des Cores.
  - Summary: Die Schalter für Sprache und hell/dunkel aus der alten
    Navigationsleiste kommen in die neue App-Leiste.

- `TASK-020` **Avatar-Menü mit Account, About und Superset**
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`.
  - Goal: Die App-Leiste hat ein Avatar-Menü mit Account (Benutzerdaten,
    Abmelden), About (Version und Infos zur App) und einem Link zu Superset,
    wie in `src_old/Views/Basics/Navigation/NavigationBar.tsx`.
  - Completion criteria: Das Menü zeigt den angemeldeten Nutzer und erlaubt
    das Abmelden; About zeigt die Version; der Superset-Link ist erreichbar.
    Ob Superset ein fester Eintrag des Cores (Adresse aus der Config) oder
    ein Plugin-Beitrag in einen Menü-Slot ist, ist entschieden und
    umgesetzt.
  - Summary: Das Benutzermenü oben rechts aus der alten App kommt zurück,
    sobald es eine Anmeldung gibt.

- `TASK-021` **Selenium für Systemtests einrichten**
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`.
  - Goal: Systemtests mit Selenium (Regel 8) laufen im neuen Projekt gegen
    die laufende App; der erste Systemtest prüft den Ablauf Tab wählen,
    Sidebar-Eintrag wählen, Seite neu laden, Ansicht unverändert.
  - Completion criteria: `tests/implementation/system/` enthält den ersten
    Selenium-Test, der Elemente nur über Test-IDs findet; Aufruf und
    Voraussetzungen (Browser-Treiber, laufende App) stehen in
    `tests/README.md`; neue Pakete (z. B. `selenium-webdriver`) sind vor der
    Installation vom Projektverantwortlichen freigegeben.
  - Summary: Echte Browser-Tests wieder möglich machen; der erste prüft,
    dass eine Ansicht ein Neuladen übersteht.

- `EPIC-007` **Später und im Blick**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-10-05.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Ablage für Ideen, Beobachtungen und Dinge, die bei späteren
    Entscheidungen zu beachten sind, aber noch nicht umgesetzt werden, damit
    sie nicht untergehen.
  - Completion criteria: Wird nie abgeschlossen. Jeder Eintrag wird
    umgesetzt, in eine passende Story verschoben oder verworfen; jeder
    Eintrag nennt seinen Auslöser (wann er wieder angesehen wird).
  - Summary: Merkliste für Ideen und Beobachtungen, die jetzt nicht gebaut
    werden, aber später wichtig werden können.
