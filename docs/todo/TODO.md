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
  - Summary: Das Plugin für die Genetik-Daten; die Notizen halten die
    Datenstruktur der Backend-Antwort `getSnvTable` fest, damit die Anzeige der
    Varianten darauf aufbauen kann.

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

- `STORY-025` **molecular-data: Varianten als Paper für SNV-Daten**
  - Uid: 7de3e922-2777-46e8-b921-c7b09fe77f3c.
  - Type: Story.
  - Parent: `EPIC-004`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-11-24.
  - Priority: Normal.
  - Dependencies: `STORY-026`.
  - Goal: Das Plugin `molecular-data` zeigt die SNV-Daten der Sitzung auf
    der Seite „Varianten“ als Paper je Variante, seitenweise über
    `/getSnvTable` des Backend-Plugins `VariantFilter`, mit Spaltenfiltern und
    Sortierung über eine Kopfzeile und „+ Filter“. Was ein Paper zeigt und wie
    es heißt, ist konfigurierbar. Die Quelle folgt der Sitzung: geladene
    Daten, nach dem Filtern das gefilterte Ergebnis. Die Filtermaske
    (`STORY-030`) und die Visualisierung der genetischen Daten gehören nicht
    dazu.
  - Completion criteria: 1. Die Seite „Varianten“ zeigt die Daten der
    Sitzung seitenweise als Paper; die Spalten kommen aus `/getSnvColumns`.
    2. Inhalt und Labels der Paper kommen aus einer Konfiguration, die nur ein
    Adapter liest.
    3. Kopfzeile und „+ Filter“ filtern und sortieren im Format, das das
    Backend erwartet (Spalten als Pfad).
    4. Der Kopf der Seite zeigt die geladenen Patienten und die Zahl der
    Varianten.
    5. Tests decken die API-Anbindung, den seitenweisen Abruf und die
    Fehlerzustände des Backends ab (u. a. `snv_cache_not_found`).
  - Summary: Die Varianten im Bereich „Genetics“: ein Paper je Variante,
    konfigurierbar, mit Seiten, Spaltenfiltern und Sortierung.

- `TASK-154` **molecular-data: Varianten als Paper, konfigurierbar, mit Seiten**
  - Uid: ce1a5c1b-0907-4b08-9eda-8935cee818b4.
  - Type: Task.
  - Parent: `STORY-025`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-12-15.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Eine neue Seite „Varianten“ (Sidebar-Eintrag im Bereich
    „Genetics“, Feature `variants`) zeigt die Varianten der Sitzung als
    Liste von Papern, ein Paper je Variante, seitenweise über `GET
    /getSnvTable`. Welche Felder ein Paper zeigt und wie sie heißen, steht
    in einer Konfiguration, die nur ein Adapter liest, damit sie später ein
    API-Endpunkt liefern kann. Die Spalten kommen aus `GET /getSnvColumns`.
    Spaltenfilter, Sortierung, „+ Filter“, der Kopf mit den geladenen
    Patienten und kompakte Paper sind nicht Teil dieses Tasks (Spec
    `TASK-154`).
  - Completion criteria: 1. Die Seite „Varianten“ ist über die Sidebar und
    per URL erreichbar und hängt am Feature `variants`.
    2. Jedes Paper zeigt die Slots der Konfiguration mit ihren Labels;
    Patienten-Slots erscheinen je geladenem Patient; fehlende Werte bleiben
    leer; Pfade, die das Backend nicht liefert, fallen weg.
    3. Seiten wechseln über die URL; Anzahl der Varianten und Seitenwahl
    stimmen mit `total` überein; ein neuer Ladestand (`generation`) lädt
    Spalten und Seite neu.
    4. Nur der Adapter liest die Konfiguration; ohne Eintrag gilt die
    eingebaute Standardkonfiguration.
    5. Die Zustände „nichts geladen“, „lädt“ und „Fehler“ sind wie in der
    Spec umgesetzt; die Debug-Box ist entfernt.
    6. Texte de, en, fr; Test-IDs, Interface-Katalog, Techdocs und
    Zustandstabelle des Scopes aktuell; Tests nach der Spec; Build, Lint
    und alle Tests grün.
  - Summary: Die erste Ansicht der Varianten: eine Seite mit einem Paper je
    Variante, deren Inhalt eine Konfiguration bestimmt, und mit Seiten zum
    Blättern. Filtern und Sortieren kommen in eigenen Tasks.

- `TASK-155` **molecular-data: Kopfzeile der Varianten mit Spaltenfiltern und Sortierung**
  - Uid: 714adef0-e908-4fe6-a4b4-6d43df254026.
  - Type: Task.
  - Parent: `STORY-025`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-15.
  - Priority: Normal.
  - Dependencies: `TASK-154`.
  - Goal: Die Kopfzeile über den Papern filtert und sortiert die
    konfigurierten Spalten wie AG-Grid (Bedingungen je Spaltentyp); bei
    Patienten-Slots wählt man zuerst das Feld. Der Adapter der geteilten
    Tabelle schickt Spalten als Pfad (JSON-Liste). Filter und Sortierung
    stehen in der URL oder werden nicht gehalten. Spec folgt.
  - Completion criteria: 1. Filtern und Sortieren über die Kopfzeile kommen im
    Format des Backends an (Spalten als Pfad).
    2. Aktive Spaltenfilter erscheinen als Chips und lassen sich entfernen.
    3. Tests, Texte de, en, fr und Doku aktuell; Build, Lint und alle Tests
    grün.
  - Summary: In der Kopfzeile der Varianten filtern und sortieren wie
    in einer Tabelle.

- `TASK-156` **molecular-data: „+ Filter“ für die übrigen Spalten der Varianten**
  - Uid: f3e5d37e-c771-4a1f-8a8d-09a043a1dece.
  - Type: Task.
  - Parent: `STORY-025`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-15.
  - Priority: Normal.
  - Dependencies: `TASK-155`.
  - Goal: Über „+ Filter“ lassen sich alle Spalten aus
    `/getSnvColumns`, die nicht in der Kopfzeile stehen, als Filter zu- und
    abschalten (getrennt nach allgemein und je Patient). Filter aus
    `POST /filterSnvData` sind davon unabhängig. Spec folgt.
  - Completion criteria: 1. Jede Spalte aus `/getSnvColumns` außerhalb der
    Kopfzeile ist über „+ Filter“ filterbar.
    2. Zugeschaltete Filter erscheinen als Chips und lassen sich entfernen.
    3. Tests, Texte de, en, fr und Doku aktuell; Build, Lint und alle Tests
    grün.
  - Summary: Auch Spalten filtern, die im Paper nicht zu sehen
    sind.

- `TASK-157` **molecular-data: Kopf der Varianten mit geladenen Patienten und Zahlen**
  - Uid: 3eea3dea-1a68-4527-9b9e-b4f3061f21f2.
  - Type: Task.
  - Parent: `STORY-025`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-15.
  - Priority: Normal.
  - Dependencies: `TASK-154`.
  - Goal: Über der Liste der Varianten zeigt ein Kopf, wer geladen ist
    (Name, PIZ, später Rolle), wie viele Varianten geladen sind, wie viele nach
    den Spaltenfiltern bleiben und ob ein Filter der Seite „Filter“ aktiv ist
    (aus `getSnvState` und `getSnvTable`). Spec folgt.
  - Completion criteria: 1. Der Kopf zeigt die geladenen Patienten, die Zahl der
    geladenen Varianten, die Zahl nach den Spaltenfiltern und den Stand des
    Filters.
    2. Tests, Texte de, en, fr und Doku aktuell; Build, Lint und alle Tests
    grün.
  - Summary: Auf einen Blick sehen, wer geladen ist und wie viele
    Varianten es gibt.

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
    3. `molecular-data` zeigt Fehler des Ladens über den Core und Warnungen
    nach `display_handling`, wenn das Backend es mitschickt; ohne bleibt die
    Behandlung nach Code.
    4. Die übrigen Plugins sind bewusst umgestellt oder bleiben beim
    bisherigen Weg.
    5. Tests und Doku sind aktuell.
  - Summary: Das Backend sagt der UI, was wie angezeigt wird, damit Fehler und
    Warnungen überall gleich erscheinen.

- `TASK-150` **Plugins auf den neuen Fehlervertrag umstellen: Speichern ohne 200-Ablehnung, Warnungen mit Anzeigeart**
  - Uid: a646e51f-1a85-4aa1-8af4-a9606bae211e.
  - Type: Task.
  - Parent: `STORY-029`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-10.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die übrigen Plugins folgen dem Fehlervertrag wie das Patient-Plugin
    (`TASK-149`): process-manager (`persistForm`) und process-builder
    (`persistProcessTemplate`) werten eine 2xx-Antwort als gespeichert und
    zeigen Ablehnungen nur über `reportRequestError`; der tote Zweig
    „Ablehnung als 200 mit Body“ entfällt. `molecular-data` zeigt eine
    Warnung des Ladens nach ihrem `display_handling`, wenn das Backend es
    mitschickt; ohne bleibt der heutige Weg nach Code. Das Backend wird
    dafür nicht geändert.
  - Completion criteria: 1. process-manager und process-builder: Tests
    schicken eine Ablehnung als 4xx/5xx mit Fehlervertrag und erwarten den
    Dialog mit der Meldung des Backends, kein Neuladen, Eingaben bleiben;
    eine 2xx-Antwort gilt als gespeichert; `PersistResult` und
    `PersistTemplateResult` mit `rejected` und die eigenen Dialoge sind
    entfernt.
    2. `molecular-data`: Eine Warnung mit gültigem `display_handling` wird
    nach dessen Vorgabe angezeigt (wie die Fehleranzeige des Core); eine
    Warnung ohne behält die heutige Behandlung nach Code; Tests decken beide
    Fälle ab.
    3. Die Anzeigeart wird über einen Baustein des Core gelesen und
    abgebildet, nicht im Plugin nachgebaut.
    4. Doku, Techdocs und Tests sind aktuell.
  - Summary: Formular und Vorlage speichern wie beim Patienten; Warnungen beim
    Laden der Variantendaten folgen der Anzeigeart des Backends, wenn es eine
    mitschickt.

- `TASK-148` **Selenium-Ablauf für die geteilte Tabelle: alle Spalten, Filtern und Sortieren im Browser**
  - Uid: f371888b-e1be-44e2-b5f0-a77b850e346f.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-12-10.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Ein Selenium-Systemtest prüft die geteilte Tabelle (ag-grid) im
    echten Browser an der Prozessübersicht, der Tabelle mit den meisten
    Spalten: Alle Spalten sind erreichbar, auch die erst nach seitlichem
    Scrollen sichtbaren, und zeigen ihre Werte; ein Spaltenfilter und das
    Sortieren fragen das Backend und ändern die Zeilen; ein Klick und ein
    Doppelklick auf eine Zelle wirken wie auf die Zeile. Seit ag-grid 36.3
    zeichnet die Tabelle nur die Spalten, die in die Breite passen; die
    Vitest-Tests geben jsdom dafür eine feste Breite vor und können das
    echte Verhalten nicht zeigen.
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über Test-IDs;
    Zellen werden unterhalb der Test-ID der Tabelle über `row-id` und
    `col-id` gewählt (Regel 7.4).
    2. Er prüft in einem Fenster, das schmaler ist als alle Spalten: die
    letzte Spalte wird nach seitlichem Scrollen gezeigt und hat ihren Wert.
    3. Er prüft einen Spaltenfilter (Anwenden) und das Sortieren einer Spalte
    an den angezeigten Zeilen.
    4. Er prüft Klick und Doppelklick auf eine Zelle (Auswahl der Zeile,
    Öffnen der Seite „Prozesse“).
    5. Er läuft nach der Anleitung in `tests/README.md` grün, auch im
    Replay-Modus.
  - Summary: Ein Browser-Test stellt sicher, dass die Tabellen nach dem
    ag-grid-Update alle Spalten zeigen und Filter, Sortierung und Klicks
    funktionieren.

- `STORY-036` **Backend: Prozess-Baum liefert Form-Felder auch ohne Einträge**
  - Uid: f4516d7b-c087-489f-bd30-59d1fa7dc0b9.
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-11.
  - Priority: Important.
  - Dependencies: None.
  - Goal: `getTreeByProcessValueId` liefert bei jedem gespeicherten Formular
    (Hauptformular und Eintrag) alle aktiven Form-Felder, auch die ohne
    Einträge; dann mit `child_forms: null` oder `[]`. Der Baum der UI zeigt
    damit leere Unterordner mit 0, ohne etwas aus der Vorlage oder dem
    Formular abzuleiten.
  - Completion criteria: 1. Ein gespeichertes Formular mit einem Form-Feld
    ohne Einträge hat in der Antwort von `getTreeByProcessValueId` dieses
    Feld (`field_id`, `field_label`, `field_type`, `child_form_id`,
    `field_options`) mit `child_forms` als `null` oder leerer Liste.
    2. Felder mit Einträgen bleiben unverändert.
    3. Die UI ist gegen das geänderte Backend geprüft: der Baum zeigt den
    leeren Ordner mit 0 (bei vorläufigen, ungespeicherten Einträgen
    weiterhin keinen).
  - Summary: Nach dem Speichern fehlen im Baum die Ordner für
    Unterformulare ohne Einträge, weil das Backend sie weglässt. Das
    Backend soll sie immer mitliefern.
