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
  - Summary: Die bisherige Prozessverwaltung (Prozess-Übersicht,
    Prozessliste, Formular-Stepper, Unterformulare) wird als erstes großes
    Plugin im neuen Aufbau umgesetzt. Die Formular-Engine wird vorher
    gesondert geplant.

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

- `TASK-021` **Selenium für Systemtests einrichten**
  - Uid: 20724f17-8120-490c-b4b5-40ba70ccb552.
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

- `TASK-020` **Avatar-Menü mit Account, About und Superset**
  - Uid: 224fd837-7cff-4a96-a9d7-4d10cbbdf318.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`, `TASK-043`.
  - Goal: Die App-Leiste hat ein Menü hinter dem DNA-Ball, wie in
    `src_old/Views/Basics/Navigation/NavigationBar.tsx`. Es ist ein
    Grundgerüst des Cores und zeigt nur Core-Funktionen. Vor der Anmeldung
    sind das Anmelden und die Version (Frontend und Backend). Nach der
    Anmeldung kommen Account (vorerst nur Abmelden) und ein Link zu Superset
    dazu. Das Menü ist aus einer Liste von Einträgen gebaut, damit Plugins
    sich später einhängen können.
  - Completion criteria: 1. Ein Klick auf den DNA-Ball öffnet das Menü,
    angemeldet wie abgemeldet. Der Knopf hat eine Beschriftung für
    Screenreader. 2. Vor der Anmeldung zeigt das Menü „Anmelden“ und die
    Version von Frontend und Backend. Die Backend-Version fragt der Core
    selbst über `/version` ab. 3. Nach der Anmeldung zeigt es Abmelden, die
    Version und den Superset-Link (Adresse aus der Config). Der Knopf
    „Abmelden“ ist aus der App-Leiste verschwunden. 4. Account enthält
    vorerst nur Abmelden. Die Nutzerdaten (Format noch offen) kommen mit der
    Backend-Änderung unter EPIC-005 und werden dann umgesetzt. 5. Das Menü
    rendert seine Einträge aus einer Liste mit Name, Titel und Aktion; ihre
    Test-Ids enthalten Besitzer und Name (`core.menu-item.core.<name>`),
    sodass Einträge von Plugins ohne Umbau dazukommen können.
  - Summary: Das Benutzermenü oben rechts aus der alten App kommt zurück,
    sobald es eine Anmeldung gibt.

- `STORY-006` **Patientendaten als Basis-Plugin, Core bleibt reines Gerüst**
  - Uid: 284c25ac-46f8-4c96-af13-b510c4c83213.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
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

- `TASK-001` **Patienten-Plugin klären und spezifizieren**
  - Uid: 385b7258-5f31-474f-8aef-40ec482849bd.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Festlegen, welche Patientendaten das Patienten-Plugin hält, wie
    sie geladen werden und wie andere Plugins den aktuellen Patienten
    auswählen und lesen; das Ergebnis ist die Spec von `STORY-006`. Der Core
    bekommt dafür keine Fachlogik.
  - Completion criteria: Die Spec von `STORY-006` liegt vor und ist vom
    Projektverantwortlichen freigegeben.
  - Summary: Es wird festgelegt, welche Patientendaten das Patienten-Plugin
    hält und wie andere Plugins den aktuellen Patienten wählen und lesen.

- `TASK-041` **Abhängigkeitsmodell für Basis-Plugins prüfen und festlegen**
  - Uid: 4e44f01e-d22f-4cbd-a069-5b3813b2d50a.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-09.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Prüfen, ob `requires` samt Regeln 1.2, 3.4 und 5.3 ein zentrales
    Basis-Plugin wie `patient` trägt, das fast alle anderen Plugins
    brauchen, und falls nicht, festlegen, wie das Modell erweitert wird (z.
    B. Stufen oder Ränge für Plugins, optionale Abhängigkeit, Verhalten beim
    Ausfall des Basis-Plugins). Das Ergebnis geht als Vorschlag an den
    Projektverantwortlichen; Regeländerungen brauchen dessen Freigabe.
  - Completion criteria: Ein Vorschlag liegt vor, der die offenen Fragen aus
    den Notizen von `STORY-006` beantwortet, mit Beispiel je Entscheidung;
    der Projektverantwortliche hat ihn freigegeben. Die nötigen Änderungen
    an den Architekturregeln und der Registry sind benannt (Umsetzung als
    eigene Tasks).
  - Summary: Es wird geprüft, ob die bestehenden Abhängigkeiten zwischen
    Plugins ein zentrales Patienten-Plugin tragen, auf das fast alle anderen
    aufbauen, oder was dafür ergänzt werden muss.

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

- `STORY-005` **Store, API und Auth im Core**
  - Uid: 76634252-05df-429d-814c-d288fbaa932a.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: In progress.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`, `TASK-002`.
  - Goal: Plugins bringen eigene Store-Slices und eine eigene API mit (unter
    ihrer Plugin-ID); der Core stellt den Store, die gemeinsame Verbindung
    zum Backend mit Behandlung von 401/407 und den Login über Keycloak
    bereit.
  - Completion criteria: Ein Beispiel-Plugin nutzt eigenen State und einen
    eigenen Endpunkt; ist es inaktiv, fehlt sein Slice im Store; eine
    401-Antwort leitet auf den Login um; Login und Logout funktionieren wie
    in `src_old`.
  - Summary: Store, API-Anbindung und Anmeldung werden in den Core gebracht.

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

- `TASK-012` **Prüfen, ob Log-Fälle vor dem Login fürs Backend relevant sind**
  - Uid: a4676e98-512e-45b0-9719-840e930ac4cc.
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
