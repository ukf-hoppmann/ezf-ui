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
  - Priority: Urgent.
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

- `TASK-121` **Builder: Einstellung „Höchstdatum“ entfernen oder ins Backend verlagern**
  - Uid: cc4be672-1fed-41a7-b78a-af88fc2a1ada.
  - Type: Task.
  - Parent: `EPIC-003`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-11.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Einstellung „Höchstdatum“ (MaxDateSetting) an Datumsfeldern im
    Builder ist geklärt: Entweder wird sie aus dem Builder entfernt, oder
    das Backend bietet sie als Option an und der Builder nutzt sie von dort.
  - Completion criteria: 1. Entscheidung dokumentiert: entfernen oder Option
    im Backend.
    2. Bei „entfernen“: Einstellung, Texte und Testkennungen im Builder sind
    weg; bereits gespeicherte Vorlagen mit Höchstdatum werden weiter
    geladen, ohne Fehler.
    3. Bei „Backend“: Anforderung ist als Spezifikation unter EPIC-005
    erfasst; der Builder wird erst nach Lieferung durch das Backend-Team
    umgestellt.
  - Summary: Das Höchstdatum an Datumsfeldern soll nicht mehr im Builder
    eingestellt werden. Entweder fällt es ganz weg, oder es kommt als Option
    aus dem Backend.

- `TASK-123` **Geteilte Tabelle: Endpunkt für Doppelklick-Callbacks**
  - Uid: 0e3283c6-5362-4d57-b895-f1871bcd2fe7.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-17.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die geteilte Tabelle in `src/shared` bietet einen Endpunkt, über
    den Nutzer Callbacks eintragen können, die bei einem Doppelklick auf
    eine Zeile ausgeführt werden. Die Prozessübersicht (ProcessManager)
    trägt darüber ein, dass ein Doppelklick den Prozess im ProcessManager
    öffnet (ersetzt das bisherige Verhalten der Anwendung).
  - Completion criteria: 1. Die geteilte Tabelle erlaubt,
    Doppelklick-Callbacks einzutragen.
    2. Ein Doppelklick auf eine Zeile ruft die eingetragenen Callbacks mit
    der Zeile auf.
    3. Die Anwendung nutzt den Endpunkt, sodass ein Doppelklick den
    ProcessManager öffnet.
    4. Tests decken Eintragen und Auslösen ab.

- `TASK-124` **ProcessManager: View-Höhe auf 100vh setzen**
  - Uid: 2094edef-8895-40b8-b84f-963a64e0dd89.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-11-17.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Ansicht (View) im ProcessManager nutzt die volle
    Bildschirmhöhe (100vh).
  - Completion criteria: 1. Die Views des ProcessManagers haben die Höhe
    100vh.
    2. Es entsteht kein zusätzlicher Seiten-Scrollbalken durch die Höhe.

- `STORY-025` **molecular-data: Feature „Filter“ für SNV-Daten**
  - Uid: 7de3e922-2777-46e8-b921-c7b09fe77f3c.
  - Type: Story.
  - Parent: `EPIC-004`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-11-24.
  - Area: VariantFilter.
  - Priority: Normal.
  - Dependencies: `STORY-026`.
  - Goal: Das Plugin `molecular-data` hat das Feature `filter`: einen
    Sidebar-Eintrag „Filter“ in der Hauptroute „Genetics“, auf dem man für
    die geladenen Daten Filter einstellt (`FilterSettings` an
    `/filterSnvData` des Backend-Plugins `VariantFilter`) und das gefilterte
    Ergebnis seitenweise als Tabelle sieht (`/getSnvTable`). Die
    Visualisierung der genetischen Daten ist nicht Teil dieser Story.
  - Completion criteria: 1. Der Sidebar-Eintrag „Filter“ ist per URL
    erreichbar und mit dem Feature `filter` an- und abschaltbar.
    2. Die Filteransicht sendet `FilterSettings` für die geladenen Daten und
    zeigt das gefilterte Ergebnis seitenweise in einer Tabelle.
    3. Der Aufbau der Pages (welche Page was zeigt) ist in der Spec
    festgelegt und umgesetzt.
    4. Tests decken die API-Anbindung, den Ablauf filtern → Tabelle und die
    Fehlerzustände des Backends ab (u. a. `snv_cache_not_found`,
    `filtered_result_not_found`).
  - Summary: Der Variantenfilter als Seite im Bereich „Genetics“: Filter
    einstellen und das Ergebnis als Tabelle sehen.

- `STORY-026` **Plugin `molecular-data`: Bereich „Genetics“, Patientenauswahl und Laden**
  - Uid: 20be8eac-3dd0-47b3-a6a7-f16b4fb774a2.
  - Type: Story.
  - Parent: `EPIC-004`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-11-24.
  - Area: VariantFilter.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Ein Plugin `molecular-data` für molekulare (zunächst genetische)
    Daten, aufgebaut wie `process-manager`: Es besitzt die Hauptroute
    „Genetics“ mit Kopfbereich und Sidebar und deren Slot; seine eigenen
    Seiten sind Sidebar-Einträge, jeweils als Feature abschaltbar;
    Erweiterungs-Plugins, die es voraussetzen, hängen weitere Einträge ein.
    Als Fundament für alle Teile wählt man die zu ladenden Patienten aus einer
    Liste und lädt ihre SNV-Daten über `/loadSnvData` des Backend-Plugins
    `VariantFilter` in den Session-Cache. Den geladenen Stand stellt das
    Plugin seinen Features und abhängigen Plugins über seine öffentliche API
    bereit.
  - Completion criteria: 1. Die Hauptroute „Genetics“ erscheint, wenn
    `molecular-data` aktiv ist, mit Kopfbereich und Sidebar; Texte in de, en,
    fr.
    2. Man wählt Patienten aus einer Liste und lädt ihre Daten; Status,
    Warnungen (`code`) und Fehler des Backends werden angezeigt.
    3. Der geladene Stand (Patienten, Generation, Annotationsnamen) ist über
    die öffentliche API des Plugins verfügbar.
    4. Die Backend-Pfade der Endpunkte von `VariantFilter` sind geplant und
    im Architektur-Scope `plugins/molecular-data` festgehalten; der Scope
    hält auch fest, was das Plugin besitzt und anbietet, und die
    Verantwortlichkeiten in `plugins.md` sind ergänzt.
    5. Ein Erweiterungs-Plugin, das `molecular-data` voraussetzt, kann einen
    Eintrag in den Slot hängen; er ist per URL erreichbar.
    6. Die App läuft mit abgeschaltetem `molecular-data`; abhängige Plugins
    sind dann inaktiv.
    7. Tests decken Laden, Fehlerzustände und das Abschalten ab.
  - Summary: Eigener Bereich „Genetics“ in der App: Patienten auswählen und
    ihre genetischen Daten laden. Der Variantenfilter und später weitere
    Teile bauen darauf auf.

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
    (Repository `EZF-VariantFilter`), die das UI-Plugin `molecular-data`
    braucht. Je Punkt wird entschieden, ob die UI zuerst mit Mockups arbeitet
    und das Backend danach nachzieht oder ob das Backend zuerst gebaut wird.
    Gesammelte Punkte: Abfrage des aktuellen Stands einer Session mit den
    geladenen Daten und den zuletzt angewendeten Filtereinstellungen, die
    sich das Backend dafür je Session merkt (für das Neuladen der Seite und
    gleiche Anzeige in allen Tabs); Prüfung, für welche Patienten Variantendaten
    vorliegen (für die Patientenliste); Zugriff auf die geladenen Daten ohne
    Filter und für alle geladenen Patienten.
  - Completion criteria: 1. Jeder gesammelte Punkt hat eine Spec, die im
    Sprint eingeplant werden kann.
    2. Für jeden Punkt ist festgehalten, ob die UI zuerst mit Mockups oder
    nach dem Backend gebaut wird.
    3. Die Punkte sind im Backend umgesetzt oder bewusst verworfen, und die
    UI ist gegen das geänderte Backend geprüft.
  - Summary: Liste der Änderungen, die das Backend für den Bereich
    „Genetics“ noch braucht, damit sie nicht verloren gehen.

- `TASK-125` **Core: Store holt Daten beim Zurückkehren in den Tab neu**
  - Uid: 58b78cb0-8442-49b7-8a7f-709d37543b2e.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Store des Core erneuert abgefragte Daten, wenn der Browser-Tab
    wieder in den Vordergrund kommt (`setupListeners` für RTK Query). Das ist
    eine Erweiterung von `core`, keine Lösung im Plugin.
  - Completion criteria: 1. `createAppStore` richtet die Listener ein; Abfragen,
    die es wollen, laden bei Fokus neu.
    2. Bestehende Abfragen verhalten sich unverändert, solange sie das nicht
    einschalten.
    3. Interface-Doku `store.md` und Techdocs sind angepasst.
    4. Tests decken das Neuladen bei Fokus und das unveränderte Verhalten ab.
  - Summary: Der Core sorgt dafür, dass Daten beim Zurückkehren in den
    Browser-Tab auf den neuesten Stand gebracht werden können.

- `TASK-126` **Patient: Suchfeld als eigenen Baustein `PatientSearch` herauslösen**
  - Uid: 58590dd8-f1ac-4f96-aca8-ca647fb9b408.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Suchfeld samt Trefferliste und Hinweisen wird aus `PatientField`
    herausgelöst und über `index.ts` öffentlich angeboten. Was bei einer Auswahl
    passiert, bestimmt der Aufrufer (`onPick`). `PatientField` nutzt den
    Baustein und verhält sich wie bisher.
  - Completion criteria: 1. `PatientSearch` mit `onPick(patient)` und optional
    `label`, `disabled`, `testId` ist öffentlich; er setzt keinen aktuellen
    Patienten.
    2. `PatientField` nutzt ihn; sein Verhalten ist unverändert, die Suche ist
    nicht kopiert.
    3. Verantwortlichkeiten in `plugins.md` und der Katalog von `patient` sind
    aktuell.
    4. Tests decken `PatientSearch` und das unveränderte Verhalten von
    `PatientField` ab.
  - Summary: Die Patientensuche der Kopfzeile wird ein wiederverwendbarer
    Baustein, den „Genetics“ für die Auswahl nutzt.

- `TASK-127` **molecular-data: Plugin eintragen, Route „Genetics“ und Eintrag „Filter“**
  - Uid: f71f1190-4393-46bb-8f38-9b4d1933abb1.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Plugin `molecular-data` ist in der App eingetragen: Definition mit
    Texten (de, en, fr), Hauptroute „Genetics“ mit Kopfbereich und Sidebar,
    Sidebar-Eintrag „Filter“ als abschaltbares Feature mit einer ersten Seite,
    Konfiguration in `public/plugins.json` und `configs/plugins.example.json`.
  - Completion criteria: 1. Die Hauptroute „Genetics“ und der Eintrag „Filter“
    erscheinen bei aktivem Plugin; die Seite ist per URL erreichbar.
    2. Texte liegen in de, en, fr vor.
    3. Die App läuft mit abgeschaltetem Plugin und abgeschaltetem Feature;
    ohne `patient` ist `molecular-data` `blocked`.
    4. Ein Erweiterungs-Plugin, das `molecular-data` voraussetzt, kann einen
    Eintrag in den Slot hängen.
    5. Tests decken Route, Eintrag, Abschalten und `blocked` ab.
  - Summary: Der neue Bereich „Genetics“ ist in der App sichtbar, noch ohne
    Funktion.

- `TASK-128` **molecular-data: API zum Laden und für den geladenen Stand**
  - Uid: bb51e29a-7183-48da-a30f-e7c9ff3ef761.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: `TASK-125`, `TASK-127`.
  - Goal: Die eigene API des Plugins (`molecular-data.api`) mit den Endpunkten
    `loadSnvData` und `getSnvState`, den Typen der Antworten und der
    öffentlichen Schnittstelle `useLoadedState()`, über die Features und
    abhängige Plugins den geladenen Stand lesen. Der Stand kommt nur aus dem
    Backend.
  - Completion criteria: 1. `loadSnvData` und `getSnvState` sind angebunden, die
    Typen folgen den Feldnamen des Backends.
    2. Der Stand wird nach dem Laden und bei Fokus neu geholt; `none`,
    `loading` und Warnungen ohne Patient werden richtig abgebildet.
    3. `useLoadedState()` liefert Patienten, Generation, Annotationsnamen,
    Variantenzahl, `loading` und den angewendeten Filter.
    4. Es gibt keine Kopie des Stands im Store, die ein Neuladen überlebt.
    5. Tests decken die Abbildung der Antworten und die Fälle `none` und
    `loading` ab.
  - Summary: Das Plugin kann Daten laden und kennt den geladenen Stand aus dem
    Backend; andere Plugins können ihn lesen.

- `TASK-129` **molecular-data: Patientenauswahl, Laden und Anzeige des Stands**
  - Uid: 9b067c89-654e-4e74-a4b4-e2a0c6bd23cd.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: `TASK-126`, `TASK-128`.
  - Goal: Die Seite „Filter“ enthält den Ladebereich: Patienten suchen und
    auswählen (Darstellung zunächst als Chips, leicht austauschbar), laden,
    den geladenen Stand und das Ergebnis `not_loaded` anzeigen. Banner für die
    Warnung zur Analyseauswahl (bei jedem Neuladen und Tab-Wechsel, bis das
    Backend die Analyse wählt) und für einen geänderten Stand; Fehler laufen
    über den Core.
  - Completion criteria: 1. Auswahl (keine Doppelten, Entfernen) und der
    Button „Laden“ funktionieren; die Auswahllogik liegt in einem Hook, die
    Darstellung in einer Komponente, sodass die Form ohne Änderung an Laden
    und Stand getauscht werden kann.
    2. `LoadedState` zeigt den Stand aus dem Backend oder „Nichts geladen“;
    `LoadOutcome` nennt bei `not_loaded` die Patienten ohne Analyse.
    3. Die Warnung zur automatischen Analyseauswahl erscheint als ein Banner
    zum Schließen bei jedem Neuladen und Tab-Wechsel und steht an einer
    einzigen Stelle im Code.
    4. Ändert sich der Stand während der Tab ihn zeigt, übernimmt die UI ihn
    und zeigt das Ereignis-Banner.
    5. Fehler des Backends werden über `useReportRequestError` angezeigt, ohne
    eigene Fehlertexte.
    6. Test-IDs liegen in `testIds.ts`.
    7. Tests decken Laden (`loaded`, `not_loaded`, Fehler), Warnung, geänderten
    Stand und die Auswahl ab.
  - Summary: Man wählt Patienten aus, lädt ihre Daten und sieht, was geladen
    ist, samt Warnungen und Fehlern.

- `TASK-130` **molecular-data: Dokumentation und Gesamtprüfung**
  - Uid: 308ad4a9-9580-4075-baba-8dd1a1d9645c.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: `TASK-129`.
  - Goal: Architektur, Verantwortlichkeiten, Interface-Dokus und Techdocs
    entsprechen dem umgesetzten Stand, und das Plugin ist als Ganzes gegen die
    Abnahme der Story geprüft.
  - Completion criteria: 1. Der Architektur-Scope `plugins/molecular-data`, die
    Verantwortlichkeiten in `plugins.md` und der Katalog sind aktuell; die
    Zeilen „planned“ sind zu Stand geworden.
    2. Die Interface-Dokus der Bausteine und der öffentlichen API sind
    ergänzt.
    3. Die Techdocs sind nach den Regeln von `techdocs` nachgezogen.
    4. Integrationstests decken Hauptroute, Eintrag per URL, Laden gegen ein
    gemocktes Backend und das Abschalten von `molecular-data` und `patient`
    ab; alle Tests sind grün.
  - Summary: Dokumentation und Gesamtprüfung der Story.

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
