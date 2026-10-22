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

- `STORY-003` **Plugin-Registry und Aktivierung per Config**
  - Uid: 45498803-8d3b-423c-a604-33dce274f84d.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`, `TASK-002`.
  - Goal: Der Core lädt die App-Config beim Start, prüft sie per
    JSON-Schema, kennt eine Plugin-Definition, liest daraus die aktiven
    Plugins, löst `requires` auf, lädt aktive Plugins per dynamischem Import
    und bindet ihre i18n-Ressourcen ein; die Quelle der Config ist
    austauschbar (Schnittstelle mit einer Implementierung). Plugin-Settings
    (`plugins.<id>.settings`) kommen erst mit dem ersten Plugin, das sie
    braucht.
  - Completion criteria: Ein Beispiel-Plugin ohne Fachlogik lässt sich per
    Config an- und abschalten; ein Plugin mit inaktivem `requires` bleibt
    inaktiv; eine ungültige Config wird beim Start mit klarer Meldung
    abgelehnt; der Code inaktiver Plugins wird nicht geladen; ein aktives
    Plugin zeigt Texte aus seinen eigenen i18n-Ressourcen; die ESLint-Regel
    `architecture/boundaries` erlaubt Imports in ein Plugin, das in
    `requires` der Plugin-Definition steht, und meldet alle anderen
    Plugin-zu-Plugin-Imports.
  - Summary: Der Kern kann Plugins anhand einer Konfiguration ein- und
    ausschalten und prüft diese Konfiguration beim Start.

- `TASK-056` **Features pro Plugin: Konzept klären und spezifizieren**
  - Uid: 97b56bc5-ed26-4120-80c5-7ae68c4c25fa.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Ein Plugin kann einzeln abschaltbare Features deklarieren. Die
    Konfiguration entscheidet, welche aktiv sind. Beiträge (Routen,
    Slot-Einträge) inaktiver Features werden nicht registriert, einzelne
    Komponenten fragen den Zustand über einen Hook ab. Das Konzept ist
    geklärt, als Spec festgehalten und in die Architekturregeln (3 und 6)
    eingearbeitet.
  - Completion criteria: 1. Die Spec beschreibt Feature-Liste im Manifest,
    Konfiguration unter plugins.<id>.features, Verhalten ohne Angabe (alle
    an), Fehlerfall bei unbekanntem Feature.
    2. Die Spec beschreibt, wie Beiträge an ein Feature gebunden werden und
    wie Komponenten den Zustand abfragen (Hook).
    3. Die Architekturregeln 3 und 6 sind um Features ergänzt.
    4. Folge-Tasks für die Umsetzung sind angelegt.
  - Summary: Plugins sollen Teile von sich (z. B. Einträge machen,
    Übersichtstabelle) als einzeln schaltbare Features anbieten. Eine
    Konfiguration legt fest, welche an sind; abgeschaltete Teile erscheinen
    weder in der Sidebar noch sind sie per URL aufrufbar.

- `TASK-060` **Hook useFeature im Core**
  - Uid: 43773eef-2ca6-4274-94da-8f0f58de41e6.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-058`.
  - Goal: Komponenten fragen über einen Hook, ob ein Feature ihres eigenen
    Plugins aktiv ist. Spec: TASK-056 (Features pro Plugin).
  - Completion criteria: 1. Der Hook liefert für ein Feature des eigenen
    Plugins, ob es aktiv ist.
    2. Der Hook ist nur für das eigene Plugin gedacht und in der Public API
    des Core dokumentiert.
    3. Unit-Tests vorhanden.
  - Summary: Einzelne Teile einer Seite, etwa ein Button, lassen sich per
    Feature ausblenden.

- `TASK-057` **Features im Manifest- und Config-Schema**
  - Uid: 45858519-88e5-47b9-9101-5c74a308b988.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Manifest und Config kennen Features. Spec: TASK-056 (Features pro
    Plugin).
  - Completion criteria: 1. Das Manifest-Schema erlaubt die Liste features
    (kebab-case, eindeutig im Plugin).
    2. Das Config-Schema erlaubt unter plugins.<id> die Map features (Id zu
    boolean).
    3. Unit-Tests decken gültige und ungültige Eingaben ab.
  - Summary: Das Manifest eines Plugins kann Features auflisten, die Config
    kann sie einzeln ein- und ausschalten.

- `TASK-058` **Auflösung der aktiven Features mit Fehlerfällen**
  - Uid: 7cf64037-d728-4740-b04c-ae649003b692.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-057`.
  - Goal: Eine Funktion im Core wertet Config und Manifest aus und liefert
    pro Plugin die aktiven Features. Spec: TASK-056 (Features pro Plugin).
  - Completion criteria: 1. Nicht mit true eingetragene Features sind aus,
    auch ohne features-Schlüssel.
    2. Unbekannte Einträge gelten als false und werden als Befund geliefert,
    ohne dass App oder Plugin stoppen.
    3. Deklarierte, nicht eingetragene Features werden als Befund geliefert.
    4. Unit-Tests decken alle Fälle ab; nur diese Funktion kennt das
    Config-Format.
  - Summary: Eine zentrale Stelle entscheidet, welche Features an sind;
    Tippfehler schalten nichts versehentlich an.

- `TASK-059` **Registry filtert Beiträge nach Feature, Startseitenregel**
  - Uid: a1e66942-0a95-493b-abd7-71b4edb2a53d.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-058`.
  - Goal: Route- und Slot-Beiträge können ein feature nennen; inaktive
    werden nicht registriert. Spec: TASK-056 (Features pro Plugin).
  - Completion criteria: 1. Ein Beitrag eines inaktiven Features erscheint
    weder in Sidebar noch Slot und ist per URL nicht erreichbar.
    2. Die Startseite eines Plugins ist die erste aktive Unterseite.
    3. Ein Tab, dessen Seite zu einem inaktiven Feature gehört, entfällt;
    ein Tab mit Sidebar bleibt auch ohne verbleibende Einträge und zeigt den
    Hinweis (Fehlkonfiguration soll auffallen).
    4. Unit- und Integrationstests decken die Fälle ab.
  - Summary: Abgeschaltete Features verschwinden aus Navigation und URL; die
    Startseite passt sich an.

- `TASK-061` **Warnungen zu Features: Banner und Log ans Backend**
  - Uid: 261d55f5-e216-4e7a-a5d6-0e08177e286d.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-058`.
  - Goal: Befunde der Auflösung werden gemeldet. Spec: TASK-056 (Features
    pro Plugin).
  - Completion criteria: 1. Unbekannte Einträge zeigen einen Banner als
    Zustand (mit dem Namen des Eintrags), der endet, wenn die Config
    korrigiert ist, und gehen ans Backend-Log.
    2. Deklarierte, nicht eingetragene Features gehen nur ans Backend-Log,
    ohne Banner.
    3. Banner folgt Architekturregel 10; Tests vorhanden.
  - Summary: Tippfehler in der Feature-Config fallen auf: sichtbar in der
    App und im Backend-Log.

- `TASK-062` **ProcessManager-Teile als Features anbieten**
  - Uid: 7b3ac2ec-fd75-404a-88d1-99457b79c616.
  - Type: Task.
  - Parent: `EPIC-002`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Einträge machen und Prozessübersicht-Tabelle des ProcessManagers
    sind einzeln schaltbare Features. Erst umsetzbar, wenn das Plugin
    existiert und die Feature-Tasks aus STORY-003 fertig sind. Welche Teile
    Feature oder Plugin sind, entscheidet der Owner. Spec: TASK-056
    (Features pro Plugin).
  - Completion criteria: 1. Das Manifest des ProcessManagers deklariert die
    Features.
    2. Seine Beiträge nennen das passende Feature.
    3. Mit ausgeschalteter Tabelle fehlt der Sidebar-Eintrag und die Seite
    ist nicht aufrufbar.
  - Summary: Der ProcessManager wird der erste Nutzer der Feature-Schalter.

- `STORY-014` **Unterformulare: Einträge anlegen, kopieren und beschriften**
  - Uid: 8a9a60f3-0fbd-49fa-ae60-7fddfa375dbd.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `STORY-013`.
  - Goal: Unterformulare funktionieren wie in `src_old`, aber über die
    Baum-Navigation aus STORY-013: neue Einträge anlegen (Felder mit einem
    oder mehreren Einträgen), Einträge kopieren und Einträge mit Werten aus
    ihren Feldern beschriften.
  - Completion criteria: 1. In einem Unterformular-Feld lässt sich ein neuer
    Eintrag anlegen; bei „nur ein Eintrag“ höchstens einer.
    2. Ein neuer, noch nicht gespeicherter Eintrag steht als ungespeichert
    markierter Knoten im Baum und verschwindet beim Abbrechen.
    3. Nach dem Speichern steht der Eintrag im neu gezogenen Baum, die
    Ansicht bleibt bei ihm.
    4. Ein Eintrag lässt sich kopieren.
    5. Ist die Option „Beschriftung aus Feldwerten“ gesetzt, zeigt der Baum
    die gewählten Feldwerte statt Label und Datum.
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
  - Completion criteria: 1. Die Sidebar von `patient.overview` hat einen
    Eintrag „Prozesse“; ohne Patient zeigt er die Meldung von
    `RequirePatient`.
    2. Die Prozesse des Patienten erscheinen, die neuesten oben; ein neuer
    Prozess lässt sich aus einer Vorlage anlegen.
    3. Gewählter Prozess und gewählter Knoten stehen in der URL und
    überleben ein Neuladen.
    4. Der Baum zeigt alle Formulare und Unterformular-Einträge mit Labels;
    ein Klick springt zum Knoten und lädt seine Daten.
    5. Alle Feldtypen aus `src_old` (Text, Ganzzahl, Kommazahl, Datum,
    Datum+Zeit, Auswahl, Ja/Nein) lassen sich ausfüllen, mit Regex-Sperre,
    Höchstdatum und Ja/Nein-Voreinstellung.
    6. Speichern prüft Pflichtfelder, Regex und eindeutige Werte und zeigt
    Fehler in einem Dialog; beim Verlassen ungespeicherter Änderungen kommt
    eine Warnung.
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
  - Status: Open.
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

- `TASK-067` **Baum-Navigation und Anzeige eines Knotens**
  - Uid: 00a2d4b5-9a97-4e98-9f00-cfb3d746448d.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-065`, `TASK-066`.
  - Goal: Neben der Prozessliste zeigt der Viewer das Gerippe des gewählten
    Prozesses als Baum. Ein Klick springt zu einem Knoten, lädt dessen
    Formular und zeigt es mit `FormView` an. Der gewählte Knoten steht in
    der URL. Ein leerer Knoten (ohne `form_value_id`) wird aus der Vorlage
    als leeres Formular angelegt.
  - Completion criteria: 1. Der Baum zeigt alle Formulare und
    Unterformular-Einträge mit Labels und markiert den gewählten Knoten.
    2. Ein Klick lädt das Formular des Knotens und zeigt es an; Eingaben
    ändern es.
    3. Der gewählte Knoten steht in der URL und ist nach einem Neuladen noch
    gewählt.
    4. Ohne gewählten Knoten öffnet sich wie bisher das zuletzt benutzte
    aktive Formular oder das erste aktive.
    5. Tests für Navigation, Laden und URL; Test-IDs nach Regel 7.
  - Summary: Im Vorgang über den Baum herumspringen und Formulare sehen.

- `TASK-065` **`FormView`, Feldtyp-Register und Feldkomponenten**
  - Uid: 48715231-17c2-4c2b-9988-9863c0567243.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-064`.
  - Goal: `FormView` zeigt ein Formular mit allen Feldtypen aus `src_old`
    an. Sie bekommt `form` und `setForm` per Props, nutzt standardmäßig
    `replaceFieldValue` und nimmt optional eine eigene reine Umrechnung; die
    Feldkomponente wird über ein Register (Lookup-Tabelle) gewählt. Sie ist
    über die öffentliche API des Plugins exportiert. Dabei wird bewertet, ob
    gemeinsame Bausteine nach `src/shared` gehören (aus TASK-050).
  - Completion criteria: 1. Text, Ganzzahl, Kommazahl, Datum (mit
    Höchstdatum), Datum+Zeit, Auswahl und Ja/Nein lassen sich in `FormView`
    ausfüllen; Pflichtfelder sind markiert, ungültige Felder zeigen einen
    Fehler.
    2. Jede Eingabe läuft über die Umrechnung und `setForm`; eine eigene
    Umrechnung ersetzt den Standard.
    3. `FormView` kennt weder Store noch Backend; Werte für eindeutige
    Felder kommen über eine optionale Funktion vom Aufrufer.
    4. Ein neuer Feldtyp braucht nur einen Register-Eintrag.
    5. Komponententests je Feldtyp und für das Austauschen der Umrechnung;
    Test-IDs nach Regel 7.
    6. Die Bewertung zu `src/shared` ist dem Owner vorgelegt und
    entschieden.
  - Summary: Die Eingabefelder als ein Baustein, den auch andere Plugins
    nutzen können.

- `TASK-063` **Plugin-Gerüst, Prozessliste und Vorlagenauswahl**
  - Uid: 58867f1f-1d05-4a78-842d-cf23b35ab5ed.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Plugin `process-manager` (requires `patient`) existiert mit
    eigener API auf der Core-Verbindung und dem Sidebar-Eintrag „Prozesse“
    in `patient.overview`. Es zeigt die Prozesse des aktuellen Patienten,
    legt einen neuen Prozess aus einer Vorlage an (neue `process_value_id`
    im Frontend, `isNew` nur beim ersten Speichern) und hält den gewählten
    Prozess in der URL.
  - Completion criteria: 1. Plugin mit `plugin.json` (requires `patient`),
    Definition, API und Texten in de, en, fr; die App läuft mit
    abgeschaltetem Plugin weiter.
    2. Der Eintrag „Prozesse“ erscheint in der Sidebar und zeigt ohne
    Patient die Meldung von `RequirePatient`.
    3. Die Prozesse des Patienten erscheinen, die neuesten oben; ein
    Patientenwechsel zeigt die Prozesse des neuen Patienten.
    4. Über die Vorlagenauswahl lässt sich ein neuer Prozess anlegen; die
    Vorlagenauswahl ist auch für die Prozessübersicht nutzbar.
    5. Der gewählte Prozess steht in der URL und ist nach einem Neuladen
    noch gewählt.
    6. Tests für Liste, Auswahl und URL; Test-IDs nach Regel 7.
  - Summary: Vorgänge eines Patienten sehen, auswählen und neu anlegen.

- `TASK-066` **Gerippe eines Prozesses und Baum-Modell**
  - Uid: 589cabc9-fc14-4a99-a65a-5e30306ccf7a.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-063`.
  - Goal: Eine Funktion liefert das Gerippe eines Prozesses als festen Typ
    `ProcessTree` (Formulare und Unterformular-Einträge, beliebig tief, nur
    Labels und IDs). Vorerst baut sie es aus den bestehenden Endpunkten
    (Prozess, Formulare, Unterformulare) zusammen; für einen neuen Prozess
    aus der Vorlage mit leeren Formularen. Dazu reine Funktionen auf dem
    Baum (Knoten finden über ID oder bei Hauptformularen über `form_id`).
    Test zuerst.
  - Completion criteria: 1. `ProcessTree` ist als Typ festgelegt und
    dokumentiert, damit das Backend-Team ihn als Vorlage für den Endpunkt
    nutzen kann.
    2. Die Funktion liefert für einen gespeicherten Prozess den
    vollständigen Baum, für eine Vorlage einen Baum mit Formularen ohne
    `form_value_id`.
    3. Knoten lassen sich über `form_value_id` und Hauptformulare über
    `form_id` finden.
    4. Vitest-Tests für Zusammenbau (mit Testdaten statt Backend) und
    Baum-Funktionen, vor dem Code geschrieben.
    5. Das Innere der Funktion ist austauschbar, ohne dass Aufrufer sich
    ändern.
  - Summary: Den Bauplan eines Vorgangs ermitteln, ohne die Daten zu laden.

- `TASK-069` **Eindeutige Feldwerte**
  - Uid: 8874c9eb-46b5-4772-b330-6d6c17cc64d1.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-068`.
  - Goal: Felder mit der Option „eindeutiger Wert“ holen sich die schon
    vergebenen Werte vom Backend (Feld-Erweiterungen) und melden einen
    doppelten Wert als Fehler, beim Eingeben und beim Speichern. Der
    ProcessManager reicht die Werte über die optionale Funktion an
    `FormView`.
  - Completion criteria: 1. Beim Fokussieren eines solchen Felds werden die
    vergebenen Werte einmal geladen.
    2. Ein schon vergebener Wert markiert das Feld als fehlerhaft und
    verhindert das Speichern.
    3. Nach dem Speichern werden die geladenen Werte verworfen, damit der
    eigene Wert nicht als doppelt gilt.
    4. Tests für Laden, Fehleranzeige und Speichern.
  - Summary: Verhindern, dass ein Wert doppelt vergeben wird.

- `TASK-064` **Kern der Formular-Engine: Modell, Validierung, Umrechnung von Eingaben**
  - Uid: a176be1e-bd3f-4b3b-81c4-20f23ae00708.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die reine Logik der Formular-Engine ohne Oberfläche: Typen für
    Prozess, Formular und Feld (ohne `RegExp` im State), die
    Standard-Umrechnung `replaceFieldValue` (Wert ersetzen, Regex-Sperre,
    leer wird `null`), die Ja/Nein-Voreinstellung und die Validierung
    (Pflichtfeld, Regex, eindeutige Werte). Test zuerst.
  - Completion criteria: 1. `replaceFieldValue(form, field, value)` liefert
    ein neues Formular und lässt das alte unverändert; gesperrte Eingaben
    ändern nichts, leere werden `null`.
    2. Die Ja/Nein-Voreinstellung setzt Werte nur bei leeren Ja/Nein-Feldern
    und nur bei eindeutiger Option.
    3. Die Validierung meldet je Formular gültig/ungültig und die Labels der
    fehlerhaften Felder für Pflicht, Regex und eindeutige Werte.
    4. Alles ist mit Vitest abgedeckt; die Tests wurden vor dem Code
    geschrieben.
    5. Kein Store, kein Backend, keine Komponenten.
  - Summary: Die Regeln der Formulare, ohne Oberfläche und gut testbar.

- `TASK-068` **Speichern, Validierungsdialog und Schutz vor Datenverlust**
  - Uid: f5e1568d-e39f-4708-8bc6-ce5d8ee23289.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-067`, `TASK-074`.
  - Goal: Ein Formular lässt sich speichern: vorher Validierung mit
    Fehlerliste im Dialog, danach Markierung als gespeichert. Wer
    ungespeicherte Änderungen verlässt (anderer Knoten, Prozess, Seite),
    wird über `core/unsavedChanges` gewarnt. Entsteht beim Speichern ein
    neues Formular, wird der Baum neu gezogen und die Ansicht bleibt beim
    Knoten (Unterformular über seine ID, Hauptformular über `form_id`).
  - Completion criteria: 1. Speichern validiert; Fehler erscheinen als Liste
    in einem Dialog und es wird nicht gespeichert.
    2. Backend-Fehler beim Speichern erscheinen als Dialog; Erfolg gilt nur,
    wenn das Backend keinen Fehler meldet.
    3. Baum und Formular zeigen, ob gespeichert ist.
    4. Verlassen mit ungespeicherten Änderungen fragt nach; Abbrechen bleibt
    beim Formular.
    5. Nach dem ersten Speichern eines Formulars aus der Vorlage steht es
    mit `form_value_id` im neu gezogenen Baum und bleibt gewählt.
    6. Tests für Speichern, Validierung, Warnung und Position nach dem
    Neuziehen.
  - Summary: Formulare sichern, ohne den Platz im Vorgang zu verlieren.

- `TASK-071` **Unterformular-Einträge kopieren und mit Feldwerten beschriften**
  - Uid: 5467b3e2-9a89-452d-a25f-6267dde60471.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-070`.
  - Goal: Ein Unterformular-Eintrag lässt sich kopieren (neue
    `form_value_id`, eigene Unterformulare der Kopie leer). Ist die Option
    „Beschriftung aus Feldwerten“ gesetzt, zeigt der Baum statt Label und
    Datum die gewählten Feldwerte des Eintrags.
  - Completion criteria: 1. Kopieren legt einen neuen, ungespeicherten
    Eintrag mit den Werten des Originals an; seine Unterformular-Felder sind
    leer.
    2. Mit der Option „Beschriftung aus Feldwerten“ zeigt der Baum die
    gewählten Werte in Feldreihenfolge, verbunden mit „ - “; ohne sie Label
    und Datum.
    3. Tests für Kopieren und Beschriftung.
  - Summary: Einträge kopieren und an ihren Werten erkennen.

- `TASK-072` **Prozessübersicht: Tabelle mit Spalten je Feld**
  - Uid: 94f37a8d-9570-4bac-9f31-c10d9e83a64c.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Ein zweiter Sidebar-Eintrag „Prozessübersicht“ in
    `patient.overview` zeigt nach Wahl einer Vorlage eine Tabelle aller
    Patienten mit diesem Prozess: Patientenspalten und je Feld eine Spalte,
    gefiltert und geblättert über das Backend. Die geteilte Tabelle in
    `src/shared` wird um feste Zusatzparameter (`pid=<process_id>`)
    erweitert.
  - Completion criteria: 1. Der Eintrag „Prozessübersicht“ erscheint in der
    Sidebar.
    2. Nach Wahl einer Vorlage zeigt die Tabelle die Patienten mit diesem
    Prozess, Patientenspalten und je Feld eine Spalte passend zum Feldtyp.
    3. Filtern und Blättern laufen über das Backend; die Anfrage trägt den
    festen Parameter `pid`.
    4. Die geteilte Tabelle kann feste Zusatzparameter, ohne dass sich die
    Patiententabelle ändert.
    5. Tests für Spaltenaufbau und Zusatzparameter; Test-IDs nach Regel 7.
  - Summary: Alle Patienten eines Vorgangstyps als Tabelle.

- `TASK-070` **Neue Unterformular-Einträge anlegen**
  - Uid: b311cda3-46dd-4c40-a1fd-ef8291de0ce9.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: In einem Unterformular-Feld lässt sich ein neuer Eintrag anlegen,
    bei Feldern mit „nur ein Eintrag“ höchstens einer. Der neue Eintrag
    bekommt seine `form_value_id` im Frontend, steht bis zum Speichern als
    ungespeicherter Knoten im Baum und bleibt nach dem Speichern und
    Neuziehen des Baums gewählt. Dabei wird geklärt, wie das
    Unterformular-Feld im Formular aussieht, wenn der Baum navigiert.
  - Completion criteria: 1. Ein neuer Eintrag lässt sich anlegen; bei „nur
    ein Eintrag“ ist das nur möglich, solange keiner existiert.
    2. Der neue Eintrag steht als ungespeichert markierter Knoten im Baum
    und verschwindet beim Abbrechen.
    3. Nach dem Speichern steht er im neu gezogenen Baum und bleibt gewählt.
    4. Das Aussehen des Unterformular-Felds im Formular ist mit dem Owner
    geklärt und umgesetzt.
    5. Tests für Anlegen, Abbrechen und Speichern; Test-IDs nach Regel 7.
  - Summary: Neue Formulare in Formularen anlegen.

- `TASK-073` **Prozessübersicht: Formulare ausblenden und Patient wählen**
  - Uid: e79e3051-9e12-48d9-8fb8-0454515e95b1.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-072`.
  - Goal: In der Prozessübersicht lassen sich die Spalten einzelner
    Formulare ein- und ausblenden. Ein Klick auf eine Zeile wählt den
    Patienten über die öffentliche API von `patient`.
  - Completion criteria: 1. Je Formular lässt sich seine Spaltengruppe ein-
    und ausblenden.
    2. Ein Klick auf eine Zeile wählt den Patienten (PIZ in der URL über
    `usePatientActions`).
    3. Tests für Ausblenden und Patientenwahl.
  - Summary: Die Tabelle eingrenzen und von dort zum Patienten springen.

- `TASK-074` **Schutz vor Datenverlust auch bei reinen Query-Wechseln**
  - Uid: 50f86a29-44da-430b-be37-0884c0948bc2.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Core-Schutz vor Datenverlust (TASK-054) hält auf Wunsch der
    meldenden Seite auch Wechsel an, bei denen sich nur die Query ändert:
    Patientenwechsel über das Patientenfeld (`piz`), Ansichts-Parameter
    einer Seite (z. B. `process`, `form` des ProcessManagers) und der
    Zurück-Knopf des Browsers innerhalb einer Seite. Erster Nutzer ist der
    ProcessManager (STORY-013, TASK-068); entschieden in den Notizen von
    STORY-013 (2026-10-22).
  - Completion criteria: 1. `useUnsavedChanges(isDirty, options)` nimmt eine
    Option an (z. B. `scope: "query"`), mit der die Meldung auch reine
    Query-Wechsel anhält; ohne sie bleibt das Verhalten wie heute (nur
    Pfadwechsel).
    2. Bei einer solchen Meldung fragt der Core-Dialog vor jedem Wechsel der
    Adresse, auch beim Patientenwechsel und beim Zurück-Knopf; „Weiter
    bearbeiten“ lässt Adresse und Eingaben unverändert.
    3. Eine Seite kann ihre Meldung zurücknehmen und dann selbst navigieren,
    ohne dass ein zweites Mal gefragt wird.
    4. Mehrere Meldungen mit und ohne Option ergeben weiterhin eine einzige
    Rückfrage.
    5. Tests für Query-Wechsel, Zurück-Knopf, Zurücknehmen und das
    unveränderte Verhalten ohne Option.
    6. `docs/techdocs/interfaces.md` (Abschnitt „Ungespeicherte Änderungen“)
    beschreibt die Option; die dort genannte Lücke ist aktualisiert.
  - Summary: Der Schutz vor verlorenen Eingaben greift auch, wenn sich nur
    die Adresszeile hinter dem Fragezeichen ändert, etwa beim
    Patientenwechsel oder bei Zurück.
