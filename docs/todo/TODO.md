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

- `STORY-014` **Unterformulare: Einträge anlegen und kopieren**
  - Uid: 8a9a60f3-0fbd-49fa-ae60-7fddfa375dbd.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `STORY-013`.
  - Goal: Unterformulare funktionieren wie in `src_old`, aber über die
    Baum-Navigation aus STORY-013: neue Einträge anlegen (Felder mit einem
    oder mehreren Einträgen), Einträge kopieren. Die Beschriftung der
    Einträge im Baum kommt fertig aus dem Gerippe (STORY-013, TASK-066).
  - Completion criteria: 1. In einem Unterformular-Feld lässt sich ein neuer
    Eintrag anlegen; bei „nur ein Eintrag“ höchstens einer.
    2. Ein neuer, noch nicht gespeicherter Eintrag steht als ungespeichert
    markierter Knoten im Baum und verschwindet beim Abbrechen.
    3. Nach dem Speichern steht der Eintrag im neu gezogenen Baum, die
    Ansicht bleibt bei ihm.
    4. Ein Eintrag lässt sich kopieren.
    5. Einträge zeigen im Baum das Label aus dem Gerippe, die neuesten oben.
  - Summary: Formulare in Formularen: neue Einträge anlegen, kopieren und
    sinnvoll beschriften.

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

- `TASK-078` **Unterformular-Einträge: Kopieren im Baum statt im Formular**
  - Uid: b40f52f3-c691-400c-b77e-22ccc8b899ff.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-23.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Wer ein ausgefülltes Unterformular oft mit nur wenigen geänderten
    Werten neu ausfüllen muss, kann es mit einem eindeutigen Symbol am
    Eintrag im Baum als Ganzes kopieren, die Werte ändern und speichern. Das
    Symbol steht an jedem Eintrag; bei Feldern mit „nur ein Eintrag“ ist es
    ausgegraut und erklärt, warum. Die Kopie bleibt wie in TASK-071 ein
    ungespeicherter Eintrag mit den Werten des Originals, ohne dessen eigene
    Unterformular-Einträge.
  - Completion criteria: 1. Jeder gespeicherte Unterformular-Eintrag trägt
    im Baum ein Kopier-Symbol mit Hovertext „Eintrag kopieren“.
    2. Bei Feldern mit „nur ein Eintrag“ ist das Symbol ausgegraut, der
    Hovertext nennt den Grund.
    3. Der Knopf „Kopieren“ im Formular entfällt.
    4. Die Kopie verhält sich wie in TASK-071 (ungespeichert, Werte des
    Originals, eigene Unterformulare leer, Wert eindeutiger Felder bleibt
    und wird markiert).
    5. Tests für Symbol, ausgegraut und Kopieren; Test-IDs nach Regel 7.
  - Summary: Kopieren eines Eintrags per Symbol im Baum, bei jedem
    Unterformular auffindbar.

- `TASK-079` **Baum: lange Namen lesbar machen**
  - Uid: c4ea65f6-c788-4972-bfe6-b4b8660cfbc8.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-23.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Abgeschnittene Namen im Baum werden lesbar. Zum Vergleich gibt es
    zwei umschaltbare Darstellungen: Tooltip mit dem vollen Namen und
    Aufklappen der Zeile über den Rand hinaus beim Überfahren. Die
    Seitenleiste mit dem Baum lässt sich verbreitern. Nach dem Vergleich
    bleibt eine Darstellung, die andere wird entfernt.
  - Completion criteria: 1. Ein abgeschnittener Name zeigt den vollen Text
    im Tooltip (Variante A).
    2. Alternativ klappt die überfahrene Zeile über den Rand auf (Variante
    B); zwischen A und B lässt sich umschalten.
    3. Die Breite der Leiste mit dem Baum lässt sich ziehen.
    4. Tests; Test-IDs nach Regel 7.
    5. Der Owner entscheidet nach dem Vergleich; die andere Variante wird
    entfernt.
  - Summary: Lange Namen im Baum per Tooltip oder Aufklappen lesbar, Leiste
    verbreiterbar.

- `TASK-081` **ProcessBuilder: Aufteilung und Reihenfolge der Besprechung klären**
  - Uid: 9c94a634-c792-4149-b9f2-30c58b452fee.
  - Type: Task.
  - Parent: `EPIC-003`.
  - Required for parent: No.
  - Status: Awaiting confirmation.
  - Created: 2026-11-02.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Umfang von `EPIC-003` wird in besprechbare Teile geschnitten.
    Dieser Task hält die Liste der Themen und die Reihenfolge fest, in der
    sie besprochen werden; aus jedem Thema entsteht nach der Besprechung ein
    Story- oder Task-Vorschlag, den der Owner freigibt. Noch keine
    technischen Details.
  - Completion criteria: 1. Die Themenliste und die Reihenfolge der
    Besprechung stehen in den Notizen dieses Tasks und sind vom Owner
    bestätigt.
    2. Für jedes besprochene Thema liegt ein freigegebener Vorschlag für
    Story oder Task vor (oder die Entscheidung, es zu streichen).
    3. `EPIC-003` hat danach mindestens ein Pflichtkind.
  - Summary: Erste Planungsrunde für den Builder: welche Themen es gibt und
    in welcher Reihenfolge wir sie besprechen.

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
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Wird in der Kopfzeile ein Patient gesucht und gewählt, wird er
    nicht nur als aktueller Patient gesetzt, sondern die Ansicht springt
    auch zu ihm.
  - Completion criteria: 1. Nach der Auswahl eines Suchtreffers wird der
    Patient aktueller Patient und seine Ansicht wird geöffnet.
    2. Ein Test deckt das Verhalten ab.
  - Summary: Die Patientensuche soll nach der Auswahl direkt zum Patienten
    navigieren.

- `TASK-084` **Kombinierte Ansicht: Prozess-Button als Wurzel, Neu-Button als Dropdown**
  - Uid: d005f726-4dea-45a0-a14f-6cc75f3397d3.
  - Type: Task.
  - Parent: `EPIC-002`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: In der kombinierten UI wirkt der Prozess-Button oben wie die
    Wurzel im Baum darunter. Der Neu-Button ganz oben ist ein Dropdown zur
    Wahl des Prozesses; Plus startet ihn.
  - Completion criteria: 1. Der obere Prozess-Button sieht aus und verhält
    sich wie die Wurzel im Baum.
    2. Der Neu-Button oben bietet ein Dropdown zur Prozesswahl; Plus startet
    den gewählten Prozess.
  - Summary: Kombinierte Ansicht: oberer Button als Baumwurzel, Neu-Button
    als Prozess-Dropdown.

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

- `STORY-017` **Builder: Vorlagen anlegen, öffnen, bearbeiten und speichern**
  - Uid: c27c540f-9300-4ab7-b755-1529793b6358.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Plugin `process-builder` mit eigenem Tab: neue Vorlage
    anlegen oder bestehende öffnen, Name, Hauptformulare, Unterformulare
    (verschachtelt) und Felder aller Typen mit ihren Einstellungen
    bearbeiten und speichern. Alle Entscheidungen stehen in der Spec dieser
    Story; die Tasks setzen je einen Abschnitt um.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt 10) ist
    erfüllt.
    2. Alle Pflicht-Tasks sind abgeschlossen.
    3. Techdocs (`architecture.md`, `interfaces.md`, `configuration.md`)
    beschreiben den Builder.
  - Summary: Der Kern des Builders: Vorlagen bauen, öffnen und speichern,
    mit Baum links und Feldliste mit Eigenschaften rechts.

- `TASK-091` **Core: Plugin-Einstellungen nach Regel 6.2**
  - Uid: a4346f07-a9ab-42ab-bb45-aa8955247bb5.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Core liest `plugins.<id>.settings`, prüft sie gegen das
    Schema aus der Definition des Plugins (mit Vorgaben) und gibt sie über
    einen Hook an die Komponenten des Plugins. Ungültige Einstellungen
    machen das Plugin `failed`, die App läuft weiter. Einzelheiten: Spec
    `NEW-builder-vorlagen`, Abschnitt 3.
  - Completion criteria: 1. Schema und Typ von `plugins.json` kennen
    `settings`; die Definition kennt ein optionales Schema der
    Einstellungen.
    2. Gültige Einstellungen und Vorgaben kommen über den Hook an; ungültige
    machen das Plugin `failed` mit klarer Meldung.
    3. Tests zuerst (Prüfung, Vorgaben, Hook); bestehende Tests laufen.
    4. Doku in `configuration.md` und `interfaces.md`.

- `TASK-092` **Builder: Plugin-Gerüst mit eigenem Tab**
  - Uid: 8be016bb-0c20-42df-a256-52b1fe604bae.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-091`.
  - Goal: Plugin `process-builder` mit Manifest (`requires: ["process-manager"]`,
    keine Features), eigenem Haupt-Tab mit Sidebar und einem
    Eintrag mit leerer Editor-Seite, Einstellung `nameSeparator` (Vorgabe
    `|$|`), Eintrag im Katalog von `src/app` und abgeschaltet in
    `configs/plugins.example.json`. Einzelheiten: Spec `NEW-builder-vorlagen`,
    Abschnitte 2 und 4. Vor Beginn die Namen von Tab und Eintrag
    mit dem Owner klären (Vorschlag `templates`/„Vorlagen“,
    `editor`/„Editor“).
  - Completion criteria: 1. Tab erscheint nur mit eingeschaltetem Builder;
    ist `process-manager` aus, ist auch der Builder aus und die App läuft.
    2. Die Einstellung `nameSeparator` ist mit Vorgabe lesbar.
    3. Tests; Test-IDs nach Regel 7; Texte de, en, fr.

- `TASK-093` **Builder: Vorlagenmodell als reine Funktionen**
  - Uid: 5f13e709-f00d-43db-898c-017d6d4d6ec8.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Typ der Vorlage und reine, getestete Funktionen ohne React:
    Erzeugen (eigenes Modul, IDs per `uuid`), alle Änderungen, Reihenfolge
    ohne `-1`, Namensbildung mit Trenner und Prüfung vor dem Speichern.
    Einzelheiten: Spec `NEW-builder-vorlagen`, Abschnitt 5.
  - Completion criteria: 1. Jede Funktion aus Abschnitt 5.2 bis 5.5 hat
    Tests, geschrieben vor dem Code.
    2. Ein Test prüft für eine verschachtelte Beispielvorlage, dass alle
    Namen eindeutig sind.
    3. Keine Abhängigkeit zu React, Store oder Backend.

- `TASK-094` **Builder: Vorlage laden, neu anlegen und speichern**
  - Uid: 3ac74f4a-321b-47a4-8fae-2ce21b509e1e.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-092`, `TASK-093`.
  - Goal: Eigene API (Vorlage zusammensetzen, `persistProcessTemplate`),
    Arbeitszustand `useTemplateDraft()`, „Neu“ und „Öffnen“
    (`TemplatePicker`), URL-Parameter `template`, Meldungen und Fehler über
    den Core, Datenverlust-Schutz des Core; danach lädt `process-manager`
    seine Vorlagenliste neu (kleine Erweiterung seiner öffentlichen API).
    Einzelheiten: Spec `NEW-builder- vorlagen`, Abschnitte 6 und 6.1.
  - Completion criteria: 1. Eine bestehende Vorlage öffnen, den Namen
    ändern, speichern; Neuladen zeigt den gespeicherten Stand.
    2. Eine neue Vorlage speichern; danach steht ihre ID in der URL und sie
    erscheint im ProcessManager unter „Neuer Prozess“.
    3. Prüffehler, Ablehnung und Verbindungsfehler laufen wie in Abschnitt
    6.1.
    4. Ungespeicherte Änderungen lösen die Rückfrage des Core aus.
    5. Tests; Test-IDs nach Regel 7.

- `TASK-095` **Builder: Baum der Vorlage und Hauptformulare**
  - Uid: d5e468a3-8c75-4a8b-9c51-8c42cbfe68ab.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-094`.
  - Goal: Baum auf `SimpleTreeView` mit Hauptformularen und
    Unterformularen (benannt wie ihr Feld), Auswahl über den URL- Parameter
    `form`, Name der Vorlage, Formular hinzufügen, umbenennen, entfernen.
    Einzelheiten: Spec `NEW-builder- vorlagen`, Abschnitt 7.
  - Completion criteria: 1. Formulare lassen sich anlegen, umbenennen,
    entfernen und speichern.
    2. Die Auswahl steht in der URL und überlebt ein Neuladen;
    Formularwechsel ohne Rückfrage.
    3. Unterformulare erscheinen verschachtelt unter ihrem Formular.
    4. Tests; Test-IDs nach Regel 7.

- `TASK-096` **Builder: Feldliste und Eigenschaftsbereich**
  - Uid: fe7275fb-5d99-4e53-b73e-8f56d0af85c6.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-095`.
  - Goal: Feldliste nach Variante C mit eigenständiger Box für die
    Einstellungen, „+ Feld“ mit Typmenü, alle Einstellungen je Feldtyp
    (Pflicht, eindeutig, Ja/Nein-Voreinstellung, Optionen, Höchstdatum, „nur
    ein Eintrag“, „Label des Eintrags“), Feld entfernen; Subformular-Feld
    legt sein Unterformular sofort an. Einzelheiten: Spec `NEW-builder-vorlagen`,
    Abschnitt 8.
  - Completion criteria: 1. Eine Vorlage mit allen acht Feldtypen und ihren
    Einstellungen lässt sich bauen und speichern; Neuladen zeigt alles
    wieder.
    2. Die Box der Einstellungen kennt ihren Ort nicht (eigene Komponente
    mit Props).
    3. Tests; Test-IDs nach Regel 7; Texte de, en, fr.

- `STORY-018` **Builder: Vorlagen per Ziehen umbauen**
  - Uid: f71aa9a0-9966-4022-b925-d210c9749ffd.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `STORY-017`.
  - Goal: Felder, Hauptformulare und Optionen per Ziehen umsortieren (auch
    per Tastatur), neue Felder aus einer Palette ziehen, Felder und
    Unterformulare durch Ziehen auf ein Formular im Baum verschieben; mit
    `@dnd-kit`. Einzelheiten in der Spec dieser Story.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt 5) ist erfüllt.
    2. Alle Pflicht-Tasks sind abgeschlossen.
  - Summary: Ziehen statt Menüs: umsortieren, Felder aus einer Palette,
    verschieben über den Baum.

- `TASK-097` **Builder: Umsortieren per Ziehen und Tastatur**
  - Uid: 504bd266-69ef-4f20-95b3-e2f67d0bb0a5.
  - Type: Task.
  - Parent: `STORY-018`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-096`.
  - Goal: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
    installieren (Regel 9, freigegeben) und Felder in der Feldliste,
    Hauptformulare im Baum und Optionen im Eigenschaftsbereich umsortierbar
    machen, mit typisierten Drag-Daten und Tastatur. Einzelheiten: Spec
    `NEW-builder-ziehen`, Abschnitte 2 und 3.
  - Completion criteria: 1. Umsortieren per Maus und Tastatur an allen drei
    Orten; Reihenfolge bleibt nach dem Speichern.
    2. Unterformulare lassen sich im Baum nicht umsortieren.
    3. Tests; Test-IDs nach Regel 7.

- `TASK-098` **Builder: Palette und Verschieben über den Baum**
  - Uid: 055b8f22-e2de-4d52-becb-cc80b6f7666c.
  - Type: Task.
  - Parent: `STORY-018`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-097`.
  - Goal: Palette der acht Feldtypen zum Ziehen (gleiche Funktion wie „+
    Feld“); Felder aus der Liste und Unterformular-Knoten auf ein aktives
    Formular im Baum ziehen, mit den Regeln für Subformular- Felder.
    Einzelheiten: Spec `NEW-builder-ziehen`, Abschnitt 4.
  - Completion criteria: 1. Feldtyp aus der Palette landet an der
    Ablagestelle.
    2. Felder und Unterformulare lassen sich in ein anderes Formular ziehen;
    nicht in sich selbst.
    3. Tests; Test-IDs nach Regel 7.

- `STORY-019` **Builder: Vorschau einer Vorlage**
  - Uid: e7ccb42d-aee2-40d0-bfb1-92162229eee3.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-096`.
  - Goal: Umschalter „Bearbeiten / Vorschau“ auf derselben Seite; das
    gewählte Formular erscheint mit `FormView` des ProcessManagers, mit
    Testeingaben und „Prüfen“, ohne zu speichern; am Subformular-Feld ein
    Knopf „Unterformular öffnen“ über eine kleine, allgemeine Erweiterung
    von `FormView`. Einzelheiten in der Spec dieser Story.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt 4) ist erfüllt.
    2. Die Erweiterung von `FormView` ist in `interfaces.md` beschrieben.
  - Summary: Eine Vorlage so ausprobieren, wie sie in der Erfassung
    aussieht, ohne zu speichern.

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
  - Goal: Schalter „Entfernte anzeigen“ blendet entfernte Formulare und
    Felder ausgegraut an ihrem Platz ein; „Wiederherstellen“ am alten Platz
    oder durch Ziehen eines entfernten Felds auf ein aktives Formular im
    Baum. Einzelheiten in der Spec dieser Story.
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
