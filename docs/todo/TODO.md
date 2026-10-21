# Project Backlog

Active project work: open, in progress, or awaiting a project-owner decision.
Completed and rejected items are moved to `archive.md`; per-item notes and
specs live in `items/<ID>/`.

Format: Claude_Harness backlog format version 2. The rules are defined in
`docs/techdocs/interfaces.md` of the ToDo Viewer.

## Work items

- `EPIC-002` **ProcessManager als Plugin**
  - Uid: 03daf93b-d309-4aa9-aefe-60308b930d65.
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
  - Summary: Der ProcessManager wird als Plugin neu gebaut, das auf dem
    Patienten-Plugin aufbaut.

- `EPIC-007` **Später und im Blick**
  - Uid: 17067c71-82f6-48f6-b0ab-75ee0edac6a4.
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

- `STORY-012` **Selenium für Systemtests einrichten**
  - Uid: 20724f17-8120-490c-b4b5-40ba70ccb552.
  - Type: Story.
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
  - Summary: Systemtests mit Selenium werden im neuen Projekt eingerichtet;
    ab TASK-048 brauchen die Tasks von STORY-006 sie.

- `STORY-006` **Patientendaten als Basis-Plugin, Core bleibt reines Gerüst**
  - Uid: 284c25ac-46f8-4c96-af13-b510c4c83213.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-005`.
  - Goal: Der Core enthält keine fachliche Domäne, sondern ist nur das
    Gerüst, das Plugins, Store, API, Navigation und Slots verdrahtet. Auch
    die Patientendaten sind ein Plugin (`patient`). Weil fast alle anderen
    Plugins auf dem Patienten aufbauen, ist `patient` ein Basis-Plugin, das
    sie über `requires` einbinden. Die Story klärt und legt fest, ob das
    Abhängigkeitsmodell der Plugins diese Stufung (Basis-Plugins unter
    Fach-Plugins) trägt oder wie es erweitert wird, und setzt das
    Patienten-Plugin danach um.
  - Completion criteria: 1. Das Abhängigkeitsmodell ist geprüft und, wo
    nötig, erweitert; die Architekturregeln sind angepasst und mit dem
    Projektverantwortlichen abgestimmt. 2. Das Patienten-Plugin liegt unter
    `src/plugins/patient` und hält den aktuellen Patienten samt Daten; der
    Core enthält keinen Patientencode. 3. Andere Plugins nutzen den
    Patienten nur über die öffentliche API des Patienten-Plugins und führen
    es in ihrem `requires`. 4. Ein Patient lässt sich wie in `src_old` per
    PIZ in der URL öffnen und übersteht ein Neuladen. 5. Bei abgeschaltetem
    Patienten-Plugin läuft die App weiter; die abhängigen Plugins sind
    inaktiv und das wird verständlich gemeldet.
  - Summary: Der Core wird nicht zum Träger von Fachdaten, sondern bleibt
    reines Gerüst. Auch die Patientendaten werden ein Plugin. Da fast alles
    vom Patienten abhängt, muss geklärt werden, ob die bisherigen
    Abhängigkeiten zwischen Plugins dafür reichen oder um eine zweite Stufe
    (Basis-Plugins) ergänzt werden müssen.

- `EPIC-004` **VariantFilter-Plugin**
  - Uid: 73fcf674-f8b2-453e-b294-5074901bf897.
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

- `EPIC-005` **Backend-Änderungen**
  - Uid: 864c055a-45c9-484b-aa57-66e660b7cea4.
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

- `EPIC-001` **Modulares Frontend: Core und Plugin-Infrastruktur**
  - Uid: 8fe1eadb-6182-47b5-a5d8-3ab669fbb4e6.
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

- `EPIC-003` **ProcessBuilder als Plugin**
  - Uid: 9b8be0d5-8f7a-4d41-9c66-1f65e1f7eafb.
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

- `STORY-011` **Einstiegs-URLs für andere Tools**
  - Uid: bce4e0e1-7797-490e-96ed-18ceb847fe15.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`, `TASK-001`.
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

- `STORY-010` **Endpunkt zur Prüfung der Verbindung**
  - Uid: cae16df6-416d-4c67-b911-916102ac4017.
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

- `STORY-009` **Log-Endpunkt für das neue Log-Format erweitern**
  - Uid: e3cf779b-b7f5-4c61-aafc-e65603337bb6.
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

- `TASK-044` **Geteilte Tabelle in `src/shared`**
  - Uid: 744cb0a2-c60a-400b-a284-a065a13ba9ed.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-19.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: In `src/shared` liegen eine domänenfreie Tabellenkomponente auf
    Basis von ag-grid, ein vorgefertigter Standard-Adapter für das heutige
    Backend und eine Facade, über die man die Tabelle bezieht; es ist der
    erste Inhalt dieser Schicht. Die Tabelle lädt Zeilen seitenweise über
    eine von außen übergebene Ladefunktion, bietet Sortieren und
    Spaltenfilter und kennt weder Patienten noch Store, Core oder ein
    Backend-Format. Das Backend-Wissen (Feldtypen, Übersetzung der Filter in
    das JSON-Filterformat) steckt im Adapter. Die Facade setzt den
    Standard-Adapter; Nutzer übergeben nur, was vom Standard abweicht (z. B.
    einen anderen Adapter). Die Farben kommen aus dem MUI-Theme. Erster
    Nutzer ist die Patiententabelle des Plugins `patient`; spätere Listen
    (z. B. Prozessübersicht) nutzen dieselbe Facade.
  - Completion criteria: 1. Tabelle, Standard-Adapter und Facade liegen
    unter `src/shared` und importieren nur Fremdbibliotheken (Regel 1.2). 2.
    Die Tabelle holt keine Daten selbst und kennt kein Backend-Filterformat;
    Spalten und Ladefunktion werden übergeben, das Backend-Wissen liegt im
    Adapter. 3. Die Facade nutzt ohne Angabe den Standard-Adapter und nimmt
    einen abweichenden Adapter an; die Form der Facade (Komponente mit
    Standardwerten oder Hook, der Einstellungen liefert) ist so gewählt,
    dass die Tabelle nicht bei jedem Rendern neu aufgebaut wird. 4.
    Seitenweises Laden, Sortieren und Spaltenfilter funktionieren und sind
    getestet, auch mit einem abweichenden Adapter. 5. Die Tabelle übernimmt
    ihre Farben aus dem MUI-Theme und folgt dem hellen und dunklen Modus. 6.
    `ag-grid-community` und `ag-grid-react` sind als Abhängigkeiten
    eingetragen (freigegeben am 2026-10-19). 7. Der Adapter bietet die
    Übersetzung von Filtern in das Backend-Format auch ohne Tabelle an (z.
    B. „Feld `primary_hospital_id` gleich `05687261`“, Teiltreffer über
    mehrere Felder), über die öffentliche API von `src/shared`; genutzt von
    TASK-047 (exakte PIZ) und TASK-049 (Suchfeld) (Vitest).
  - Summary: Die Patiententabelle wird als allgemeine Tabelle gebaut, die
    jede Liste in der App nutzen kann. Das Wissen über die Datenbank steckt
    in einem austauschbaren Adapter; wer nichts angibt, bekommt den
    Standard.

- `TASK-045` **Neuanlage eines Patienten klären und umsetzen**
  - Uid: 68d546a6-c8f5-41ee-8cfd-a6525df984d7.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-050`.
  - Goal: Klären und festlegen, wie im Plugin `patient` ein neuer Patient
    angelegt wird, und das danach umsetzen. Zu klären sind u. a.: wo die
    Neuanlage erscheint (z. B. neben der Patiententabelle wie in `src_old`,
    als Dialog oder als eigene Ansicht) und wie sie per URL erreichbar ist,
    welche Felder Pflicht sind, wie mit einer schon vorhandenen PIZ
    umgegangen wird und wohin nach dem Speichern navigiert wird. Zur Task
    gehört auch der Knopf „Neuer Patient“ in der Kopfzeile der Seite
    `patients`. Fest steht schon: Die Neuanlage nutzt die Stammdaten-Maske
    aus TASK-050 (eigene Felder in `patient`); Ein noch nicht gespeicherter
    Patient ist kein aktueller Patient (kein `piz`, kein globales
    `isNewPatient`); nach dem Speichern wird mit der neuen PIZ navigiert;
    „Neuer Patient“ gibt es nur auf der Seite `patients`. Eine Aktion zum
    Öffnen der Neuanlage für andere Plugins ist zurückgestellt, bis ein
    Plugin sie braucht.
  - Completion criteria: 1. Die offenen Fragen sind mit dem
    Projektverantwortlichen besprochen und in den Notizen dieser Task
    festgehalten. 2. Die Spec dieser Task (`TASK-045_spec.md`) liegt vor und
    ist freigegeben; die Spec von `STORY-006` ist, wo nötig, ergänzt. 3. Ein
    neuer Patient lässt sich anlegen; danach ist er der aktuelle Patient
    (`?piz=` der neuen PIZ). 4. Die Neuanlage ist per URL erreichbar und
    übersteht ein Neuladen (Regel 4.2). 5. Der Knopf „Neuer Patient“ steht
    in der Kopfzeile der Seite `patients` und öffnet die Neuanlage.
  - Summary: Es wird besprochen und festgelegt, wie ein neuer Patient
    angelegt wird, und das danach gebaut.

- `TASK-048` **Übersicht und Patiententabelle**
  - Uid: ac2cb999-e728-4dd8-8bb1-9fa23e3fb610.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-021`, `TASK-044`, `TASK-047`.
  - Goal: `patient` trägt den Tab `overview` mit Sidebar und den Eintrag
    `patients` bei. Die Seite zeigt die Patiententabelle über die Facade aus
    TASK-044 (PIZ, Vorname, Nachname, Geburtsdatum, Geschlecht; Laden in
    Seiten vom Server, Sortieren, Spaltenfilter). Ein Klick auf eine Zeile
    wählt den Patienten über `usePatientActions()`.
  - Completion criteria: 1. Tab und Eintrag sind über ihre URL erreichbar,
    andere Plugins können sich in die Sidebar einhängen. 2. Die Tabelle lädt
    Patienten seitenweise, Sortieren und Filter wirken. 3. Ein Klick setzt
    `?piz=` des Patienten; nach einem Neuladen ist er weiter gewählt
    (Selenium). 4. Build und alle Tests grün.
  - Summary: Die Patientenliste wird gebaut; ein Klick öffnet den Patienten.

- `TASK-050` **Stammdaten anzeigen und bearbeiten**
  - Uid: c90baaa4-a6c6-4c6c-8d3f-390e6ee24689.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-048`.
  - Goal: Auf der Seite `patients` zeigt `patient` neben der Tabelle die
    Stammdaten des gewählten Patienten und lässt sie bearbeiten und
    speichern (`persistPatient`). Die Maske besteht aus eigenen, einfachen
    Feldern in `patient` auf MUI-Basis mit eigener Pflichtfeld-Prüfung und
    wird so gebaut, dass die Neuanlage (TASK-045) sie wiederverwendet; sie
    nutzt keine Bausteine des ProcessManagers. Nach dem Speichern sind
    Tabelle und aktueller Patient aktuell (Tags der eigenen API).
  - Completion criteria: 1. Die Stammdaten des gewählten Patienten
    erscheinen neben der Tabelle. 2. Änderungen lassen sich speichern;
    Tabelle und `useCurrentPatient()` zeigen danach den neuen Stand (Vitest;
    der Selenium-Ablauf kommt mit TASK-053). 3. Die Maske importiert nichts
    aus anderen Plugins. 4. Gesamtablauf der Story geprüft: Patient per Link
    öffnen, Neuladen, Tab wechseln, `patient` abschalten (Vitest; Selenium
    mit TASK-053). 5. Build und alle Tests grün.
  - Summary: Die Stammdaten des gewählten Patienten lassen sich ansehen und
    ändern.

- `TASK-051` **Selenium-Ablauf für die Kopfzeilenfelder nachziehen (Suche und aktueller Patient)**
  - Uid: 727e23f5-356f-4b5f-8f62-d9bb743d4317.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-049`.
  - Goal: Der Ablauf aus TASK-049 läuft zusätzlich als Selenium-Systemtest:
    in der Kopfzeile der Patientenseite einen Teil von PIZ oder Namen
    eintippen, einen Treffer aus der Liste wählen; danach trägt die Adresse
    den `piz` und `CurrentPatientField` zeigt den gewählten Patienten.
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über die Test-IDs
    aus `patientTestIds`. 2. Er prüft: Suche mit Teiltreffer, Auswahl, `piz`
    in der Adresse, Anzeige im aktuellen Patienten. 3. Er läuft nach der
    Anleitung in `tests/README.md` grün.
  - Summary: Der Selenium-Test für Suche und aktuellen Patienten wird
    nachgeholt, sobald Selenium eingerichtet ist; bis dahin deckt ein
    Vitest-Test den Ablauf ab.

- `TASK-052` **Selenium-Ablauf für die Patiententabelle nachziehen (Auswahl und Neuladen)**
  - Uid: 802b1465-f9c3-4330-bda3-e72d3fac180c.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-048`.
  - Goal: Der Ablauf aus TASK-048 läuft zusätzlich als Selenium-Systemtest:
    den Tab „Übersicht“ öffnen, eine Zeile der Patiententabelle anklicken,
    die Seite neu laden; danach trägt die Adresse weiter den `piz` der Zeile
    und die Zeile ist weiter markiert.
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über Test-IDs
    (`coreTestIds.navTab`, `patientTestIds.patientTable`); Zellen der
    Tabelle werden unterhalb von `patient.patient-table` über `row-id` und
    `col-id` gewählt (Regel 7.4). 2. Er prüft: Klick auf die erste Zeile,
    `?piz=` mit der PIZ der Zeile in der Adresse, Zeile markiert
    (`ag-row-selected`), nach dem Neuladen derselbe `piz` und dieselbe
    Markierung. 3. Er läuft nach der Anleitung in `tests/README.md` grün.
  - Summary: Der Selenium-Test für Klick, Neuladen und weiter gewählten
    Patienten in der Patiententabelle wird nachgeholt, sobald Selenium
    eingerichtet ist; bis dahin sind Tabelle und Auswahl mit Vitest und von
    Hand geprüft.

- `TASK-053` **Selenium-Gesamtablauf der Stammdaten nachziehen (Patient öffnen, ändern, speichern, Plugin abschalten)**
  - Uid: bc9c50de-e6d3-4047-a6b7-5e8849e895a2.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-050`.
  - Goal: Der Gesamtablauf von STORY-006 und das Bearbeiten der Stammdaten
    laufen als Selenium-Systemtest: Patient per Link mit `piz` öffnen,
    Neuladen (Patient bleibt gewählt), Tab und Sidebar-Eintrag wechseln
    (`piz` bleibt, Ansichts-Parameter fallen weg), Stammdaten ändern und
    speichern (Tabelle und Kopfzeile zeigen den neuen Stand), `patient`
    abschalten (App läuft, abhängige Plugins sind inaktiv).
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über Test-IDs. 2.
    Er prüft die fünf Schritte des Gesamtablaufs. 3. Er läuft nach der
    Anleitung in `tests/README.md` grün.
  - Summary: Der Selenium-Test für das Bearbeiten der Stammdaten und den
    Gesamtablauf der Patienten-Story wird nachgeholt, sobald Selenium
    eingerichtet ist.

- `TASK-054` **Schutz vor Datenverlust beim Seitenwechsel (Tab, Sidebar, Adresse)**
  - Uid: 75c196ea-1a0c-409f-b64e-6f57c78d6173.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-045`, `TASK-050`.
  - Goal: Ein Wechsel der Seite verursacht keinen unbemerkten Datenverlust.
    Der Core bietet einen allgemeinen Mechanismus, über den jede Seite oder
    jedes Plugin ungespeicherte Änderungen meldet; ein Wechsel von Tab,
    Sidebar-Eintrag oder Adresse wird dann angehalten, bis der Nutzer
    „Änderungen verwerfen?“ bestätigt. Der Mechanismus ist nicht an
    Patientendaten gebunden, sondern soll später auch bearbeitete Prozesse
    und andere Inhalte abdecken. Erster Nutzer ist `patient`: Bearbeiten der
    Stammdaten und ein neu angelegter, noch nicht gespeicherter Patient.
  - Completion criteria: 1. Der Core stellt über seine öffentliche API einen
    allgemeinen, pluginunabhängigen Weg bereit, mit dem eine Seite meldet,
    dass sie ungespeicherte Änderungen hat, und der einen Wechsel von Tab,
    Sidebar-Eintrag oder Adresse bis zur Bestätigung anhält (Vitest). 2. Bei
    verneinter Rückfrage bleiben Adresse und Eingaben unverändert, bei
    bejahter geht die Navigation weiter und die Änderungen sind verworfen
    (Vitest). 3. `patient` meldet darüber ungespeicherte Änderungen beim
    Bearbeiten der Stammdaten und bei einem neu angelegten, noch nicht
    gespeicherten Patienten; die bisherige Rückfrage für Zeile und Abbrechen
    bleibt oder nutzt denselben Weg. 4. Ein Test im App-Gerüst mit echtem
    Router wechselt bei offenem, geändertem Formular den Tab. 5. Build und
    alle Tests grün; Techdocs beschreiben den Mechanismus so, dass andere
    Plugins (z. B. Prozesse) ihn nutzen können.
  - Summary: Der Core soll allgemein verhindern, dass beim Wechsel von Tab,
    Sidebar-Eintrag oder Adresse ungespeicherte Daten verloren gehen –
    zuerst für Patienten, später z. B. auch für Prozesse.

- `TASK-055` **Regeln für die Banner klären: wann und wie viel Info kommt in Banner**
  - Uid: ae3f6543-c5db-4ea5-895f-48ac34dbf3bd.
  - Type: Task.
  - Parent: `EPIC-007`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-21.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Festlegen und dokumentieren, wie die Banner im Projekt genutzt
    werden: Banner transportieren einfache, kurze Infos; Dialoge (Modals)
    tragen schwere Infos, die nicht untergehen dürfen. Zu klären ist, wie
    viel Info in die Banner kommt, etwa bei jedem Speichern, nur bei Fehlern
    oder nie, wie lange sie stehen bleiben und welche Schwere (Info, Erfolg,
    Warnung, Fehler) wofür gilt.
  - Completion criteria: 1. Die Regeln sind mit dem Owner geklärt und als
    Regelwerk festgehalten (Architekturregeln oder Technische Doku).
    2. Die bestehenden Stellen, die Banner nutzen (Verbindungsverlust,
    Speichern und Formularhinweis im Patient-Plugin), sind daran angeglichen
    oder als Ausnahme begründet.
    3. Auslöser: wird wieder angesehen, sobald ein weiteres Plugin Banner
    nutzen will; bis dahin gilt die vorläufige Nutzung (Erfolg und
    Formularfehler als kurzer Banner mit Selbstschluss, schwere Fehler als
    Dialog).
  - Summary: Es ist offen, welche Meldungen als kurzer Banner erscheinen
    (zum Beispiel jedes erfolgreiche Speichern, nur Fehler oder nie) und
    welche in einen Dialog gehören. Das Ergebnis wird als feste Regeln
    festgehalten.
