# Projekt-Backlog

Aktive Projektarbeit: offen, in Arbeit oder wartet auf eine Entscheidung des
Projektverantwortlichen. Erledigte und abgelehnte Einträge werden nach
`archive.md` verschoben; Notizen und Specs pro Eintrag liegen in `items/<ID>/`.

Format: Claude_Harness-Backlogformat Version 1. Die Regeln stehen im
`todo`-Skill des claude-harness-Plugins (`skills/todo/format.md`).

## Work items

- `EPIC-001` **Modulares Frontend: Core und Plugin-Infrastruktur**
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
  - Notes: `items/EPIC-001/EPIC-001_notes.md`.

- `EPIC-002` **ProcessManager als Plugin**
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
  - Notes: `items/EPIC-002/EPIC-002_notes.md`.

- `EPIC-003` **ProcessBuilder als Plugin**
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

- `EPIC-004` **VariantFilter-Plugin**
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
  - Notes: `items/STORY-005/STORY-005_notes.md`.

- `STORY-006` **Patientendaten als Basis-Plugin, Core bleibt reines Gerüst**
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
  - Notes: `items/STORY-006/STORY-006_notes.md`.

- `TASK-001` **Patienten-Plugin klären und spezifizieren**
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
  - Notes: `items/TASK-001/TASK-001_notes.md`.

- `TASK-012` **Prüfen, ob Log-Fälle vor dem Login fürs Backend relevant sind**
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
  - Notes: `items/TASK-012/TASK-012_notes.md`.

- `EPIC-005` **Backend-Änderungen**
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

- `STORY-009` **Log-Endpunkt für das neue Log-Format erweitern**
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
  - Spec: `items/STORY-009/STORY-009_spec.md`.

- `STORY-010` **Endpunkt zur Prüfung der Verbindung**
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

- `STORY-011` **Einstiegs-URLs für andere Tools**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-001`, `STORY-004`.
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
  - Notes: `items/STORY-011/STORY-011_notes.md`.

- `TASK-020` **Avatar-Menü mit Account, About und Superset**
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`, `TASK-043`.
  - Goal: Die App-Leiste hat ein Avatar-Menü mit Account (Benutzerdaten,
    Abmelden), About (Version und Infos zur App) und einem Link zu Superset,
    wie in `src_old/Views/Basics/Navigation/NavigationBar.tsx`.
  - Completion criteria: Das Menü zeigt den angemeldeten Nutzer und erlaubt
    das Abmelden; About zeigt die Version; der Superset-Link ist erreichbar.
    Ob Superset ein fester Eintrag des Cores (Adresse aus der Config) oder
    ein Plugin-Beitrag in einen Menü-Slot ist, ist entschieden und
    umgesetzt.
  - Summary: Das Benutzermenü oben rechts aus der alten App kommt zurück,
    sobald es eine Anmeldung gibt.
  - Notes: `items/TASK-020/TASK-020_notes.md`.

- `TASK-021` **Selenium für Systemtests einrichten**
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

- `TASK-040` **Zentrale Behandlung von Verbindungsverlust**
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-09.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-036`, `TASK-042`.
  - Goal: Eine zentrale Stelle im Core sammelt die Fehlschläge der
    gemeinsamen Backend-Verbindung und der Log-Ausgabe. Bei einem Ausfall
    prüft sie über den Login-Check (`check()` auf `/isAuthenticated`), ob
    das Backend wirklich nicht antwortet, warnt den Nutzer mit einem Banner,
    erholt sich von selbst und meldet bei dauerhaftem Verlust lokal ab. Sie
    gilt auch beim Start: Antwortet das Backend beim Laden der Seite nicht,
    zeigt die App das Layout mit dem Banner, wiederholt den Login-Check und
    startet von selbst, sobald das Backend antwortet. Die Einordnung eines
    Antwortstatus in „nicht angemeldet“ oder „nicht erreichbar“ steht nur
    noch an einer Stelle im Core, die Log-Ausgabe, Backend-Verbindung und
    Anmeldestelle gemeinsam nutzen (bisher dreifach vorhanden). Zum
    Ausprobieren gibt es vorübergehend eine Dev-Seite mit künstlichem
    Ausfall, die danach wieder entfernt wird.
  - Completion criteria: 1. Einordnung an einer Stelle: Eine Funktion im
    Core ordnet einen Status (oder „keine Antwort“) einer Art zu
    (`unauthorized`: 401 und 407; `unreachable`: keine Antwort,
    Zeitüberschreitung, ab 500; sonst keine). `check()`, die Log-Ausgabe und
    die Backend-Verbindung nutzen sie. Verhalten und bestehende Tests
    bleiben gleich, die Statuscodes 401 und 407 bleiben wie in `src_old`. 2.
    Verbindungstest: `check()` bekommt einen optionalen Abbruch nach einer
    Zeit. Nach einem gemeldeten Fehlschlag `unreachable` ruft die zentrale
    Stelle es sofort und danach im Abstand `retryIntervalSeconds` auf, nie
    parallel. 200 heißt erreichbar (keine Warnung). 401 oder 407 wechselt
    zur Login-Seite. `unreachable` und `unexpected` (keine Antwort,
    Zeitüberschreitung, jeder andere Status) zählen als gescheitert. Weitere
    Fehlschläge während eines laufenden Tests werden nicht einzeln gezählt.
    Anfragen werden nicht wiederholt, die Log-Ausgabe behält ihre eigenen
    Versuche. 3. Warnung: Ab `failuresBeforeWarning` gescheiterten Tests
    (Standard 1) erscheint ein Banner (Warnung, ohne X, ohne Button) mit
    Titel, der Zahl der gescheiterten Versuche und der Zeit bis zur
    Abmeldung. Die Zahl steigt mit jedem gescheiterten Test. Klappt ein
    Test, verschwindet das Banner, und Zähler und Uhr beginnen von vorn.
    Texte in de, en und fr. 4. Abmeldung: Gelingt der Test
    `logoutAfterSeconds` (Standard 300) lang nicht, gezählt ab dem ersten
    gescheiterten Test, meldet die App lokal ab und zeigt auf der
    Login-Seite den Hinweis „Sie wurden abgemeldet, weil die Verbindung zum
    Server verloren ging …“ (Info, mit X). Die Banner der Arbeit sind vorher
    abgeräumt. Nach einem Zeitsprung (zwischen zwei Tests mehr als das
    Doppelte des Abstands, z. B. Ruhezustand) beginnt die Uhr neu. 5.
    Config: Abschnitt `api.connection` mit `failuresBeforeWarning` (Standard
    1), `retryIntervalSeconds` (Standard 5) und `logoutAfterSeconds`
    (Standard 300), alle optional, ganze Zahlen ≥ 1. Schema, Typ, Doku der
    Config und Beispiel-Config sind ergänzt. 6. Startfall: Antwortet das
    Backend beim Start nicht oder unbrauchbar, zeigt die App das Layout mit
    dem Banner (ohne Satz zur Abmeldung), wiederholt den Login-Check im
    Abstand `retryIntervalSeconds` und startet von selbst, sobald er
    antwortet; kein Dialog. `main.tsx` zeigt das Layout schon vor
    `startApp`. Eine fehlende oder ungültige `config.json` bleibt beim
    Dialog „falsch konfiguriert“. 7. Vorübergehende Simulation: Eine
    Dev-Seite `/dev/core/connection` mit den Schaltern „Backend nicht
    erreichbar“ und „Backend antwortet mit Fehler 500“ und einem Knopf
    „Anfrage senden“. Ein Ersatz für `fetch` lässt nur im Dev-Modus Anfragen
    an einen fremden Ursprung scheitern. Sie liegt in einem eigenen Commit
    „temporär“ unter `src/app/dev/`, ändert nichts im Core und ist im
    Produktions-Build nicht enthalten. Der Rückbau per `git revert` bleibt
    offener Punkt, bis er erledigt ist. 8. Nachweis: Vitest für die zentrale
    Stelle mit Fake-Timern und Fake-Backend, die technische Doku
    (`interfaces`, `configuration`, `architecture`) beschreibt
    Verbindungsverlust, Einstellungen und Startfall, und die Hinweise auf
    TASK-040 in `startApp`, `installBackendLogging` und den Techdocs sind
    angepasst.
  - Summary: Fällt die Verbindung zum Backend aus, reagiert die App an einer
    Stelle einheitlich statt an vielen Stellen verschieden.
  - Notes: `items/TASK-040/TASK-040_notes.md`.
  - Spec: `items/TASK-040/TASK-040_spec.md`.

- `TASK-041` **Abhängigkeitsmodell für Basis-Plugins prüfen und festlegen**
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

- `TASK-042` **Banner als Hook im Core**
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-16.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-043`.
  - Goal: Der Core bietet neben den Dialogen (`modals`) eine zweite,
    allgemeine Schnittstelle für Nutzerhinweise: Banner direkt unter der
    App-Leiste des `RootLayout` (TASK-043), in jedem Zustand des Starts. Ein
    Banner zeigt einen beliebigen Text (fertiger Text oder i18n-Schlüssel
    mit Parametern) in frei wählbarer Farbe (Schweregrad), mit optionalem
    Titel und optionalen Buttons, denen Funktionen mitgegeben werden. Es
    blockiert nichts, der Nutzer kann es mit einem X schließen, es kann nach
    einer Zeit verschwinden, und Code kann seinen Text ändern oder es
    schließen (z. B. eine Zahl hochzählen, bis die Verbindung zurück ist).
    Mehrere Banner stehen untereinander, bis zu einer Obergrenze aus der
    App-Config; bei einer Abmeldung räumt der Core alle bisherigen Banner
    ab. Aufruf wie bei den Dialogen: `banners` von überall, auch außerhalb
    von React, `useBanners()` in Komponenten. Erster Nutzer ist die
    Verbindungswarnung in TASK-040.
  - Completion criteria: 1. `banners.show(...)` zeigt unter der App-Leiste
    des `RootLayout` ein Banner und liefert ein Handle. Felder: `severity`
    (`error`, `warning`, `info`, `success`; Standard `info`), `title`
    optional, `message` als Text (fertiger Text oder `{ key, params? }`),
    `actions` optional. Das Handle hat `update(patch)`, das nur die
    genannten Felder ändert, und `close()`, das mehrfach aufrufbar ist.
    `update` nach dem Schließen bewirkt nichts, und ein Handle wirkt nur auf
    sein eigenes Banner. 2. Jeder Button hat `label` (Text) und `onClick`
    (auch asynchron). Nach dem Klick schließt das Banner, außer der Button
    trägt `keepOpen: true`. Der Button ist gesperrt, solange die Funktion
    läuft, und `onClick` bekommt das Handle. Wirft die Funktion oder wird
    ihre Promise abgelehnt, bleibt das Banner stehen und der Fehler geht an
    die zentrale Behandlung unbehandelter Fehler. 3. Ein Banner hat oben
    rechts ein X (`dismissible`, Standard `true`, mit `dismissible: false`
    abgeschaltet). Mit `autoHideMs` verschwindet es nach der Zeit, ohne
    Angabe bleibt es stehen. 4. Mehrere Banner stehen untereinander in
    Eingangsreihenfolge, das älteste oben. Höchstens `banners.maxVisible`
    sind sichtbar (App-Config, ganze Zahl ≥ 1, optional, Standard 20),
    weitere warten und rücken nach, wenn eines schließt; `close()` und
    `update()` wirken auch bei einem wartenden Banner. Schema, Typ, Doku der
    Config und Beispiel-Config sind ergänzt. 5. Der Host steht einmal im
    `RootLayout` und zeigt Banner damit in jedem Zustand des Starts
    (angemeldet, Login-Seite, gestoppter Start). `banners` ist ohne React
    aufrufbar, `useBanners()` liefert in Komponenten dasselbe Objekt, und
    für Tests gibt es wie bei den Dialogen ein unabhängiges Objekt. 6.
    Wechselt die Anmeldestelle zu „nicht angemeldet“ (Abmeldung während der
    Arbeit nach 401/407), räumt der Core alle bisherigen Banner ab, bevor
    danach neue angefordert werden (z. B. der Hinweis zur Abmeldung aus
    TASK-040); dafür gibt es `banners.clear()`. 7. Die Elemente tragen
    Test-IDs des Cores, und die Texte des Cores gibt es in de, en und fr. 8.
    Nachweis mit Vitest, auch im `RootLayout`. Die technische Doku
    (`interfaces`, `configuration`) beschreibt die Schnittstelle und die
    Einstellung.
  - Summary: Die App bekommt einen allgemeinen Hinweisstreifen unter der
    Kopfleiste für weniger wichtige Hinweise, die nichts blockieren und von
    selbst verschwinden können, z. B. „Verbindung unterbrochen“. Er kann
    Knöpfe mit Funktionen tragen und sich im Betrieb ändern.
  - Notes: `items/TASK-042/TASK-042_notes.md`.

- `TASK-043` **Gemeinsamer Kopfbereich für App-Rahmen und Login-Seite**
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-10-16.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Kopfbereich der App (Logo, Tabs, Schalter für Sprache und
    Farbschema, Platz für das Benutzermenü) wird eine gemeinsame Komponente
    des Cores, die der App-Rahmen (`AppFrame`) und die Login-Seite
    (`LoginPage`) beide nutzen, sodass er wie in `src_old` auch ohne
    Anmeldung sichtbar bleibt. Ohne Anmeldung gibt es keine Tabs (keine
    Routen und kein Plugin-Code vor dem Login, Regel 3.5); die übrigen
    Elemente bleiben erreichbar. Das Verhalten der App ändert sich dabei
    nicht. Auf dem gemeinsamen Kopfbereich bauen TASK-042 (Banner-Host
    darunter) und TASK-020 (Avatar-Menü) auf.
  - Completion criteria: 1. `AppFrame`, `LoginPage` und der gestoppte Start
    bauen auf demselben `RootLayout` des Cores auf: äußerer Behälter
    (`core.root-layout`), App-Leiste (`core.app-bar`) mit Logo, Schaltern
    für Sprache und Farbschema und einem Platz am rechten Ende, und
    Inhaltsbereich (`core.main`), der seine Inhalte als `children` bekommt.
    Beim Login zeigt der Inhaltsbereich Satz und Anmelden-Button
    (`core.login-page`); in der angemeldeten App zeigt er den Router-Teil,
    die Leiste dazu Tabs und Abmelden-Knopf; beim gestoppten Start bleibt er
    leer, der Dialog erscheint darüber. Eine Komponente `StartedView` in
    `src/app` rendert die drei Zustände für `main.tsx` und die Tests. 2.
    `RootLayout` braucht weder Router noch Plugin-Registry, damit es vor dem
    Login funktioniert; Tabs, Abmelden-Knopf und Inhalt kommen von außen
    herein. 3. Sprache und Farbschema sind in allen Zuständen umschaltbar
    wie bisher. 4. Die vorhandenen Tests von `AppFrame`, `LoginPage` und
    `AuthGuard` laufen ohne Änderung ihrer Erwartungen. Angepasst sind nur
    die Aussagen, die bisher aus dem Fehlen von `core.root-layout` auf
    „nicht angemeldet“ oder „gestoppt“ schlossen; sie prüfen nun, dass
    `core.tab-bar` fehlt, beim gestoppten Start zusätzlich, dass das
    RootLayout da ist. `tsc` und `eslint` laufen fehlerfrei. 5. Die
    technische Doku (`architecture`, `interfaces`) beschreibt das gemeinsame
    Layout in allen Zuständen.
  - Summary: Die Kopfleiste der App wird für den angemeldeten und den
    abgemeldeten Zustand aus einer gemeinsamen Komponente gebaut. So bleibt
    sie wie in der alten App auch auf der Anmeldeseite sichtbar, und Banner
    und Avatar-Menü bekommen einen festen Platz.
  - Notes: `items/TASK-043/TASK-043_notes.md`.

- `EPIC-007` **Später und im Blick**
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
