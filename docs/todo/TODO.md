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

- `STORY-013` **Prozesse erfassen: Prozessliste, Formulare im Baum, Speichern**
  - Uid: dc812552-7f29-483e-9605-36b1b7a23b66.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Im Plugin `process-manager` (requires `patient`) sieht man die
    Prozesse des aktuellen Patienten, legt neue aus einer Vorlage an und
    füllt deren Formulare aus. Navigiert wird über das Gerippe des Prozesses
    als Baum (kein Stepper); die Daten eines Knotens werden erst beim
    Anklicken geladen. Die Formular-Engine (`FormView`) ist eine einfache
    Komponente mit Feldtyp-Register, die Daten und Schreibziel per Props
    bekommt und über die öffentliche API des Plugins auch anderen Plugins
    (Builder) zur Verfügung steht.
  - Completion criteria: 1. Die Sidebar des Tabs „Details“
    (`patient.details`) hat einen Eintrag „Prozesse“; ohne Patient zeigt er
    die Meldung von `RequirePatient`.
    2. Die Prozesse des Patienten erscheinen, die neuesten oben; ein neuer
    Prozess lässt sich aus einer Vorlage anlegen.
    3. Gewählter Prozess und gewählter Knoten stehen in der URL und
    überleben ein Neuladen.
    4. Der Baum zeigt alle Formulare und Unterformular-Einträge mit Labels;
    ein Klick springt zum Knoten und lädt seine Daten.
    5. Alle Feldtypen aus `src_old` (Text, Ganzzahl, Kommazahl, Datum,
    Datum+Zeit, Auswahl, Ja/Nein) lassen sich ausfüllen, mit Regex-Sperre,
    Höchstdatum und Ja/Nein-Voreinstellung.
    6. Speichern prüft Pflichtfelder, Regex und eindeutige Werte; bei
    Fehlern sind die Felder rot markiert und ein kurzer Warn-Banner
    erscheint; beim Verlassen ungespeicherter Änderungen kommt eine Warnung.
    7. Nach dem Speichern eines neuen Formulars wird der Baum neu gezogen,
    die Ansicht bleibt beim gespeicherten Knoten.
    8. `FormView` bekommt `form` und `setForm` per Props, hat eine
    Standard-Umrechnung von Eingaben (`replaceFieldValue`) und nimmt
    optional eine eigene; sie kennt weder Store noch Backend.
    9. Mit abgeschaltetem Plugin läuft die App weiter.
  - Summary: Das Herzstück: Vorgänge eines Patienten auswählen, ihre
    Formulare über einen Baum ansteuern, ausfüllen und speichern.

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

- `TASK-076` **Auswahlfelder: natives Select und MUI-Menü in der App vergleichen und entscheiden**
  - Uid: dd73ab30-c006-40fe-bdba-bf28bf18984f.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-065`.
  - Goal: Die Auswahl- und Ja/Nein-Felder des `FormView` sind in TASK-065
    vorerst als native Selects gebaut (wie das Geschlecht in `PatientForm`):
    Das geschlossene Feld passt optisch zu den übrigen Feldern, die
    aufgeklappte Liste kommt vom Browser und Betriebssystem. Der Owner sieht
    sie neben einem MUI-Menü in der laufenden App (hell und dunkel) und
    entscheidet, welche Variante bleibt. Fällt die Wahl auf das MUI-Menü,
    wird `ChoiceField`, die eine gemeinsame Komponente beider Feldtypen,
    umgebaut.
  - Completion criteria: 1. Der Owner hat beide Varianten in der laufenden
    App gesehen, in Hell und Dunkel, und die Entscheidung ist in den Notizen
    vermerkt.
    2. Bei Entscheidung für das MUI-Menü: `ChoiceField` ist umgebaut, Tests
    und Test-IDs der Menüeinträge sind angepasst, alle Tests laufen.
    3. Bei Entscheidung für das native Select: nichts ist umzubauen, die
    Begründung steht in den Notizen.
  - Summary: Die Auswahlfelder im Formular bleiben nativ; der Owner hat
    sich dafür entschieden, es ist nichts umzubauen.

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

- `TASK-080` **Aktionen für Einträge oben im Baum und im Formular-Kopf**
  - Uid: 8760a40a-dc98-45f3-a686-73634318076e.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-23.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Aktionen „Eintrag kopieren“ und „Neuer Eintrag“ stehen nicht
    an den Zeilen des Baums, sondern in einer festen Leiste für das gerade
    angezeigte Formular, damit sie nichts zudecken, nicht wegscrollen und
    der Baum übersichtlich bleibt. Zum Vergleich steht die Leiste an zwei
    Orten: oben im Baum (neben „Forms“) und oben im Kopf des Formulars. Der
    Baum wird höchstens so hoch wie das Fenster; zu lange Bäume scrollen,
    die Leiste bleibt stehen.
  - Completion criteria: 1. Die Leiste zeigt für das gewählte Formular, was
    gilt: Kopieren bei einem gespeicherten Eintrag (nicht in Feldern mit
    „nur ein Eintrag“), „Neuer Eintrag“ je Unterformular-Feld des Formulars
    (bei mehreren Feldern ein Menü); bei einem ungespeicherten Formular sind
    beide ausgegraut mit Hovertext.
    2. Die Leiste hat feste Höhe und bleibt beim Scrollen des Baums stehen.
    3. Der Baum ist höchstens so hoch wie das Fenster und scrollt darin.
    4. Die Symbole an den Zeilen des Baums entfallen.
    5. Die Leiste steht zum Vergleich oben im Baum und im Kopf des
    Formulars; der Owner entscheidet, danach bleibt ein Ort.
    6. Tests; Test-IDs nach Regel 7.
  - Summary: Kopieren und Neuer Eintrag als feste Leiste statt Symbole an
    den Zeilen, an zwei Orten zum Vergleich.
