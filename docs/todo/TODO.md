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

- `TASK-099` **Builder: Layout der Bearbeitungsseite klären**
  - Uid: 7d6c61d1-e043-410b-a054-c552cdfe6608.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Aufteilung der Bearbeitungsseite im Builder ist mit dem Owner
    besprochen und entschieden: wo neue Elemente entstehen (Palette), wo
    Vorlage und Formulare stehen, wo Feld-Einstellungen und entfernte
    Elemente erscheinen, und wo Neu/Öffnen/Speichern sitzen. Ergebnis ist
    eine Spec mit Mockup, aus der Umsetzungs-Tasks entstehen.
  - Completion criteria: 1. Gesamtaufteilung der Seite entschieden und mit
    Mockup festgehalten
    2. Ort und Form von Neu/Öffnen/Speichern entschieden
    3. Ort der Palette (Formular und Feldtypen) entschieden
    4. Verhältnis zu STORY-019 (Vorschau) und STORY-020 (entfernte Elemente)
    geklärt
    5. Spec geschrieben und Umsetzungs-Tasks vorgeschlagen
  - Summary: Die Bearbeitungsseite des Builders wirkt unaufgeräumt; wir
    besprechen ein neues Layout (angelehnt an den alten Stand mit Werkzeugen
    links, Arbeitsfläche in der Mitte, Papierkorb rechts) und halten es
    fest.

- `STORY-022` **Builder: Bearbeitungsseite im neuen Layout**
  - Uid: b52a23e4-8fb7-44e9-a5af-5f2fb9d749a1.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Open.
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
  - Summary: Die Bearbeitungsseite des Builders bekommt das besprochene,
    aufgeräumte Layout: Werkzeuge links, Formular in der Mitte,
    Eigenschaften rechts.

- `TASK-105` **Builder: Drei Spalten mit Papers, Eigenschaften rechts**
  - Uid: 11c8568f-4c30-4d4a-b497-fd471cfe59d4.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-104`, `TASK-107`.
  - Goal: Die Seite wird dreispaltig nach Spec `TASK-099`, Abschnitte 2, 5
    und 6: links „Aufbau“ (Baum), Mitte Formular mit Feldliste, rechts
    „Eigenschaften“ des gewählten Felds mit Hinweis ohne Wahl; die Wahl des
    Felds gilt für die ganze Seite statt lokal in `FieldsEditor`; jede
    Komponente in einem eigenen Paper, in Hell und Dunkel geprüft. Die
    Palette bleibt bis zum Folgetask an ihrem Platz.
  - Completion criteria: 1. Drei Spalten mit Papers wie in Spec `TASK-099`,
    Abschnitt 2
    2. Einstellungen des gewählten Felds stehen rechts; Auswahl in der Liste
    und Eigenschaften arbeiten zusammen
    3. Sichtprüfung in Hell und Dunkel
    4. Tests angepasst und grün
  - Summary: Die Seite ist dreispaltig mit Papers; die Einstellungen eines
    Felds stehen rechts.

- `TASK-104` **Builder: Kopfzeile und Formulartitel**
  - Uid: 523beaee-792d-4386-99be-d1aa2aedb5e0.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-101`, `TASK-102`.
  - Goal: Kopfzeile über allen Spalten nach Spec `TASK-099`, Abschnitt 3:
    Vorlagenname als direkt bearbeitbarer Titel, Knöpfe „Neu“ und „Öffnen
    ▾“, Umschalter „Bearbeiten | Vorschau“ (aus der bisherigen Knopfleiste
    umgezogen), Hinweis „ungespeichert“ und „Speichern“. In der Mitte der
    Formularname als direkt bearbeitbarer Titel mit Menü ⋯ „Formular
    entfernen“ (Abschnitt 5). Die Felder „Name der Vorlage“ und „Label des
    Formulars“ und der rote Knopf entfallen.
  - Completion criteria: 1. Kopfzeile wie in Spec `TASK-099`, Abschnitt 3;
    Verhalten von Neu, Öffnen, Vorschau und Speichern unverändert
    2. Vorlagen- und Formularname im Titel bearbeitbar, Prüffehler am Titel
    3. „Formular entfernen“ im Menü ⋯
    4. Tests angepasst und grün; Test-IDs nach Regel 7
  - Summary: Vorlagenname, Neu, Öffnen, Vorschau und Speichern kommen in
    eine schlanke Kopfzeile; der Formularname wird zum Titel.

- `TASK-107` **Gemeinsames Aussehen der Bäume in `src/shared`**
  - Uid: acf0d681-5ae7-4e79-a5aa-aa166fa0eb4f.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Baum der Detailansicht (`ProcessTreeView`, ProcessManager) und
    der Baum des Builders (`FormTree`) nutzen dasselbe Aussehen aus
    `src/shared`: Stil des Baums, eine schlichte Zeile (Symbol, Text,
    optional etwas rechts) und den Text, der lange Namen beim Darüberfahren
    ganz zeigt. Jeder Baum behält seine Daten und seine Logik.
  - Completion criteria: 1. Stil, Zeile und Zeilentext liegen in
    `src/shared` und sind über dessen `index.ts` erreichbar
    2. `ProcessTreeView` und `FormTree` nutzen sie; keine Kopie des Stils
    mehr
    3. Detailansicht sieht und verhält sich unverändert; der Builder-Baum
    zeigt lange Namen wie die Detailansicht
    4. Tests grün, Test-IDs nach Regel 7
  - Summary: Beide Bäume (Detailansicht und Builder) bekommen dasselbe
    Aussehen aus einem gemeinsamen Baustein, ohne ihre eigene Logik zu
    teilen.

- `TASK-108` **Builder: Kopfzeile schlanker, Prozessname und Neu/Öffnen in den Baum**
  - Uid: e2d33f58-e58f-4e5f-a452-fae9e35c1842.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Auf Wunsch des Owners (2026-11-04) die Kopfzeile des Builders
    ausdünnen: Der Prozessname wird die erste Zeile des Baums links, als
    bearbeitbares Textfeld; „Neu“ und „Öffnen“ stehen dort als Symbole mit
    Hover-Text; „Bearbeiten / Vorschau“, „ungespeichert“ und „Speichern“
    bekommen einen besseren Platz, sodass die Kopfzeile entfallen oder auf
    diese drei Elemente schrumpfen kann. Das Paper „Aufbau“ bekommt einen
    besseren Namen oder keinen Titel. Offene Entscheidungen stehen in den
    Notizen.
  - Completion criteria: 1. Der Prozessname steht als bearbeitbares Textfeld
    als erste Zeile im Baum (Prüffehler und Trenner-Hinweis wie bisher am
    Titel)
    2. „Neu“ und „Öffnen“ stehen im Baum als Symbole mit Hover-Text,
    Verhalten unverändert (Rückfrage bei ungespeicherten Änderungen,
    Vorlagenauswahl des ProcessManagers)
    3. „Bearbeiten / Vorschau“, „ungespeichert“ und „Speichern“ sind an
    einem festen, gut erreichbaren Platz; die Kopfzeile entfällt oder
    enthält nur diese Elemente (Entscheidung des Owners)
    4. Das Paper „Aufbau“ hat den vom Owner gewählten Namen (oder keinen
    Titel)
    5. Tests und Techdocs angepasst, Texte in de, en, fr
  - Summary: Die Kopfzeile des Builders wird schlanker oder entfällt: Der
    Prozessname steht als erste Zeile im Baum, Neu und Öffnen wandern
    dorthin, Bearbeiten/Vorschau und Speichern bekommen einen besseren
    Platz.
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
