# Project Backlog

Active project work: open, in progress, or awaiting a project-owner decision.
Completed and rejected items are moved to `archive.md`; per-item notes and
specs live in `items/<ID>/`.

Format: Claude_Harness backlog format version 3. The rules are defined in
`docs/techdocs/interfaces.md` of the ToDo Viewer.

## Work items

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

- `TASK-051` **Selenium-Ablauf für die Kopfzeilenfelder nachziehen (Suche und aktueller Patient)**
  - Uid: 727e23f5-356f-4b5f-8f62-d9bb743d4317.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-049`, `TASK-141`, `TASK-142`.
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
  - Dependencies: `TASK-048`, `TASK-141`, `TASK-142`.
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
  - Dependencies: `TASK-050`, `TASK-141`, `TASK-142`.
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

- `TASK-136` **Selenium-Ablauf für Zeilenaktionen der Patientenübersicht nachziehen**
  - Uid: 859f4a85-fd53-4141-afdb-9115ba3e5b3e.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-07.
  - Priority: Normal.
  - Dependencies: `TASK-135`, `TASK-141`, `TASK-142`.
  - Goal: Der Ablauf aus TASK-135 läuft zusätzlich als Selenium-Systemtest:
    in der Patientenübersicht eine Zeile doppelklicken, danach ist die Seite
    „Prozesse“ des Patienten offen; ebenso über das Icon „In Prozessen
    öffnen“; der Bearbeiten-Stift öffnet weiter die Stammdaten.
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über Test-IDs
    (Zeilenaktionen über die Kennung je Aktion von `patient`; Zellen
    unterhalb von `patient.patient-table` über `row-id`/`col-id`, Regel 7.4).
    2. Er prüft Doppelklick, Icon „In Prozessen öffnen“ und
    Bearbeiten-Stift.
    3. Er läuft nach der Anleitung in `tests/README.md` grün.
  - Summary: Der Browser-Test für Doppelklick und Icons in der
    Patientenübersicht wird nachgeholt, sobald Selenium eingerichtet ist;
    bis dahin ist der Ablauf mit Vitest geprüft.

- `TASK-141` **Selenium-Grundgerüst und erster Systemtest**
  - Uid: e21244f6-1b20-4b0f-88eb-a80167b2790c.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-12-08.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Systemtests laufen mit Vitest und `selenium-webdriver` gegen die
    laufende App: eigene Vitest-Konfiguration und `npm run test:system`,
    eine Hilfsdatei für Browser (Chrome, Firefox) und Anmeldung über den
    Login-Button, der Starter `start.ts` nach der Spec der Story und der
    erste Test: Tab wählen, Sidebar-Eintrag wählen, Seite neu laden, Ansicht
    unverändert.
  - Completion criteria: 1. `selenium-webdriver` und
    `@types/selenium-webdriver` sind als devDependencies installiert. 2. Der
    erste Test liegt in `tests/implementation/system/` und findet Elemente
    nur über Test-IDs. 3. Die Systemtests laufen nicht in `npm test`, sondern
    mit `npm run test:system`. 4. `tests/README.md` beschreibt
    Voraussetzungen, Aufruf und Starter. 5. Der Test läuft lokal beim
    Projektverantwortlichen gegen App, Backend und DB grün.
  - Summary: Das Gerüst für Browser-Tests und der erste Test (Tab und
    Sidebar überstehen ein Neuladen) für den Lauf gegen das echte System.

- `TASK-142` **Replay-Backend für Systemtests in der Cloud**
  - Uid: 399c0e58-cc9d-4fbf-bedf-91a655d7ada4.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-12-08.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-141`.
  - Goal: Dieselben Systemtests laufen ohne echtes Backend headless in
    Chrome: Ein Replay-Server spielt die Antworten aus
    `tests/fixtures/backend/` ab (gewonnen aus HAR-Mitschnitten mit
    `tests/helpers/systemBackend/harToFixtures.ts`), startet mit dem
    Testlauf und beantwortet die Anmeldung wie das echte Backend; die App
    zeigt im Testlauf auf ihn.
  - Completion criteria: 1. Mit `replay` (bzw. `npm run test:system:replay`)
    startet der Testlauf Replay-Server und App selbst; ohne den Schalter wird
    nichts gestartet. 2. Eine Anfrage ohne Mitschnitt
    beantwortet der Server mit 404 und meldet Methode, Pfad und Query im
    Testlauf. 3. Der erste Systemtest aus TASK-141 läuft in der
    Cloud-Sitzung gegen den Replay-Server grün. 4. `tests/README.md`
    beschreibt beide Modi und wie neue Mitschnitte aufgenommen und
    umgewandelt werden.
  - Summary: Ein nachgespieltes Backend aus Browser-Mitschnitten, damit die
    Browser-Tests auch dort laufen, wo das echte Backend fehlt (Cloud).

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
- `TASK-121` **Feld-Optionen mit Wert: zentraler Mechanismus, umgesetzt an den Datumsgrenzen**
  - Uid: cc4be672-1fed-41a7-b78a-af88fc2a1ada.
  - Type: Task.
  - Parent: `STORY-016`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-11.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Einstellungen eines Felds mit Wert werden als Feld-Option mit
    `value: { active, inactive }` gelesen und geschrieben, über zentrale
    Funktionen statt je Option nachgebaut: `hasOption` (öffentlich) und
    `optionValues` im ProcessManager, `setOptionValues` im Builder-Modell
    (`isOptionOn` entfällt). Erster Anwender sind die Datumsgrenzen
    `min_fieldvalue` und `max_fieldvalue` (Wert im Format des Feldwerts:
    `YYYY-MM-DD` oder `today`); sie ersetzen `restriction_dateField_min_date`
    und das vorerst gesperrte Höchstdatum. Wartet auf das Backend: es
    speichert Werte von Feld-Optionen erst mit `field_option_attributes`
    (Notizen von `STORY-016`).
  - Completion criteria: 1. Die zentralen Funktionen gibt es; Builder und
    Engine lesen Optionen nur noch darüber; `setChildLabelFields` baut auf
    `setOptionValues` auf.
    2. Der Builder bietet für `date` und `datetime` Unter- und Obergrenze
    (Keine, Heute, Datum) und meldet eine Untergrenze nach der Obergrenze;
    gespeichert werden `min_fieldvalue` und `max_fieldvalue`.
    3. Die Erfassung setzt `min` und `max` am Eingabefeld und prüft beide
    Grenzen in `validateForm`, für `date` und `datetime`; die Vorschau
    übernimmt die Grenzen.
    4. `restriction_dateField_min_date` und die Sperre des Höchstdatums
    sind entfernt.
    5. Der Mechanismus steht als Regel in der Architektur (vom Owner
    freigegeben) und in der Schnittstellendoku.
    6. Tests (auch gegen eine Antwort des Backends mit Werten); Test-IDs nach
    Regel 7; Speichern gegen das echte Backend geprüft.
  - Summary: Zusatzinfos eines Felds (zuerst Unter- und Obergrenze beim
    Datum) werden als Feld-Option mit Wert gespeichert, über zentrale
    Funktionen. Wartet auf das Backend.
- `STORY-023` **Vorlage speichern: umgewandelte Formulare nicht doppelt halten**
  - Uid: 3d76b06d-b102-4849-876c-825675d116df.
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-05.
  - Area: Backend.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Endpunkt `persistProcessTemplate` hält ein Formular, das der
    Builder von einem Hauptformular in ein Formular-Feld (Unterformular)
    umgewandelt hat, danach nur noch einmal: als Unterformular des Feldes,
    nicht zusätzlich als Hauptformular. Das Gleiche gilt in der
    Gegenrichtung (Formular-Feld wird Hauptformular). Beschreibung der
    Änderung in der Spec dieser Story; Frontend-Seite: TASK-117 und die
    Umwandlung aus „Entfernt“ (STORY-020), die bis dahin abgeschaltet sind.
  - Completion criteria: 1. Eine umgewandelte Vorlage kommt nach dem
    Speichern und Neuladen mit jeder `form_id` genau einmal zurück
    2. Die Gegenrichtung (Formular-Feld wird Hauptformular) ist geprüft und
    ebenso eindeutig
    3. Die bereits doppelt gespeicherte Vorlage „Modellvorhaben“ ist
    bereinigt
    4. Das Frontend kann `conversionEnabled` einschalten (Funktionstest
    gegen das echte Backend)
  - Summary: Wenn im Builder ein Formular in ein Formular-Feld umgewandelt
    wird, soll das Backend es nach dem Speichern nicht mehr zusätzlich als
    eigenes Hauptformular behalten.

- `STORY-024` **Builder: Umwandeln Hauptformular ↔ Formular-Feld wieder einschalten**
  - Uid: a565a9de-0df5-44a5-8e82-57aef79b2ed0.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Formulare und Formular-Felder lassen sich im Builder wieder
    ineinander umwandeln (per Ziehen, auch aus „Entfernt“). Die Umwandlung
    ist seit 2026-11-05 abgeschaltet (`conversionEnabled = false` in
    `dnd/dragData.ts`), weil das Backend das Formular nach dem Speichern
    doppelt hält und der Baum abbricht. Sie wird eingeschaltet, sobald das
    Backend (STORY-023, EPIC-005) das sauber behandelt. Der Stand und die
    Schritte stehen im Task dieser Story.
  - Completion criteria: 1. Die Umwandlung ist eingeschaltet und gegen das
    echte Backend geprüft
    2. Alle Tasks dieser Story sind abgeschlossen
  - Summary: Das Umwandeln von Formularen und Formular-Feldern im Builder
    ist vorübergehend aus und soll wieder angehen, sobald das Backend es
    kann.

- `TASK-118` **Builder: Umwandeln einschalten, wenn das Backend es kann**
  - Uid: 1f153361-79a2-452c-a890-c82e1aebe192.
  - Type: Task.
  - Parent: `STORY-024`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-05.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `STORY-023`.
  - Goal: Der Schalter `conversionEnabled` in `dnd/dragData.ts` steht auf
    `true`, und die Umwandlung Hauptformular ↔ Formular-Feld (Ziehen aktiver
    Elemente und aus „Entfernt“) arbeitet gegen das echte Backend. Aktueller
    Stand: abgeschaltet seit 2026-11-05, weil das Backend ein umgewandeltes
    Formular nach dem Speichern doppelt hält (dieselbe `form_id` als
    Hauptformular und im Feld) und der Baum mit „Two items were provided
    with the same id“ abbricht. Die Backend-Änderung ist STORY-023
    (EPIC-005). Einzelheiten in der Spec.
  - Completion criteria: 1. Die Abnahme der Spec ist erfüllt
    2. Tests und Techdocs angepasst
  - Summary: Sobald das Backend umgewandelte Formulare richtig speichert,
    wird das Umwandeln im Builder wieder eingeschaltet und geprüft.


- `STORY-025` **molecular-data: Ergebnistabelle für SNV-Daten**
  - Uid: 7de3e922-2777-46e8-b921-c7b09fe77f3c.
  - Type: Story.
  - Parent: `EPIC-004`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-11-24.
  - Priority: Normal.
  - Dependencies: `STORY-026`, `STORY-030`.
  - Goal: Das Feature `filter` des Plugins `molecular-data` zeigt die
    SNV-Daten der Sitzung seitenweise als Tabelle (`/getSnvTable` des
    Backend-Plugins `VariantFilter`, mit der geteilten Tabelle `DataTable`).
    Die Quelle folgt der Sitzung: geladene Daten, nach dem Filtern das
    gefilterte Ergebnis. Das Einstellen der Filter ist nicht Teil dieser
    Story (`STORY-030`), die Visualisierung der genetischen Daten ebenfalls
    nicht.
  - Completion criteria: 1. Die Ergebnistabelle zeigt die Daten der Sitzung
    seitenweise über `/getSnvTable`; Sortierung und Tabellenfilter der
    geteilten Tabelle kommen im Format an, das das Backend erwartet.
    2. Die Spalten der Tabelle und ihre Schlüssel (`variant:`, `general:`,
    `specific:<uuid>:`) sind in der Spec festgelegt und umgesetzt.
    3. Tests decken die API-Anbindung, den seitenweisen Abruf und die
    Fehlerzustände des Backends ab (u. a. `snv_cache_not_found`,
    `filtered_result_not_found`).
  - Summary: Die Tabelle im Bereich „Genetics“: Varianten der geladenen oder
    gefilterten Daten seitenweise ansehen.

- `STORY-030` **molecular-data: Filtermaske für SNV-Daten**
  - Uid: b4784cb5-db44-48d9-9eb4-e54b6fc137f6.
  - Type: Story.
  - Parent: `EPIC-004`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-04.
  - Priority: Normal.
  - Dependencies: `STORY-026`.
  - Goal: Auf der Seite „Filter“ des Plugins `molecular-data` stellt man für die
    geladenen Patienten Filter ein und wendet sie an: `FilterSettings` an
    `/filterSnvData` des Backend-Plugins `VariantFilter`, auch das
    Zurücksetzen (Body `null`). Index, Vater und Mutter werden in der Maske
    aus den geladenen Patienten gesetzt. Der Aufbau der Pages (welche Page was
    zeigt, auch für die Ergebnistabelle aus `STORY-025`) ist festgelegt. Das
    Anzeigen der Ergebnisse als Tabelle ist nicht Teil dieser Story.
  - Completion criteria: 1. Der Typ `FilterSettings` ist festgelegt und ersetzt
    `Record<string, unknown>` in `SnvFilterState.settings`.
    2. Die Filtermaske sendet `FilterSettings` für die geladenen Patienten an
    `/filterSnvData` und kann den Filter zurücksetzen; die zuletzt angewendeten
    Einstellungen kommen aus dem Backend.
    3. Index, Vater und Mutter werden aus den geladenen Patienten gesetzt.
    4. Der Umgang mit `mode_of_inheritance` ohne `NONE` und mit den
    CNV- und gnomAD-Schaltern ist in der Spec festgelegt und umgesetzt.
    5. Der Aufbau der Pages ist in der Spec festgelegt und umgesetzt.
    6. Tests decken die API-Anbindung, den Ablauf Einstellungen → anwenden
    und die Fehlerzustände des Backends ab (u. a. `snv_cache_not_found`).
  - Summary: Die Filtermaske im Bereich „Genetics“: Filter einstellen,
    anwenden und zurücksetzen.

- `STORY-027` **Backend: Anpassungen an `VariantFilter` für `molecular-data`**
  - Uid: e1c3645e-8e74-4730-b6e8-b5bbaf2f6e13.
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-11-24.
  - Area: Backend.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Sammelstelle für Änderungen am Backend-Plugin `VariantFilter`
    (Repository `EZF-VariantFilter`, Branch `Development`), die das UI-Plugin
    `molecular-data` braucht. Je Punkt wird entschieden, ob die UI zuerst mit
    Mockups arbeitet und das Backend danach nachzieht oder ob das Backend
    zuerst gebaut wird. Umgesetzt (Stand 0.13.4, 2026-12-04): Abfrage des
    aktuellen Stands einer Session (`GET /getSnvState`) und Zugriff auf die
    geladenen Daten ohne Filter und für alle geladenen Patienten
    (`GET /getSnvTable`, Zurücksetzen mit `POST /filterSnvData` und Body
    `null`). Noch offen im Backend: Prüfung, für welche Patienten
    Variantendaten vorliegen (für die Patientenliste), Filtern ohne
    Vererbungsmodus (`NONE`) und der Nachweis, dass Umlaute in der
    Tabellenabfrage (UTF-8-Base64) richtig ankommen.
  - Completion criteria: 1. Jeder gesammelte Punkt hat eine Spec, die im
    Sprint eingeplant werden kann (erfüllt: `STORY-027_spec.md`).
    2. Für jeden Punkt ist festgehalten, ob die UI zuerst mit Mockups oder
    nach dem Backend gebaut wird (erfüllt).
    3. Die offenen Punkte sind im Backend umgesetzt oder bewusst verworfen:
    Prüfung auf Variantendaten (Backend `STORY-008`), Filtern ohne
    Vererbungsmodus (Backend `STORY-010`), Umlaute in der Tabellenabfrage
    (Backend `TASK-043`, `TASK-044`).
    4. Die UI ist gegen das geänderte Backend geprüft.
  - Summary: Liste der Änderungen, die das Backend für den Bereich
    „Genetics“ braucht. Stand und Zugriff auf die Daten sind fertig; offen
    sind die Prüfung auf Variantendaten, Filtern ohne Vererbungsmodus und
    der Umlaut-Test.

- `STORY-028` **Laden asynchron mit Meldung an die UI (Push)**
  - Uid: 331eebdb-f409-4963-b94a-137768c05978.
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: `STORY-026`.
  - Goal: Das Laden der SNV-Daten blockiert die Anfrage nicht mehr. Das
    Backend nimmt die Anfrage sofort an, lädt im Hintergrund, merkt sich das
    Ergebnis (auch Warnungen und Fehler) je Session und meldet allen offenen
    Tabs der Session über einen Ereigniskanal (SSE oder WebSocket), dass sich
    der Stand geändert hat. Die UI holt daraufhin den Stand neu. So sieht auch
    ein Tab, der mitten im Laden neu lädt oder neu geöffnet wird, das Ende des
    Ladens ohne weiteres Zutun.
  - Completion criteria: 1. Das Backend nimmt `loadSnvData` sofort an, lädt
    asynchron und hält das Ergebnis des letzten Ladens je Session abrufbar.
    2. Das Backend bietet einen Ereigniskanal je Session; offen ist, ob er im
    Backend-Core oder im Backend-Plugin `VariantFilter` liegt.
    3. Der Core der UI hält die Verbindung (mit Neuverbindung bei Abbruch) und
    holt bei einem Ereignis den Stand neu; die Meldung trägt keine Daten.
    4. `molecular-data` zeigt den Fortschritt und das Ergebnis in allen Tabs
    der Session; Ergebnis, Warnungen und Fehler erreichen auch einen Tab, der
    das Laden nicht gestartet hat.
    5. Anmeldung (Cookie oder Header) und Proxys sind für den Kanal geklärt.
    6. Tests decken Annehmen, Ereignis, Neuverbindung und Fehler des Ladens ab.
  - Summary: Das Laden dauert im Hintergrund, und alle offenen Tabs erfahren
    vom Backend, wenn es fertig ist, statt erst beim nächsten Neuladen.

- `STORY-029` **Backend-Meldungen mit Anzeigeart einheitlich anzeigen**
  - Uid: 9ec1e04e-5d9d-49f7-bf01-29ae8192bbc7.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Backend liefert bei Fehlern und Warnungen Code, Text und
    Anzeigeart (kurz, dauerhaft schließbar, dauerhaft fest), und die UI zeigt
    sie einheitlich an, ohne eigene Texte je Code. Zu klären ist, in welcher
    Sprache das Backend die Texte liefert (die UI spricht de, en, fr) und ob
    das Format für alle Plugins gilt.
  - Completion criteria: 1. Das Format der Meldungen (Code, Text, Anzeigeart,
    Sprache) ist mit dem Backend festgelegt und dokumentiert.
    2. Der Core der UI zeigt Meldungen nach diesem Format an; die
    Architekturregeln zu Dialog und Banner (Regeln 1 und 4 von `core.md`) sind
    abgestimmt.
    3. `molecular-data` nutzt es für Warnungen und Fehler des Ladens;
    vorläufige Texte nach Code entfallen.
    4. Die übrigen Plugins sind bewusst umgestellt oder bleiben beim
    bisherigen Weg.
    5. Tests und Doku sind aktuell.
  - Summary: Das Backend sagt der UI, was wie angezeigt wird, damit Fehler und
    Warnungen überall gleich erscheinen.

- `STORY-032` **Prozesse inaktivieren und wiederherstellen, inaktive Prozesse nur lesen**
  - Uid: 3bf9e00b-9775-4017-86f3-39fceff2c129.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-04.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Prozessliste im ProcessManager zeigt aktive und inaktive
    Prozesse. Inaktive sind ausgegraut. Jede Karte hat ein Symbol zum
    Inaktivieren (aktiver Prozess) oder Wiederherstellen (inaktiver
    Prozess); die Aktion nutzt den Backend-Endpunkt `setProcessValueActiveState`.
    Neben dem Sortieren steht ein Schalter, der die inaktiven Prozesse ein-
    und ausblendet. Ein inaktiver Prozess lässt sich öffnen und ansehen, ist
    aber schreibgeschützt: alle Felder sind deaktiviert und es gibt keinen
    Speichern-Knopf.
  - Completion criteria: 1. Die Liste zeigt aktive Prozesse wie bisher und inaktive ausgegraut.
    2. Eine aktive Karte hat ein Symbol „Inaktivieren“, eine inaktive eins
    „Wiederherstellen“; nach der Aktion zeigt die Liste den neuen Zustand
    (bei Wiederherstellen mit der ID, die das Backend zurückgibt).
    3. Neben dem Sortieren schaltet ein Knopf die inaktiven Prozesse ein
    und aus.
    4. Ein inaktiver Prozess lässt sich öffnen; seine Felder (auch in
    Unterformularen) sind deaktiviert, es gibt kein Speichern und keine
    Aktionen, die Daten ändern (neuer Eintrag, Kopieren).
    5. Die Feldkomponenten bekommen dafür eine neue Eigenschaft für den
    Nur-Lesen-Zustand; sie ist in den Schnittstellen-Docs beschrieben.
    6. Tests für Liste, Aktion, Schalter und Nur-Lesen-Ansicht; die
    Funktion ist gegen das echte Backend geprüft.
  - Summary: Prozesse lassen sich inaktivieren und wiederherstellen.
    Inaktive Prozesse bleiben sichtbar (ausgegraut, ausblendbar) und sind nur
    lesbar.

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

- `TASK-137` **Prozessübersicht: inaktive Prozesse mit Filter ein- und ausblenden**
  - Uid: 36605e26-5164-4fbc-ac87-e81bec5539d9.
  - Type: Task.
  - Parent: `STORY-032`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-12-07.
  - Priority: Normal.
  - Dependencies: `TASK-138`.
  - Goal: Die Prozessübersicht (Tabelle aller Patienten zu einer Vorlage)
    bekommt einen Filter für inaktive Prozesse. Vorgegeben sind sie
    ausgeblendet; ein Schalter in der Kopfzeile der Übersicht nimmt sie
    hinein, dann stehen sie ausgegraut in der Tabelle. Der Zustand des
    Schalters ist nur lokal in der Ansicht. Das Backend muss dafür angepasst
    werden (Filter und Kennzeichen je Zeile); das wird mit dem Backend-Team
    besprochen, siehe `MEMO-015`; es liefert den Parameter `includeInactives`
    sowie `active` und `process_value_id` je Zeile.
  - Completion criteria: 1. In der Kopfzeile der Übersicht steht ein Schalter
    „Inaktive anzeigen“, vorgegeben aus; sein Zustand ist lokaler State der
    Ansicht (`useState`), unabhängig vom Schalter der Prozessliste.
    2. Bei „aus“ fragt die Übersicht das Backend mit `includeInactives=false`,
    bei „an“ mit `true` (alle aktiven und der neueste inaktive Prozess je
    Patient); Zeilen, Gesamtzahl und Blättern stimmen in beiden Fällen, und
    ein Wechsel lädt die Tabelle neu (Filter und Sortierung bleiben).
    3. Zeilen inaktiver Prozesse sind ausgegraut. Die Zeilen-ID ist die
    `process_value_id`; ein Klick wählt den Patienten und markiert genau
    diese Zeile (Ansichtsparameter `processValue`), ein Doppelklick öffnet
    „Prozesse“ beim Patienten mit genau diesem Prozess (ein inaktiver ist
    dort nur lesbar).
    4. Die Ansichtsparameter heißen `processTemplate` (Vorlage) und
    `processValue` (`process_value_id`) in Übersicht, Prozessen und Builder.
    5. Tests und Techdocs sind aktuell; die Funktion ist gegen das echte
    Backend geprüft.
  - Summary: Inaktive Prozesse erscheinen in der Prozessübersicht nur auf
    Wunsch und dann ausgegraut; das Backend muss den Filter dafür liefern.

- `TASK-138` **Schalter „Inaktive anzeigen“: Ort des Zustands für Prozessliste und Übersicht klären**
  - Uid: 85491a8e-e8b1-4279-aa69-186f683f4119.
  - Type: Task.
  - Parent: `STORY-032`.
  - Required for parent: No.
  - Status: Awaiting confirmation.
  - Created: 2026-12-08.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Klären, wo der Zustand des Schalters „inaktive Prozesse anzeigen“
    liegt, und die Prozessliste und die Prozessübersicht danach einheitlich
    umstellen. Heute liegt er für die Prozessliste im Redux-Slice des Plugins
    (global, vorgegeben „an“); für die Übersicht ist vorläufig ein lokaler
    `useState` (vorgegeben „aus“) vorgesehen. Zur Wahl stehen Redux (global),
    lokaler `useState` und lokaler State mit Ablage im `sessionStorage`. Der
    Owner entscheidet; ob der Zustand danach geändert werden muss, hängt von
    der Entscheidung ab.
  - Completion criteria: 1. Die Entscheidung über den Ort des Zustands steht
    mit Begründung in den Notes.
    2. Prozessliste und Übersicht halten den Zustand nach dieser
    Entscheidung; die Vorgaben („an“ in der Liste, „aus“ in der Übersicht)
    sind festgelegt und gelten.
    3. Bleibt es, wie es ist, ist nichts umzubauen; sonst sind Slice, Hook,
    Tests und Doku angepasst.
  - Summary: Wo der Schalter für inaktive Prozesse seinen Zustand behält,
    wird einmal für Liste und Übersicht entschieden.
