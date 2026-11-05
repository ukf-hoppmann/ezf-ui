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
  - Goal: Das Plugin `process-builder` bringt einen eigenen Haupt-Tab mit
    Sidebar (`process-builder.<name>`) und bietet darin den bisherigen
    Vorlagen-Editor; die Formular-Engine nutzt es über die öffentliche API
    des ProcessManagers.
  - Completion criteria: Vorlagen lassen sich wie in `src_old` anlegen,
    bearbeiten (Formulare, Felder, Optionen, Drag & Drop, Unterformulare),
    in der Vorschau prüfen und speichern; das Plugin deklariert
    `process-manager` in `requires` und nutzt nur dessen öffentliche API;
    ist der ProcessManager inaktiv, ist auch der Builder inaktiv.
  - Summary: Der Vorlagen-Editor wird als eigenes Plugin mit eigenem Tab
    neu gebaut; wer ihn nutzen darf, steuert die Config.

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

- `STORY-015` **Prozessübersicht: Tabelle aller Patienten zu einer Vorlage**
  - Uid: e4e36e5d-34ab-40d5-9aa0-c1937d0c09c2.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Im Plugin `process-manager` gibt es einen zweiten Sidebar-Eintrag
    in `patient.overview` mit der Prozessübersicht wie in `src_old`: eine
    Tabelle aller Patienten zu einer gewählten Prozessvorlage, mit einer
    Spalte je Feld, auf Basis der geteilten Tabelle aus `src/shared`.
    Braucht aus STORY-013 nur Vorlagenauswahl, Prozessmodell und Feldtypen
    und kann deshalb nach deren Fertigstellung eingeschoben werden.
  - Completion criteria: 1. Die Sidebar von `patient.overview` hat einen
    Eintrag „Prozessübersicht“.
    2. Nach Wahl einer Vorlage zeigt die Tabelle alle Patienten mit diesem
    Prozess, Patientenspalten und je Feld eine Spalte; Filtern und Blättern
    laufen über das Backend.
    3. Formulare lassen sich ein- und ausblenden.
    4. Ein Klick auf eine Zeile wählt den Patienten über die öffentliche API
    von `patient`.
    5. Die geteilte Tabelle kann feste Zusatzparameter (z. B.
    `pid=<process_id>`) mitschicken.
  - Summary: Gesamtsicht über alle Patienten eines Vorgangstyps als Tabelle.

- `TASK-077` **Prozessübersicht: Prozess des gewählten Patienten als Baum**
  - Uid: 8e020604-9eb2-4868-860e-5923ddd83bae.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-23.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-073`.
  - Goal: In der Prozessübersicht zeigt ein Detailbereich neben der Tabelle
    den Prozess des gewählten Patienten (zur gewählten Vorlage) als Baum mit
    seinen Formularen, Unterformular-Feldern und Einträgen. Ein Klick auf
    einen Knoten öffnet die Seite „Prozesse“ an diesem Prozess und Knoten,
    solange das Feature `processes` aktiv ist. So sind Unterformulare in der
    Übersicht erreichbar, ohne die Tabelle umzubauen.
  - Completion criteria: 1. Nach Wahl eines Patienten in der Tabelle
    erscheint neben ihr ein Detailbereich mit dem Baum des neuesten
    Prozesses dieses Patienten zur gewählten Vorlage (vorhandener
    `ProcessTreeView`, nur lesend).
    2. Hat der Patient mehrere Prozesse zur Vorlage, lässt sich einer
    wählen; ohne Prozess zeigt der Bereich einen Hinweis.
    3. Ein Klick auf einen Knoten öffnet „Prozesse“ des Patienten an diesem
    Prozess und Knoten (`process`, `form` in der Adresse); ist das Feature
    `processes` aus (`useFeature`), ist der Baum nur zum Ansehen.
    4. Der Doppelklick auf eine Zeile (TASK-073) öffnet den Prozess der
    gewählten Vorlage statt des neuesten Prozesses.
    5. Tests für Detailbereich, Prozesswahl und Sprung; Test-IDs nach Regel
    7.
  - Summary: Von der Übersicht in die Unterformular-Einträge eines Patienten
    springen.

- `TASK-083` **Detailansicht: Fläche hälftig auf Baum und Formular aufteilen**
  - Uid: 59e768ad-f3d6-4a67-b507-91d3cc66976d.
  - Type: Task.
  - Parent: `EPIC-002`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: In der Detailansicht teilen sich Baum und Formular die Fläche
    hälftig (50/50). Zu prüfen ist, ob zusätzlich zwischen Baum und Formular
    umgeschaltet werden kann.
  - Completion criteria: 1. Baum und Formular nehmen je die Hälfte der
    Fläche der Detailansicht ein.
    2. Entscheidung zum Umschalter zwischen Baum und Formular ist getroffen
    und umgesetzt oder verworfen.
  - Summary: Die Detailansicht teilt die Fläche hälftig zwischen Baum und
    Formular auf.

- `TASK-085` **Prozessübersicht: Bild an den Bildschirm anpassen**
  - Uid: 8c97482b-d44f-404f-a688-905afcaa052b.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Bild in der Übersicht ist zu groß und wird an die
    Bildschirmgröße angepasst.
  - Completion criteria: 1. Das Bild passt in die Übersicht, ohne Scrollen
    oder Abschneiden, auf üblichen Bildschirmgrößen.
  - Summary: Das Bild der Übersicht wird an den Bildschirm angepasst.

- `TASK-082` **Patientensuche: Auswahl springt zum Patienten**
  - Uid: 92feca73-5972-459d-a41e-b5b79252d505.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: Core.
  - Priority: Urgent.
  - Dependencies: None.
  - Goal: Wird in der Kopfzeile ein Patient gesucht und gewählt, wird er
    nicht nur als aktueller Patient gesetzt, sondern die Ansicht springt
    auch zu ihm.
  - Completion criteria: 1. Nach der Auswahl eines Suchtreffers wird der
    Patient aktueller Patient und seine Ansicht wird geöffnet.
    2. Ein Test deckt das Verhalten ab.
  - Summary: Die Patientensuche soll nach der Auswahl direkt zum Patienten
    navigieren.

- `TASK-086` **Architektur- und Schnittstellen-Doku besser gliedern und Lücken schließen**
  - Uid: baa87a8b-07a2-4141-9176-cdeb1a43395c.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die verbindlichen Architekturregeln nennen alle Dienste und
    Bausteine, die Core, Shared und Plugins für andere anbieten, damit sie
    bei jeder künftigen Planung automatisch berücksichtigt werden. Dauerhafte
    Entscheidungen stehen nicht mehr nur in der temporären Scope
    `migration`. Die technische Doku ist so gegliedert, dass Core und
    einzelne Plugins ihre Schnittstellen getrennt dokumentieren, statt alles
    in einer großen Datei.
  - Completion criteria: 1. Die Lücken aus den Notizen sind entweder als
    Regel oder Scope vom Owner freigegeben eingetragen oder bewusst
    verworfen.
    2. Jede dauerhafte Entscheidung aus „Legacy findings“ der Scope
    `migration` steht in einer bleibenden Regel, einer Scope oder der
    Techdoku, oder ist als nur für den Umbau gültig markiert.
    3. Die Gliederung der Techdoku (Core gegenüber Plugins) ist entschieden
    und umgesetzt; ein Konflikt mit den festen Dokumenten des Harness ist
    mit dem Owner geklärt.
  - Summary: Die Architekturregeln sollen alle wichtigen Dienste nennen
    (wie schon beim Schutz vor ungespeicherten Änderungen nachgeholt), und
    die Schnittstellen-Doku soll pro Plugin aufgeteilt werden, damit sie
    nicht zu einer riesigen Datei wird.

- `STORY-020` **Builder: Entfernte Elemente anzeigen und wiederherstellen**
  - Uid: 31099d5f-4afb-4920-acce-2a4aca4c7951.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-096`, `TASK-098`.
  - Goal: Bereich „Entfernt“ in der rechten Spalte listet entfernte
    Formulare und Felder der Vorlage; „Wiederherstellen“ am alten Platz oder
    durch Ziehen eines entfernten Felds aus dem Bereich auf ein aktives
    Formular im Baum. Einzelheiten in der Spec dieser Story.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt 3) ist erfüllt.
  - Summary: Entfernte Formulare und Felder wiederfinden und zurückholen,
    auch in ein anderes Formular.

- `STORY-016` **Builder: Eingabemuster für Felder ohne sichtbare Regex**
  - Uid: 8710604d-2d62-4936-bb4a-335f9eb803af.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-096`.
  - Goal: Im Builder lässt sich für ein Feld ein Eingabemuster festlegen,
    ohne dass der Nutzer eine Regex sieht oder schreibt. Je Feld wird
    gewählt, ob das Muster die Eingabe sperrt (`field_regex_restriction`)
    oder beim Speichern prüft (`field_regex_validation`). Die Umsetzung ist
    lose an den Feld-Editor gekoppelt, damit einzelne Teile ausprobiert und
    wieder verworfen werden können (Entscheidung in `TASK-081`, Thema 4).
  - Completion criteria: 1. Für ein Feld lässt sich ein Muster wählen und
    festlegen, ob es sperrt oder prüft; gespeichert wird die Regex im
    passenden Attribut des Feldes.
    2. Ein Testfeld zeigt für Beispielwerte, ob sie zum Muster passen.
    3. Die Pflicht-Tasks sind abgeschlossen; optionale Tasks sind
    abgeschlossen oder verworfen.
    4. Die Teile hängen über eine schmale Schnittstelle am Feld-Editor und
    lassen sich einzeln entfernen.
  - Summary: Eingabemuster wie „nur Ziffern“ per Auswahl statt Regex; vier
    Bausteine, die einzeln ausprobiert werden.

- `TASK-087` **Regex: benannte Muster auswählen**
  - Uid: 0438a8b0-ef7a-46b2-b406-100ad198d5d2.
  - Type: Task.
  - Parent: `STORY-016`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Eine Liste benannter Muster (z. B. „nur Ziffern“, „Buchstaben und
    Ziffern“) steht in den Einstellungen des Builders und wird vom Betreiber
    gepflegt. Im Eigenschaftsbereich eines Feldes wählt man ein Muster per
    Namen und legt fest, ob es sperrt oder prüft.
  - Completion criteria: 1. Die Muster kommen aus den Einstellungen des
    Plugins und werden gegen dessen Schema geprüft.
    2. Auswahl von Muster und Art (Sperre oder Prüfung) im
    Eigenschaftsbereich; die Regex wird im passenden Attribut gespeichert.
    3. Ein vorhandenes Muster eines Feldes wird beim Öffnen erkannt und
    angezeigt; ein unbekanntes als solches gekennzeichnet.
    4. Tests; Test-IDs nach Regel 7.

- `TASK-088` **Regex: Testfeld für Beispielwerte**
  - Uid: 1df89172-1a0a-49c7-bf2f-b893a4f575e1.
  - Type: Task.
  - Parent: `STORY-016`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-087`.
  - Goal: Zum gewählten Muster eines Feldes gibt es ein Eingabefeld, in dem
    man Beispielwerte ausprobiert; es zeigt sofort, ob der Wert passt.
  - Completion criteria: 1. Das Testfeld zeigt „passt“ oder „passt nicht“
    für den eingegebenen Wert, bei Sperre so, wie die Erfassung die Eingabe
    behandeln würde.
    2. Tests; Test-IDs nach Regel 7.

- `TASK-089` **Regex: Muster aus Bausteinen erzeugen**
  - Uid: fe430149-af1b-488d-9e6d-86695aa39030.
  - Type: Task.
  - Parent: `STORY-016`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-087`.
  - Goal: Statt eines benannten Musters lassen sich erlaubte Zeichen
    (Ziffern, Buchstaben, Sonderzeichen), Länge von/bis und ein fester
    Anfang wählen; der Builder erzeugt daraus die Regex.
  - Completion criteria: 1. Aus den Bausteinen entsteht eine gültige Regex,
    die im passenden Attribut gespeichert wird.
    2. Tests für die Erzeugung (Test zuerst); Test-IDs nach Regel 7.

- `TASK-090` **Regex: Expertenfeld mit Syntaxprüfung**
  - Uid: a3414fa5-8b61-4c3d-83a3-2063910275c2.
  - Type: Task.
  - Parent: `STORY-016`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-088`.
  - Goal: Für Fälle, die Muster und Baukasten nicht abdecken, lässt sich
    eine Regex direkt eintragen; ungültige Syntax wird sofort gemeldet,
    das Testfeld steht zur Verfügung.
  - Completion criteria: 1. Ungültige Regex wird markiert und nicht
    gespeichert.
    2. Tests; Test-IDs nach Regel 7.

- `STORY-021` **Navigation: Aufbau der Routen und Einhängepunkte neu denken**
  - Uid: 63fb5776-2984-44b3-8b65-e1f905a29dce.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-04.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Owner möchte den Aufbau der Routen mit Claude neu durchdenken:
    Haupt-Tabs, Sidebars, Slots als Einhängepunkte, Pfade und wie Plugins
    sich einhängen. Anlass ist der Builder (`STORY-017`), der vorerst nach
    Vorschlag einen eigenen Tab `templates` mit Eintrag `editor` bekommt.
    Die Besprechung findet in dieser Story statt; Ergebnis sind Entscheidungen
    und daraus abgeleitete Stories oder Tasks.
  - Completion criteria: 1. Die Besprechung ist in den Notizen dieser Story
    dokumentiert, mit den Entscheidungen des Owners.
    2. Geänderte Regeln stehen nach Freigabe in
    `docs/development/architecture.md` (Regel 4) oder den technischen
    Dokumenten.
    3. Nötige Umbauten (Core, bestehende Plugins, Builder) sind als Stories
    oder Tasks angelegt und vom Owner freigegeben.
  - Summary: Gemeinsam überlegen, wie Tabs, Sidebars und Einhängepunkte
    künftig aufgebaut sein sollen; der Builder nutzt bis dahin den Vorschlag.
- `TASK-109` **Ungespeicherte Eingaben bei Abmeldung während der Arbeit nicht still verlieren**
  - Uid: 3e2ba1eb-b7a1-44a5-ace4-ee9815e50c6e.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-05.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Endet die Anmeldung während der Arbeit (eine Anfrage bekommt 401
    oder 407, oder die lokale Abmeldung nach `logoutAfterSeconds` beim
    Verbindungsverlust), gehen ungespeicherte Eingaben heute ohne Rückfrage
    und ohne Hinweis verloren: Der `AuthGuard` ersetzt den App-Rahmen samt
    Seite durch die Login-Seite, die Anmeldung lädt die Seite neu. Der
    Schutz vor Datenverlust (`useUnsavedChanges`) greift dabei nicht, weil
    kein Wechsel der Adresse stattfindet. Ziel: Es ist geklärt und
    umgesetzt, was in diesem Fall mit gemeldeten ungespeicherten Änderungen
    geschieht (z. B. Nutzer wird gewarnt, Eingaben bleiben bis zur
    erneuten Anmeldung erhalten oder werden bewusst verworfen).
  - Completion criteria: 1. Die Varianten sind mit dem Owner geklärt und in
    den Notizen festgehalten (u. a.: Hinweis vor dem Ersetzen, Eingaben
    erhalten über die Anmeldung hinweg, Anmeldung in neuem Fenster ohne
    Neuladen, bewusst verwerfen mit Hinweis).
    2. Die gewählte Variante ist im Core umgesetzt; Plugins brauchen dafür
    nichts außer ihrer bestehenden Meldung über `useUnsavedChanges`.
    3. Tests für 401/407 mit und ohne gemeldete Änderungen und für die
    lokale Abmeldung nach Verbindungsverlust.
    4. `docs/techdocs/interfaces.md` (Abschnitte „Ungespeicherte
    Änderungen“, „Anmeldung“, „Verbindungsverlust“) beschreibt das
    Verhalten.
  - Summary: Wenn man mitten im Bearbeiten abgemeldet wird, sind die
    Eingaben heute ohne Warnung weg. Das soll geklärt und behoben werden.
- `TASK-110` **Fehlgeschlagene Anfragen einheitlich behandeln und loggen**
  - Uid: 841cab4c-56d4-425f-b778-cb4dbadc6200.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-05.
  - Area: Core.
  - Priority: Important.
  - Dependencies: None.
  - Goal: Was das Backend als fachlichen Fehler meldet (Antwort mit
    `userMessage`/`detailedMessage`), zeigt die UI nur an, ohne Log; das
    Backend hat selbst geloggt. Fehler, die unterwegs entstehen (keine
    Antwort, 401/407, 5xx, 404, unbrauchbare Antwort), behandelt die UI und
    loggt sie, wenn möglich. Der Core bietet dafür eine Hilfe, die nach
    `kind` unterscheidet (`unauthorized`: nichts zusätzlich, die Login-Seite
    übernimmt; sonst `reportError` mit Log-Eintrag und Fehler-ID, Dialog
    weil Eingaben nicht gespeichert sind). `process-builder`
    (`useTemplateSave`) macht es schon so; `patient` und `process-manager`
    zeigen im `catch` heute nur `modals.alert` ohne Log.
  - Completion criteria: 1. Der Core bietet eine öffentliche Hilfe für
    fehlgeschlagene Anfragen (Name und Form im Plan), die `unauthorized`
    ohne zusätzliche Meldung durchlässt und alles andere über `reportError`
    meldet.
    2. `usePatientSave`, `useFormSave`, `useCopyEntry` und
    `useTemplateSave` nutzen sie; fachliche Ablehnungen des Backends bleiben
    Dialoge ohne Log.
    3. Tests für Ablehnung, `unauthorized`, `unreachable` und sonstige
    Fehler.
    4. Die Regel steht in der Architektur (Core-Dienste) mit Verweis auf
    die Schnittstellen-Doku; `interfaces` (reportError) beschreibt die
    Hilfe.
  - Summary: Fehler beim Speichern sollen überall gleich behandelt werden:
    Fehler vom Backend nur anzeigen, technische Fehler unterwegs zusätzlich
    loggen, damit der Support sie findet.
- `TASK-111` **Wiederverwendbare Anzeige für Laden und Fehler einer Seite**
  - Uid: 4b5887ed-864f-4115-9ffc-84d5fc24a4fe.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-05.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Lade- und Fehlerzustände innerhalb einer Seite (Spinner mit Text,
    Fehlertext mit „Erneut versuchen“) baut heute jedes Plugin selbst
    (`Notice`/`Failed` im ProcessManager, `RequirePatient`, eigene Texte in
    `example` und `process-builder`). Eine domänenfreie Komponente in
    `src/shared` übernimmt das; die Test-IDs übergibt der Besitzer
    (Architekturregel 7).
  - Completion criteria: 1. Eine Komponente in `src/shared` (öffentlich über
    `src/shared/index.ts`) zeigt Laden und Fehler mit optionalem
    „Erneut versuchen“; eigene Texte in de, en, fr; Farben aus dem Theme.
    2. `patient`, `process-manager`, `process-builder` und `example` nutzen
    sie statt eigener Lösungen.
    3. Tests der Komponente; bestehende Tests der Plugins grün.
    4. Die Architektur legt fest, dass Lade- und Fehlerzustände einer Seite
    diese Komponente nutzen (dritte Form neben Dialog und Banner); die
    Komponente ist im Katalog der geteilten Bausteine beschrieben.
  - Summary: Eine gemeinsame Anzeige für „wird geladen“ und „konnte nicht
    geladen werden“, damit alle Seiten gleich aussehen und nichts doppelt
    gebaut wird.
- `TASK-112` **Builder: Modell für entfernte Elemente, echtes Löschen und Umwandlung**
  - Uid: a6db5b2f-4686-4793-830f-2320c8da6e7b.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Reine Funktionen und Entwurfs-Aktionen für `STORY-020`: Abfrage der
    entfernten Elemente, echtes Löschen nie gespeicherter Elemente, `moveField`
    mit Stelle, Umwandlung Hauptformular ↔ Formular-Feld mit gleichbleibenden
    Ids. Ohne Oberfläche.
  - Completion criteria: 1. `removedElements` liefert Hauptformulare und Felder
    nach Spec `STORY-020` Abschnitt 2. 2. Entfernen löscht nie gespeicherte
    Elemente, gespeicherte werden inaktiv. 3. `formToField` und `fieldToForm`
    hängen um, Ids bleiben, nur `single_child_formvalue`-Felder werden zum
    Hauptformular. 4. Tests dazu grün.
  - Summary: Die Rechenlogik hinter „Entfernt“: was entfernt ist, echtes
    Löschen von Neuem und das Umwandeln zwischen Formular und Formular-Feld.
- `TASK-113` **Builder: Bereich „Entfernt“ mit Liste und Wiederherstellen**
  - Uid: 66df144c-5665-476d-8a37-53ed18144dfe.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-112`.
  - Goal: Paper „Entfernt“ in der rechten Spalte unter „Eigenschaften“ mit der
    Liste der entfernten Hauptformulare und Felder und dem Knopf
    „Wiederherstellen“ (Spec `STORY-020` Abschnitte 2 und 4).
  - Completion criteria: 1. Der Bereich ist aufklappbar, zeigt die Anzahl und
    gruppiert nach Formularen und Feldern. 2. „Wiederherstellen“ stellt am alten
    Platz her, bei Feldern entfernter Formulare ausgegraut mit Hinweis.
    3. Tests; Test-IDs nach Regel 7; Texte in de, en, fr.
  - Summary: Entfernte Formulare und Felder werden rechts aufgelistet und
    lassen sich mit einem Knopf zurückholen.
- `TASK-114` **Builder: Ziehen aus „Entfernt“ mit Umwandlung**
  - Uid: e05f7f69-c5d0-4f69-8225-c1070e82e762.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-113`.
  - Goal: Entfernte Einträge lassen sich in den Baum und in die Feldliste
    ziehen; dabei werden Formulare zu Formular-Feldern und Formular-Felder zu
    Hauptformularen (Spec `STORY-020` Abschnitte 2 und 4).
  - Completion criteria: 1. Entfernte Felder lassen sich auf Formulare im Baum
    und in die Feldliste ziehen. 2. Ein entferntes Hauptformular wird in der
    Feldliste zum Formular-Feld, ein geeignetes Formular-Feld auf der Linie
    der Hauptformulare zum Hauptformular, mit gleichbleibenden Ids. 3. Tests
    (`canDrop`, `applyDrop`, Integration).
  - Summary: Entfernte Elemente werden per Ziehen zurückgeholt, auch in ein
    anderes Formular oder in der anderen Form.
- `TASK-115` **Builder: „Wiederherstellen in …“ per Menü**
  - Uid: 0318cb12-3732-407d-9836-2d5bd2e98bfc.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: No.
  - Status: Awaiting confirmation.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-114`.
  - Goal: Tastaturweg zum Ziehen: Menü je Eintrag in „Entfernt“, das die
    Ziele nennt (Spec `STORY-020` Abschnitt 2), nur wenn der Aufwand klein
    bleibt und Optik und Mausbedienung nicht leiden.
  - Completion criteria: 1. Das Menü bietet die Ziele, die `canDrop` zulässt,
    und ruft dieselben Aktionen wie das Ziehen. 2. Tests; Test-IDs nach Regel 7.
  - Summary: Wer nicht ziehen kann oder will, holt entfernte Elemente über ein
    Menü in ein Formular zurück.

- `TASK-116` **Builder: Feinschliff – Start mit neuem Prozess, Akkordeons rechts, Hover-Texte, Papierkorb an Feldern**
  - Uid: 32b2e3c7-4360-452d-8a24-9beff9f095e0.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `STORY-020`.
  - Goal: Fünf kleine Änderungen des Owners (2026-11-05) am Builder: ohne
    Vorlage in der Adresse startet eine neue Vorlage; „Eigenschaften“ und
    „Entfernt“ sind beide Akkordeons, Eigenschaften klappt bei Feldauswahl
    auf; beide offen teilen sich die Höhe hälftig; die Schalter der
    Eigenschaften bekommen erklärende Hover-Texte; Feldzeilen bekommen ein
    Papierkorb-Symbol. Einzelheiten in der Spec.
  - Completion criteria: 1. Die Abnahme der Spec ist erfüllt
    2. Tests und Techdocs angepasst, Texte in de, en, fr
  - Summary: Umgesetzt, Tests grün (2476), wartet auf Bestätigung.

- `STORY-022` **Builder: Bearbeitungsseite im neuen Layout**
  - Uid: b52a23e4-8fb7-44e9-a5af-5f2fb9d749a1.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Bearbeitungsseite des Builders hat das Layout aus der Spec von
    `TASK-099`: Kopfzeile mit Vorlagenname, Neu, Öffnen, Vorschau-Umschalter
    und Speichern; links „Aufbau“ und „Hinzufügen“, in der Mitte das
    Formular mit Titel und Feldliste, rechts „Eigenschaften“; jede
    Komponente in einem eigenen Paper.
  - Completion criteria: 1. Die Abnahme der Spec von `TASK-099` (Abschnitt 9) ist erfüllt
    2. Alle Tasks dieser Story sind abgeschlossen
  - Summary: Die Bearbeitungsseite des Builders bekommt das neue Layout;
    zuletzt wieder geöffnet für einen kleinen Feinschliff.

- `TASK-117` **Builder: Formular und Formular-Feld per Ziehen umwandeln, ohne Umweg über „Entfernt“**
  - Uid: 1675c09d-f7f8-4e54-9962-ccfd95a92c85.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Aktive Hauptformulare werden per Ziehen in eine Feldliste zum
    Formular-Feld; aktive Formular-Felder mit „Nur ein Eintrag“ werden per
    Ziehen (Unterformular im Baum oder Feldzeile) auf eine Linie der
    Hauptformulare zum Hauptformular. Einzelheiten in der Spec.
  - Completion criteria: 1. Die Abnahme der Spec ist erfüllt
    2. Tests und Techdocs angepasst, Texte in de, en, fr
  - Summary: Formulare und Formular-Felder lassen sich direkt durch Ziehen
    ineinander umwandeln, ohne sie erst zu entfernen.
