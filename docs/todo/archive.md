# Project Backlog Archive

Completed and rejected work items, moved unchanged from `TODO.md` after the
project owner's decision.

Format: Claude_Harness backlog format version 3. The rules are defined in
`docs/techdocs/interfaces.md` of the ToDo Viewer.

## Work items

- `EPIC-002` **ProcessManager als Plugin**
  - Uid: 03daf93b-d309-4aa9-aefe-60308b930d65.
  - Type: Epic.
  - Status: Completed.
  - Created: 2026-09-28.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-15.

- `STORY-009` **Log-Einträge an den bestehenden Log-Endpunkt anpassen**
  - Uid: e3cf779b-b7f5-4c61-aafc-e65603337bb6.
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Priority: Urgent.
  - Dependencies: None.
  - Goal: Das Frontend schickt seine Log-Einträge im bestehenden Format
    `LogFromUx` an den unveränderten Endpunkt `persistLogFromUi`; neue
    Angaben (Fehler-ID, Fehler, optional `data`) stehen in `logObject`, nur
    was zur Fehlersuche nötig ist. Format und optionaler Wunsch ans
    Backend-Team in der Spec dieser Story.
  - Completion criteria: 1. Das Frontend sendet Einträge im Format der Spec an
    `persistLogFromUi`; das Backend bleibt unverändert. 2. Ein Eintrag steht
    in `userinterface.log` und ist über seine Fehler-ID auffindbar
    (Funktionstest gegen das echte Backend). 3. Der optionale Wunsch ans
    Backend-Team (Klarname, Farbcodes, Aufbewahrung) ist in der Spec
    beschrieben.
  - Summary: Statt das Backend zu ändern, schickt die Oberfläche ihre
    Log-Meldungen im bisherigen Format, schlank und mit Fehler-ID.
  - Resolution: Vom Projektinhaber am 2026-12-04 abgeschlossen, ohne dass die
    Kriterien 2 und 3 einzeln geprüft wurden: TASK-132 (Frontend sendet im
    Format `LogFromUx`) ist bestätigt; die Umsetzung des Rests läuft anders.

- `TASK-132` **Log-Ausgabe auf das Format `LogFromUx` umstellen**
  - Uid: 76324e85-ba69-4aec-bdf6-b68d0d89238f.
  - Type: Task.
  - Parent: `STORY-009`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-04.
  - Priority: Urgent.
  - Dependencies: None.
  - Goal: Die Ausgabe `backend` sendet Einträge im Format der Spec von
    STORY-009 (`logLevel`, `element`, `action`, `message`, `logObject` mit
    `id`, `error`, `data`) an das echte Backend; die Sitzungs-ID entfällt im
    Frontend ganz; der Mock entfällt.
  - Completion criteria: 1. Der Inhalt jeder Anfrage entspricht dem Format der
    Spec; leere Felder fehlen; ohne Element steht die Herkunft in `element`;
    geprüft mit Unit-Tests gegen das Schema. 2. `sessionId` ist aus
    `LogEntry`, Fehlerdialog, Plugin-Ausfallmeldung, Notfallanzeige und den
    Texten (de, en, fr) entfernt; Tests angepasst. 3. `mockLogBackend` ist
    entfernt; die Ausgabe sendet mit dem globalen `fetch` an
    `<api.url>/persistLogFromUi`. 4. Doku
    (`docs/development/interfaces/core/logging.md`,
    `docs/techdocs/interfaces.md`, `docs/techdocs/architecture.md`) ist
    aktuell; `tsc`, ESLint, Build und alle Tests laufen fehlerfrei.
  - Summary: Die Oberfläche schickt Log-Meldungen im Format, das das Backend
    schon versteht, und ohne unnötige Angaben.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-04.

- `STORY-010` **Endpunkt zur Prüfung der Verbindung**
  - Uid: cae16df6-416d-4c67-b911-916102ac4017.
  - Type: Story.
  - Parent: `EPIC-005`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Backend.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Backend bietet einen leichten Endpunkt, mit dem das Frontend
    prüft, ob Backend erreichbar und Anmeldung gültig ist. Genutzt vom
    Verhalten bei Verbindungsverlust (STORY-005). Entschieden: Dafür dient der
    bestehende Endpunkt `/isAuthenticated`; eine Änderung am Backend ist
    nicht nötig.
  - Completion criteria: Der Endpunkt unterscheidet in seiner Antwort
    erreichbar und angemeldet, erreichbar und nicht angemeldet; die
    Beschreibung liegt als Spec vor; das Frontend nutzt ihn (STORY-005).
  - Summary: Die Oberfläche prüft Verbindung und Anmeldung über den
    bestehenden Endpunkt `/isAuthenticated`; im Backend ist nichts zu ändern.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-04: Der bestehende
    Endpunkt `/isAuthenticated` reicht (200 angemeldet, 401 nicht angemeldet,
    keine Antwort = Verbindung weg); das Frontend nutzt ihn seit TASK-040.

- `STORY-026` **Plugin `molecular-data`: Bereich „Genetics“, Patientenauswahl und Laden**
  - Uid: 20be8eac-3dd0-47b3-a6a7-f16b4fb774a2.
  - Type: Story.
  - Parent: `EPIC-004`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-12-04).

- `TASK-130` **molecular-data: Dokumentation und Gesamtprüfung**
  - Uid: 308ad4a9-9580-4075-baba-8dd1a1d9645c.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-12-04).

- `TASK-131` **Docs: Neuladen beim Zurückkehren in den Tab bei der Planung bedenken**
  - Uid: 957a66d7-865b-4660-916a-91fc4b41d855.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-12-03.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Entwicklungs-Docs machen `refetchOnFocus` (Neuladen beim
    Zurückkehren in den Tab, je Abfrage) beim Planen und Schreiben von
    Abfragen bewusst, sodass es bei Daten, die das Backend besitzt, vorgeschlagen
    und mitgeplant wird.
  - Completion criteria: 1. Die Zeile „Store“ in `core.md` verlangt, dass der Plan
    bei einer neuen Abfrage nennt, ob `refetchOnFocus` sinnvoll ist, und es dem
    Besitzer vorschlägt.
    2. „Required on use“ in `core.md` verweist bei `refetchOnFocus` und
    `visibilitychange` auf `store.md`.
    3. `connection.md` und `store.md` enthalten denselben Hinweis.
  - Summary: Wer eine Abfrage plant, wird daran erinnert, das Neuladen beim
    Zurückkehren in den Tab zu bedenken.
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-12-04).

- `TASK-040` **Zentrale Behandlung von Verbindungsverlust**
  - Uid: 00b3c5e6-1e06-4409-b8cf-9bd1c49f91c7.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-10-16).
    Simulation nach dem Test zurückgebaut.

- `TASK-036` **Konzept Store, API und Auth klären und spezifizieren**
  - Uid: 093540c1-53cc-444c-b842-0879bce44d08.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-09.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`.
  - Goal: Die offenen Fragen zu Store, Basis-API, Login und Routenschutz
    sind mit dem Projektverantwortlichen geklärt (u. a. Startreihenfolge von
    Login und Config, Prüfung der Anmeldung, eine gemeinsame API-Basis statt
    drei getrennter, neue Abhängigkeiten); Legacy-Funde aus `src_old/Redux`
    sind gemeldet und entschieden.
  - Completion criteria: Die Entscheidungen stehen in den Notizen; die Specs
    für die Umsetzungs-Tasks (Store, Basis-API, Login und Routenschutz)
    liegen vor; neue Pakete sind freigegeben oder abgelehnt; Legacy-Funde
    stehen im Scope `migration`.
  - Summary: Bevor gebaut wird, entscheiden wir, wie Speicher,
    Backend-Anbindung und Anmeldung im neuen Aufbau funktionieren.
  - Resolution: Confirmed by the project owner on 2026-10-15.

- `STORY-004` **Navigation und Slots**
  - Uid: 0bb42f32-daab-4aae-a538-bc808ee23aed.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-003`, `TASK-002`.
  - Goal: Hauptrouten und Navigationsleiste entstehen aus den aktiven
    Plugins; Plugins bieten eigene Slots an (Namensschema
    `<owner-id>.<name>`), die Sidebar ist die zweite Navigationsebene als
    Unterrouten des Host-Plugins. Umgesetzt wird nur der Slot-Typ
    „Unterroute in der Sidebar“; weitere Slot-Typen kommen mit ihrem ersten
    echten Nutzer.
  - Completion criteria: Ein Beispiel-Plugin mit Hauptroute und ein
    Unterplugin in dessen Sidebar-Slot werden angezeigt; jede Ansicht ist
    per URL erreichbar und übersteht ein Neuladen (Nachweis mit Vitest); ist
    das Host-Plugin inaktiv, verschwindet auch das Unterplugin ohne Fehler.
  - Summary: Plugins erscheinen automatisch in der Navigation, und kleine
    Plugins können sich in große einhängen.
  - Resolution: Confirmed by the project owner on 2026-10-09.

- `TASK-005` **Plugins erkennen, aktivieren und laden**
  - Uid: 0cb50233-5c9d-43bc-8a2f-e2227ed23f69.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-004`, `TASK-010`, `TASK-013`.
  - Goal: Die App erkennt die Plugins per Ordner-Scan, der Core löst
    `requires` auf, aktiviert Plugins in topologischer Reihenfolge, lädt nur
    aktive per dynamischem Import, bindet ihre i18n-Ressourcen ein und
    liefert einen Status je Plugin.
  - Completion criteria: Ein Beispiel-Plugin ohne Fachlogik lässt sich per
    Config an- und abschalten; eine unbekannte Plugin-ID in der Config wird
    als Fehler abgelehnt; ein Plugin mit inaktivem oder fehlgeschlagenem
    `requires` bleibt inaktiv; der Code inaktiver Plugins wird nicht
    geladen; ein fehlgeschlagenes Plugin macht alle abhängigen inaktiv, die
    App startet trotzdem; ein aktives Plugin zeigt Texte aus seinen eigenen
    i18n-Ressourcen; der Status jedes Plugins ist über die öffentliche API
    des Core abrufbar.
  - Summary: Plugins werden automatisch gefunden und je nach Konfiguration
    und Abhängigkeiten ein- oder ausgeschaltet.
  - Resolution: Confirmed by the project owner on 2026-10-01.

- `TASK-011` **Unbehandelte Fehler und Render-Fehler erfassen**
  - Uid: 1395c9c8-8b74-42f1-96f4-f950742bbdc2.
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-009`.
  - Goal: Unbehandelte Fehler werden zentral geloggt: Render-Fehler über
    `onUncaughtError`/`onCaughtError` von `createRoot`, sonstige Fehler und
    abgelehnte Promises über `error`/`unhandledrejection`. Error Boundaries
    (oben und je Plugin-Seite) zeigen eine Ersatzanzeige und ordnen den
    Fehler seiner Herkunft zu.
  - Completion criteria: Ein Render-Fehler, ein Fehler in einem
    Event-Handler und eine abgelehnte Promise erscheinen jeweils genau
    einmal im Log mit passender Herkunft; ein Render-Fehler in einer
    Plugin-Seite legt nicht die ganze App lahm; geprüft mit Tests.
  - Summary: Fehler, die niemand abfängt, landen trotzdem im Log, und ein
    abstürzender Plugin-Bereich reißt nicht die ganze Oberfläche mit.
  - Resolution: Vom Projektverantwortlichen bestätigt; 281 Tests, Build und
    ESLint fehlerfrei.

- `TASK-017` **Sidebar und Unterrouten**
  - Uid: 18775db4-b9ea-4c46-96c1-c5d281ebe6aa.
  - Type: Task.
  - Parent: `STORY-004`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-01.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-016`.
  - Goal: Eine Hauptroute kann per Schalter eine Sidebar haben. Diese bietet
    eine Stelle `<owner-id>.<name>`, in die der Host selbst und Plugins mit
    dem Host in `requires` Unterrouten einhängen. Der Core zeichnet die
    Sidebar als zweite Navigationsebene.
  - Completion criteria: Ein zweites Beispiel-Plugin hängt sich in die
    Sidebar des ersten; seine Ansicht ist per URL erreichbar und übersteht
    ein Neuladen (Nachweis mit Vitest); ist das Host-Plugin inaktiv,
    verschwindet das Unterplugin ohne Fehler; ein Beitrag ohne `requires`
    auf den Host wird als Fehler gemeldet; das Verhalten entspricht der Spec
    aus TASK-015.
  - Summary: Kleine Plugins können sich als Eintrag in die Seitenleiste
    eines großen Plugins einhängen.
  - Resolution: Confirmed by the project owner on 2026-10-05.

- `TASK-037` **Store mit Plugin-Slices**
  - Uid: 1cd3d84c-695c-47c8-9e50-f290b4e343ee.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-09.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-036`, `TASK-039`.
  - Goal: Der Core baut den globalen Store aus eigenen Slices und den Slices
    der aktiven Plugins, jeder unter der ID seines Besitzers; Plugins
    stellen ihren State nur über ihre öffentliche API bereit. Das
    Beispiel-Plugin hat eigenen State.
  - Completion criteria: Das Beispiel-Plugin liest und ändert eigenen State;
    ist es inaktiv, fehlt sein Fach im Store; das Fach liegt immer unter der
    ID seines Besitzers, ein ungültiger Reducer macht das Plugin `failed`.
    Nachweis mit Vitest, Umsetzung nach der Spec aus TASK-036.
  - Summary: Jedes Plugin bekommt ein eigenes Fach im gemeinsamen Speicher
    der App.
  - Resolution: Confirmed by the project owner on 2026-10-15.

- `STORY-001` **Neustart-Gerüst mit leerer App-Shell**
  - Uid: 250fccfe-c78e-4195-8a37-a14f0a7e13a6.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der bisherige Code liegt unverändert in `src_old`; ein neues `src`
    startet eine leere App-Shell mit Theme, i18n und Root-Layout nach den
    Architekturregeln (Schichten `app`, `core`, `shared`). Das Laden der
    Config kommt mit `STORY-003`.
  - Completion criteria: `src` ist nach `src_old` verschoben und wird nicht
    gebaut oder importiert; die App startet im Browser mit leerer Shell;
    `tsc` und `eslint` laufen für `src` fehlerfrei.
  - Summary: Der alte Code wird beiseitegelegt und eine leere, lauffähige
    Grundanwendung aufgesetzt, auf der alles Weitere aufbaut.
  - Resolution: Vom Projektverantwortlichen am 2026-09-29 abgenommen: leere
    App-Shell mit i18n, Theme, RootLayout und Test-IDs; alter Stand in
    `src_old`; Merge-Commit 3d2e2f29.

- `TASK-009` **Logger-Kern mit Level, Herkunft und austauschbaren Ausgaben**
  - Uid: 2e49ea58-648f-41f8-913c-bfe4c3d077ae.
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-008`.
  - Goal: Der Core stellt einen Logger bereit, den Core und Plugins nutzen.
    Jeder Eintrag trägt Level und Herkunft (`core` oder Plugin-ID); Plugins
    bekommen einen Logger mit fester Herkunft. Die Ausgaben sind
    austauschbar und haben je ein eigenes Mindest-Level; mitgeliefert werden
    eine Konsolen-Ausgabe und eine Ausgabe für Tests. Meldungen vor dem
    Laden der Config werden gepuffert.
  - Completion criteria: Core und Plugins loggen über dieselbe
    Schnittstelle; Level und Herkunft stehen in jedem Eintrag; die
    Mindest-Level sind über `logging.configure` einstellbar (Anbindung an
    die App-Config in TASK-004), vorher gilt ein fester Standard; Meldungen
    vor dem ersten `configure` gehen nicht verloren; das Verhalten ist mit
    der Test-Ausgabe in Unit-Tests geprüft.
  - Summary: Der eigentliche Logger: eine einheitliche Stelle, über die Core
    und Plugins Meldungen schreiben, zunächst in die Browser-Konsole.
  - Resolution: Vom Projektverantwortlichen bestätigt, nachdem npm test (247
    Tests) und npm run build auf dem Mac fehlerfrei liefen.

- `TASK-038` **Basis-API und Endpunkte der Plugins**
  - Uid: 32632d2d-877d-4393-937d-6076e5a6ab9d.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-09.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-036`, `TASK-037`, `TASK-039`.
  - Goal: Der Core stellt eine gemeinsame Anbindung ans Backend bereit
    (Adresse aus der Konfiguration, Cookies mitgesendet); Core und Plugins
    hängen ihre Endpunkte daran an. Das Beispiel-Plugin nutzt einen eigenen
    Endpunkt.
  - Completion criteria: Das Beispiel-Plugin ruft einen eigenen Endpunkt
    über die Basis-API auf; ist es inaktiv, ist sein Endpunkt nicht
    angehängt; Fehlschläge der Anfragen sind für die spätere zentrale
    Behandlung erkennbar. Nachweis mit Vitest, Umsetzung nach der Spec aus
    TASK-036.
  - Summary: Core und Plugins sprechen über einen gemeinsamen Zugang mit dem
    Backend.
  - Resolution: Confirmed by the project owner on 2026-10-15.

- `TASK-022` **Theme (UKF-Farben) aus dem alten Stand übernehmen**
  - Uid: 5802f216-6f0f-47c0-bb50-c41fa7eff233.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-10-05.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Theme der App entspricht dem alten (hell und dunkel,
    UKF-Farben aus src_old/Redux/Styling/Theme.ts); Komponenten des Cores
    und der Plugins verwenden nur Farben aus dem Theme, keine festen Werte.
  - Completion criteria: src/core/theme/theme.ts enthält die Farbschemata
    hell und dunkel mit den UKF-Farben; im Core-Code stehen keine festen
    Farbwerte, sondern Verweise auf das Theme (z. B. secondary.main für den
    gewählten Sidebar-Eintrag); der Ag-Grid-Anteil des alten Themes ist für
    die Plugins notiert und nicht Teil dieses Tasks.
  - Summary: Die Farben der alten App kommen zurück, damit Kunden das
    gewohnte Bild sehen; die Sidebar ist dafür schon vorbereitet.
  - Resolution: Confirmed by the project owner on 2026-10-05.

- `TASK-002` **Grundsatz klären: Erweiterungsmechanismen erst mit echtem Nutzer**
  - Uid: 6f518382-6da7-463a-bf66-eeea34cfa751.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Urgent.
  - Dependencies: None.
  - Goal: Entscheiden, ob Erweiterungsmechanismen (Slots und Slot-Typen,
    Felder des Plugin-Vertrags, Core-Domänen, austauschbare Config-Quelle)
    erst zusammen mit ihrem ersten echten Nutzer eingeführt werden oder ob
    der Core-Vertrag von Anfang an vollständiger gebaut wird.
    Diskussionsvorschlag als Regel 7: „Extension mechanisms follow real
    consumers. A slot, contract field, or core domain is introduced only
    together with its first real consumer. The example plugin tests
    infrastructure but does not justify new mechanisms.“.
  - Completion criteria: Die Entscheidung ist in den Notizen von `EPIC-001`
    festgehalten; bei Zustimmung steht die freigegebene Regel in
    `docs/development/architecture.md`, und Umfang bzw. Abschlusskriterien
    von `STORY-003` bis `STORY-006` sind darauf geprüft.
  - Summary: Klären, ob der Kern nur das baut, was ein echtes Plugin gerade
    braucht, oder gleich allgemeiner. Muss vor der Planung der
    Plugin-Infrastruktur besprochen werden.
  - Resolution: Confirmed by the project owner on 2026-09-29.

- `TASK-043` **Gemeinsamer Kopfbereich für App-Rahmen und Login-Seite**
  - Uid: 82dc4138-958c-485b-a23e-5792b56ae95a.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-10-16).

- `TASK-010` **Log-Ausgabe ans Backend**
  - Uid: 91fb4db4-a1fc-4f01-ba71-3e135d27cb22.
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-009`.
  - Goal: Eine Ausgabe des Loggers sendet Einträge an den Backend-Endpunkt
    `persistLogFromUi` (mit Token, also nach dem Login). `data` und `error`
    werden dafür mit `toLoggable` aus TASK-009 umgewandelt (sichere
    Serialisierung, Größengrenzen).
  - Completion criteria: Einträge ab dem eingestellten Mindest-Level
    erreichen das Backend; ohne Token wird nichts gesendet und nichts
    bricht; zyklische und sehr große Objekte führen nicht zu Fehlern;
    geprüft mit Unit-Tests.
  - Summary: Log-Meldungen werden auch an den Server geschickt, damit Fehler
    bei Nutzern später nachvollziehbar sind.
  - Resolution: Vom Projektverantwortlichen am 2026-10-01 bestätigt.

- `TASK-015` **Konzept Navigation und Slots klären und spezifizieren**
  - Uid: b2c8101f-2a15-4551-88f2-4d24bf336bba.
  - Type: Task.
  - Parent: `STORY-004`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-01.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die offenen Fragen zu Routing, URL-Schema, Slot-Vertrag,
    Reihenfolge, toten Links, Test-IDs und Abgrenzung zu Auth (STORY-005)
    sind mit dem Projektverantwortlichen entschieden; für die
    Umsetzungs-Tasks liegen Specs vor.
  - Completion criteria: Die Entscheidungen stehen in den Notizen; die Tasks
    für Hauptrouten und Slots haben je eine Spec; über benötigte neue
    Abhängigkeiten (z. B. `react-router`) hat der Projektverantwortliche
    entschieden.
  - Summary: Vor dem Bau der Navigation wird geklärt und aufgeschrieben, wie
    Routen, URLs und Andockpunkte für Plugins aussehen.
  - Resolution: Confirmed by the project owner on 2026-10-05.

- `TASK-042` **Banner als Hook im Core**
  - Uid: ba716435-436f-4913-874c-e4cf40a7699e.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-10-16).

- `TASK-006` **ESLint-Regel: Plugin-Imports über requires erlauben**
  - Uid: bd9f2904-9414-485f-ab12-37b753e96e25.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-003`.
  - Goal: Die ESLint-Regel `architecture/boundaries` erlaubt Imports in ein
    Plugin, das der importierende Plugin in `requires` angibt, und meldet
    alle anderen Plugin-zu-Plugin-Imports.
  - Completion criteria: Ein Import in die öffentliche API eines Plugins aus
    `requires` wird nicht gemeldet; Imports in Plugins außerhalb von
    `requires` und Deep-Imports werden gemeldet; die Tests der Regel decken
    beide Fälle ab; der Hinweis bei Regel 1 in `architecture.md` ist nach
    Freigabe angepasst.
  - Summary: Die automatische Architekturprüfung erlaubt Abhängigkeiten
    zwischen Plugins nur, wenn sie deklariert sind.
  - Resolution: Confirmed by the project owner on 2026-10-01.

- `TASK-014` **Dialog-Demoseite für die Entwicklung**
  - Uid: be1c3674-cc9c-4b6b-8c68-0121fc9524f1.
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-007`, `TASK-013`.
  - Goal: Im Entwicklungsmodus zeigt die App unter `?demo=dialogs` eine
    Seite, die Hinweise (alle Schweregrade, mit Details), Bestätigungen,
    einen Dialog mit Inhalt, die Warteschlange und `reportError` per Button
    auslöst und das Ergebnis anzeigt. Sie dient dazu, das Aussehen der
    Dialoge zu prüfen, und später Plugin-Entwicklern als Beispiel.
  - Completion criteria: `?demo=dialogs` zeigt im Entwicklungsmodus die
    Demo-Seite; jeder Button löst den beschriebenen Dialog aus und das
    Ergebnis erscheint auf der Seite; im Produktions-Build ist die Seite
    nicht enthalten und `?demo=dialogs` zeigt die normale App; alle Elemente
    tragen Test-IDs (Regel 7); die Seite ist mit Komponententests geprüft.
  - Summary: Eine Entwicklerseite, auf der man die Dialoge per Knopfdruck
    ansehen und ausprobieren kann, ohne Code zu schreiben.
  - Resolution: Vom Projektverantwortlichen bestätigt, nachdem npm test (247
    Tests) und npm run build auf dem Mac fehlerfrei liefen.

- `TASK-004` **App-Config laden und prüfen**
  - Uid: c4549ad2-679d-4e4a-a3d8-523a2735145c.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-003`, `TASK-013`.
  - Goal: Der Core lädt beim Start die App-Config über eine austauschbare
    Quelle (jetzt `public/config.json`) und prüft sie per JSON-Schema; eine
    ungültige Config stoppt den Start mit einer klaren Meldung.
  - Completion criteria: Eine fehlende, nicht lesbare oder schemawidrige
    `config.json` führt zu einer Fehlerseite, die Ort und Grund nennt; eine
    gültige Config wird geladen; die Quelle ist eine Schnittstelle mit einer
    Implementierung und in Tests durch eine Fake-Quelle ersetzbar.
  - Summary: Die App liest beim Start ihre Konfiguration und lehnt eine
    fehlerhafte mit verständlicher Meldung ab.
  - Resolution: Confirmed by the project owner on 2026-10-01.

- `TASK-007` **Dialoge (Modals) als Hook im Core**
  - Uid: c55d6d4e-3b57-4bbd-9069-ae44c087508f.
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-008`.
  - Goal: Der Core stellt Hinweis- und Bestätigungsdialoge über einen Hook
    `useModals()` bereit, den Core und Plugins nutzen. Übernommen und
    bereinigt aus `src_old/Views/Basics/RootLayout/Modals/`: Hinweis mit
    Schweregrad, Nutzertext und aufklappbaren technischen Details;
    Bestätigung mit Ja/Nein als Promise; Bestätigung mit eigenem Inhalt, der
    Daten zurückgibt. Die Dialoge sind zugleich die Fehleranzeige für
    Nutzer.
  - Completion criteria: `useModals()` ist über die öffentliche API des Core
    nutzbar und liefert in Komponenten dasselbe Objekt wie `modals`; ein
    Hinweis zeigt Schweregrad, Titel, Nutzertext, Zeitpunkt und zugeklappte
    Details; eine Bestätigung liefert `true` nur bei Bestätigen, sonst
    `false`; eine Bestätigung mit eigenem Inhalt liefert Auswahl und die
    zuletzt eingegebenen Daten; alle Texte kommen über i18n (de, en, fr);
    alle bedienbaren Elemente tragen Test-IDs (Regel 7); die Altlasten aus
    den Notizen sind entschieden und umgesetzt.
  - Summary: Core und Plugins können einheitlich Meldungen und Rückfragen an
    den Nutzer anzeigen.
  - Resolution: Confirmed by the project owner on 2026-09-30.

- `TASK-039` **Login, Logout und Routenschutz**
  - Uid: ca0c09ac-69aa-4ecf-a431-59855d5f8e17.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-09.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-036`.
  - Goal: Anmeldung und Abmeldung über LDAP wie in `src_old`; ein Schutz um
    den gemeinsamen Router-Knoten aller Ansichten; Antworten mit 401 oder
    407 führen zur Login-Seite.
  - Completion criteria: Ohne Anmeldung führt jede Ansicht zur Login-Seite;
    nach dem Login erscheint die App; eine 401- oder 407-Antwort leitet zum
    Login um; Logout meldet ab wie in `src_old`. Nachweis mit Vitest,
    Umsetzung nach der Spec aus TASK-036.
  - Summary: Ohne Anmeldung kommt niemand in die App, und eine abgelaufene
    Anmeldung führt zurück zum Login.
  - Resolution: Confirmed by the project owner on 2026-10-15.

- `TASK-008` **Konzept Logging klären und spezifizieren**
  - Uid: d422b7c6-1ec3-4e9e-b4b0-b68cc37face1.
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die offenen Fragen zum Logging (Level, Felder, Ausgaben,
    Datenschutz, Erfassung unbehandelter Fehler, Übernahme aus dem alten
    Logger) sind geklärt und in den Notizen von STORY-007 festgehalten; die
    Umsetzungs-Tasks der Story haben je eine Spec.
  - Completion criteria: Alle offenen Punkte in den Notizen von STORY-007
    sind entschieden oder bewusst vertagt; die Umsetzungs-Tasks unter
    STORY-007 (einschließlich TASK-007) haben eine vom
    Projektverantwortlichen freigegebene Spec.
  - Summary: Vor dem Bau des Loggers wird geklärt, wie er arbeiten soll, und
    für jeden Teil eine Beschreibung geschrieben.
  - Resolution: 2026-09-30: Vom Projektverantwortlichen bestätigt. Alle
    Umsetzungs-Tasks von STORY-007 haben freigegebene Specs.

- `TASK-003` **Konzept Plugin-Registry klären und spezifizieren**
  - Uid: da1cba7b-4862-4606-8192-29ec5f5b2455.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die offenen Fragen zur Plugin-Registry sind mit dem
    Projektverantwortlichen geklärt und in den Specs der umsetzenden Tasks
    festgehalten: Erkennung der Plugins, Manifest und leichte Definition,
    Form der Config, Status je Plugin und Fehlerverhalten, Ort und Zugriff
    auf die Registry, Anbindung an das Logging.
  - Completion criteria: Die Specs `TASK-004_spec.md`, `TASK-005_spec.md`
    und `TASK-006_spec.md` beschreiben alle genannten Punkte ohne offene
    Entscheidung; der Projektverantwortliche hat sie freigegeben.
  - Summary: Vor der Umsetzung wird gemeinsam festgelegt, wie die
    Plugin-Registry aufgebaut ist.
  - Resolution: Confirmed by the project owner on 2026-09-30.

- `STORY-002` **Architekturregeln automatisch prüfen**
  - Uid: e52deb33-f367-4c23-8930-6f8592c1fd80.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`.
  - Goal: ESLint prüft die Importgrenzen aus
    `docs/development/architecture.md`: Schichtrichtung, keine Imports aus
    `src_old` oder Testcode, nur öffentliche API über `index.ts`. Imports
    zwischen Plugins werden gemeldet, bis die Plugin-Definition `requires`
    trägt (`STORY-003`).
  - Completion criteria: Absichtlich verbotene Imports (z. B. core → Plugin,
    Deep-Import, Import aus `src_old`, Plugin → Plugin) werden von `eslint`
    gemeldet; erlaubte Imports nicht; die Regel ist in `architecture.md` als
    `Enforced by` eingetragen.
  - Summary: Die vereinbarten Architekturregeln werden automatisch
    überwacht, damit Verstöße sofort auffallen.
  - Resolution: Confirmed by the project owner on 2026-09-29.

- `TASK-019` **Sprachumschalter und Hell/Dunkel in der App-Leiste**
  - Uid: eb37e54d-3257-47b3-be73-c986ea8c8631.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-02.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`.
  - Goal: Der Nutzer kann in der App-Leiste die Sprache (Deutsch, Englisch,
    Französisch) und das Farbschema (hell, dunkel) umschalten, wie in
    `src_old/Views/Basics/Navigation/NavigationBar.tsx`.
  - Completion criteria: Sprache und Farbschema lassen sich in der
    App-Leiste umschalten und überstehen ein Neuladen; die Bedienelemente
    tragen Test-IDs des Cores.
  - Summary: Die Schalter für Sprache und hell/dunkel aus der alten
    Navigationsleiste kommen in die neue App-Leiste.
  - Resolution: Confirmed by the project owner on 2026-10-15.

- `TASK-013` **reportError: Fehler loggen und dem Nutzer zeigen**
  - Uid: ecc66e96-ca0f-4766-96ca-bd3b57f6e61a.
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-007`, `TASK-009`.
  - Goal: Der Core stellt `reportError` bereit, das einen Fehler, von dem
    das Backend nichts weiß (Kommunikationsfehler, Fehler im Frontend), in
    einem Aufruf loggt und dem Nutzer als Hinweis-Dialog zeigt: Log-Eintrag
    mit Fehler-ID, Dialog mit übersetzter Nutzermeldung und aufklappbaren
    Details (Fehler, Zeitpunkt, Sitzungs-ID, Fehler-ID, Kopieren). Fachliche
    Fehler des Backends laufen ohne Log-Eintrag über die Dialoge. Von
    überall aufrufbar, für Komponenten über einen Hook, für Plugins mit
    fester Herkunft.
  - Completion criteria: Ein Aufruf erzeugt genau einen Log-Eintrag auf
    Level error bzw. warn und einen Hinweis-Dialog; Fehler-ID, Zeitpunkt und
    Sitzungs-ID stimmen in Log und Dialog überein; Nutzermeldung als
    i18n-Schlüssel und als fertiger Text funktionieren; der Stacktrace
    erscheint im Dialog nur bei Konsolen-Level debug; das Promise erfüllt
    sich beim Schließen; geprüft mit Tests.
  - Summary: Eine Funktion, mit der ein Fehler auf einmal protokolliert und
    dem Nutzer verständlich angezeigt wird.
  - Resolution: Vom Projektverantwortlichen bestätigt, nachdem npm test (247
    Tests) und npm run build auf dem Mac fehlerfrei liefen.

- `STORY-007` **Logging im Core**
  - Uid: efc78af0-cea5-4691-a842-c1582e3621ec.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`.
  - Goal: Der Core bietet eine einheitliche Logging-Schnittstelle für Core
    und Plugins. Jeder Eintrag trägt Level und Herkunft (`core` oder
    Plugin-ID); die Ausgabe ist austauschbar (jetzt Konsole, später z. B.
    Backend). Fehler aus Start, Config und Plugin-Aktivierung laufen
    darüber.
  - Completion criteria: Core und Plugins loggen über dieselbe Schnittstelle
    mit Level und Herkunft; das Mindest-Level ist einstellbar; die Ausgabe
    ist über eine Schnittstelle austauschbar und in Tests prüfbar;
    unbehandelte Fehler (auch abgelehnte Promises und Render-Fehler) werden
    erfasst; festgelegt ist, welche Daten nicht ins Log dürfen.
  - Summary: Meldungen und Fehler von Core und Plugins werden einheitlich
    protokolliert, damit man Fehler schnell findet.
  - Resolution: Vom Projektverantwortlichen am 2026-10-01 bestätigt.

- `TASK-016` **Hauptrouten, App-Rahmen und Unterlayout**
  - Uid: f14dceef-49e5-46bf-8f8b-dbae8639dd6d.
  - Type: Task.
  - Parent: `STORY-004`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-01.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-015`.
  - Goal: Plugins und Core tragen Hauptrouten bei, deren Seiten per Lazy
    Import geladen werden. Der Core baut daraus den App-Rahmen mit Titel und
    Tabs und zeigt jede Hauptroute in einem Unterlayout, dessen Kopfzeile
    die Hauptroute per Schalter anfordert und die aktive Seite per Hook
    befüllt. Pfade, Reihenfolge, Startansicht, tote Links und Test-IDs sind
    wie in der Spec aus TASK-015 geregelt.
  - Completion criteria: Das Beispiel-Plugin erscheint als Tab; seine Seite
    ist per URL erreichbar und übersteht ein Neuladen (Nachweis mit Vitest);
    ist es abgeschaltet, gibt es weder Tab noch Route und der Code der Seite
    wird nicht geladen; ein fehlgeschlagener Lazy Import wird gemeldet, ohne
    die App zu stören; die Kopfzeile lässt sich per Hook befüllen; die
    Dialog-Demo ist nur im Entwicklungsmodus unter `/core/dev/dialogs`
    erreichbar; das Verhalten entspricht der Spec aus TASK-015.
  - Summary: Jedes eingeschaltete Plugin bekommt automatisch einen Eintrag
    in der oberen Navigation und eine eigene Seite mit Adresse.
  - Resolution: Confirmed by the project owner on 2026-10-05.

- `TASK-020` **Avatar-Menü mit Account, About und Superset**
  - Uid: 224fd837-7cff-4a96-a9d7-4d10cbbdf318.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen am 2026-10-19 bestätigt:
    App-Menü hinter dem DNA-Ball mit Anmelden/Abmelden, Version und Superset
    (Merge d7bf77a2).

- `TASK-012` **Prüfen, ob Log-Fälle vor dem Login fürs Backend relevant sind**
  - Uid: a4676e98-512e-45b0-9719-840e930ac4cc.
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: No.
  - Status: Rejected.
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
  - Resolution: Vom Projektverantwortlichen am 2026-10-19 verworfen: Vor dem
    Login wird nichts ans Backend geloggt; eine Anpassung des Backends für
    Meldungen ohne Token ist nicht vorgesehen.

- `STORY-005` **Store, API und Auth im Core**
  - Uid: 76634252-05df-429d-814c-d288fbaa932a.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen am 2026-10-19 bestätigt: Store
    mit Plugin-Fächern, eigene APIs auf der gemeinsamen Verbindung,
    Login/Logout mit Routenschutz, Verbindungsverlust, Banner, gemeinsamer
    Kopfbereich und App-Menü sind umgesetzt; TASK-012 verworfen.

- `TASK-001` **STORY-006 klären und spezifizieren**
  - Uid: 385b7258-5f31-474f-8aef-40ec482849bd.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Klären und festlegen, was das Patienten-Plugin umfasst und nach
    welchen Regeln andere Plugins darauf aufbauen. Teil Patienten-Plugin:
    welche Daten es hält und was ausdrücklich nicht, wie sie geladen werden,
    wie der aktuelle Patient gewählt wird (auch über die URL) und wie andere
    Plugins ihn lesen und setzen. Teil Abhängigkeitsmodell: ob `requires`
    samt Regeln 1.2, 3.4 und 5.3 ein zentrales Basis-Plugin trägt oder wie
    es erweitert wird (z. B. Stufen, optionale Abhängigkeit), und wie sich
    die App beim Ausfall des Basis-Plugins verhält. Das Ergebnis ist die
    Spec von `STORY-006`. Der Core bekommt keine Fachlogik.
  - Completion criteria: 1. Die Spec von `STORY-006` liegt vor, beantwortet
    die offenen Fragen aus den Notizen von `STORY-006` und `TASK-001` mit
    Beispiel je Entscheidung und ist vom Projektverantwortlichen
    freigegeben. 2. Die nötigen Änderungen an den Architekturregeln und der
    Registry sind benannt; Regeländerungen hat der Projektverantwortliche
    freigegeben. 3. Die Umsetzung ist in eigene Tasks unter `STORY-006`
    zerlegt.
  - Summary: Es wird festgelegt, was das Patienten-Plugin umfasst, wie
    andere Plugins den Patienten wählen und lesen, und ob die bestehenden
    Abhängigkeiten zwischen Plugins dafür reichen.
  - Resolution: Klärung abgeschlossen: Spec von STORY-006 samt
    Regelvorschlag 4.3 am 2026-10-20 vom Projektverantwortlichen
    freigegeben; Umsetzung in TASK-046 bis TASK-050 zerlegt, dazu TASK-044
    und TASK-045.

- `TASK-046` **Kontext-Parameter im Core**
  - Uid: 7088b72e-913f-438b-b966-e8d863c656cb.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Core unterscheidet Kontext- und Ansichts-Parameter (Spec von
    STORY-006, Abschnitt „Kontext- und Ansichts-Parameter“). Plugins
    erklären ihre Kontext-Parameter in der Definition; jeder Name hat genau
    einen Besitzer. Tabs, Sidebar und Umleitungen nehmen angemeldete
    Kontext-Parameter aktiver Plugins aus der aktuellen Adresse mit,
    Ansichts-Parameter fallen weg. Plugins bauen Links samt
    Kontext-Parametern über die öffentliche API des Core. Regel 4.3 und die
    Ergänzung von 3.1 stehen in `architecture.md`.
  - Completion criteria: 1. Ein Feld der Plugin-Definition nimmt
    Kontext-Parameter auf; ein doppelt erklärter Name oder ein Name des Core
    (`lng`) macht das Plugin `failed` (Vitest). 2. Wechsel über Tab,
    Sidebar-Eintrag und Umleitungen behält Kontext-Parameter und verwirft
    Ansichts-Parameter (Vitest). 3. Ein Hook oder eine Funktion aus
    `src/core` baut Links mit Kontext-Parametern (Vitest). 4. Regel 4.3 und
    Ergänzung von 3.1 im freigegebenen Wortlaut in
    `docs/development/architecture.md`; `docs/techdocs/interfaces.md`
    (Abschnitt URLs) und die Entscheidungstabelle in
    `docs/techdocs/architecture.md` sind nachgezogen. 5. Build und alle
    Tests grün.
  - Summary: Der Core lernt, bestimmte Angaben in der Adresse wie die PIZ
    beim Wechsel der Ansicht mitzunehmen.
  - Resolution: Umgesetzt und vom Projektverantwortlichen bestätigt am
    2026-10-20 (Merge 731558eb).

- `TASK-047` **Kern des Patienten-Plugins**
  - Uid: 4844b3ff-a1d6-471b-8123-9a557a4dee3f.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-044`, `TASK-046`.
  - Goal: Das Plugin `patient` liegt unter `src/plugins/patient` und kennt
    den aktuellen Patienten, noch ohne eigene Oberfläche (Spec von
    STORY-006). Es erklärt `piz` als Kontext-Parameter, baut seine API mit
    `createPluginApi` (exakte Auflösung der PIZ), exportiert den Typ
    `Patient`, `useCurrentPatient()` mit den Zuständen `none`, `loading`,
    `found`, `notFound`, `error`, `usePatientActions()` (Patient wählen,
    Link mit Patient bauen, abwählen) und `RequirePatient` mit einheitlichen
    Meldungen sowie seine Test-IDs. Die Altlasten aus der Spec stehen im
    Scope `migration`.
  - Completion criteria: 1. `patient` ist im Katalog, aktiv per
    Konfiguration, Texte in de, en, fr. 2. Die PIZ wird exakt aufgelöst;
    kein Treffer ergibt `notFound`, mehrere `error` (Vitest mit gemocktem
    Backend). 3. `useCurrentPatient()` liefert alle fünf Zustände; Wählen
    und Abwählen über `usePatientActions()` ändern die URL (Vitest). 4.
    `RequirePatient` zeigt je Zustand den Inhalt oder die richtige Meldung
    (Vitest). 5. Ein Test-Plugin mit `requires: ["patient"]` ist bei
    abgeschaltetem `patient` inaktiv, die App läuft weiter (Vitest). 6.
    Altlasten im Scope `migration` eingetragen. 7. Build und alle Tests
    grün.
  - Summary: Das Patienten-Plugin wird angelegt und weiß, welcher Patient
    gerade offen ist; andere Plugins können das abfragen.
  - Resolution: Vom Projektverantwortlichen am 2026-10-20 bestätigt. Plugin
    patient mit exakter PIZ-Suche, useCurrentPatient, usePatientActions und
    RequirePatient umgesetzt und gemergt; offen bleibt die Chunk-Größe
    (ag-grid über src/shared).

- `TASK-049` **Felder für die Kopfzeile: aktueller Patient und Suche**
  - Uid: b1c58d8c-c4e3-4a93-b2e2-c9b843a2fa8f.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-044`, `TASK-047`.
  - Goal: `patient` exportiert `CurrentPatientField` (aktueller Patient mit
    PIZ) und `PatientSearchField` (Teiltreffer in PIZ, Vor- und Nachname,
    Liste zur Auswahl; die Auswahl wählt den Patienten) einzeln über
    `index.ts` und setzt beide in die Kopfzeile seiner eigenen Seiten.
    Andere Seiten können sie in ihre Kopfzeile übernehmen.
  - Completion criteria: 1. `CurrentPatientField` zeigt je Zustand von
    `useCurrentPatient()` das Richtige (Vitest). 2. Die Suche findet
    Teiltreffer und wählt den ausgesuchten Patienten (Vitest, auch als
    ganzer Ablauf im Integrationstest; der Selenium-Ablauf kommt mit
    TASK-051). 3. Beide sind über die öffentliche API exportiert und auf den
    Seiten von `patient` in der Kopfzeile. 4. Build und alle Tests grün.
  - Summary: Oben in der Kopfzeile stehen der aktuelle Patient und eine
    Suche, die auch andere Plugins übernehmen können.
  - Resolution: Vom Projektverantwortlichen bestätigt am 2026-10-20.

- `TASK-045` **Neuanlage eines Patienten klären und umsetzen**
  - Uid: 68d546a6-c8f5-41ee-8cfd-a6525df984d7.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-050`.
  - Goal: Klären und festlegen, wie im Plugin `patient` ein neuer Patient
    angelegt wird, und das danach umsetzen. Zu klären sind u. a.: wo die
    Neuanlage erscheint (z. B. neben der Patiententabelle wie in `src_old`,
    als Dialog oder als eigene Ansicht) und wie sie per URL erreichbar ist,
    welche Felder Pflicht sind, wie mit einer schon vorhandenen PIZ
    umgegangen wird und wohin nach dem Speichern navigiert wird. Zur Task
    gehört auch der Knopf „Neuer Patient“ in der Kopfzeile der Seite
    `patients`. Fest steht schon: Die Neuanlage nutzt die Stammdaten-Maske
    aus TASK-050 (eigene Felder in `patient`); Ein noch nicht gespeicherter
    Patient ist kein aktueller Patient (kein `piz`, kein globales
    `isNewPatient`); nach dem Speichern wird mit der neuen PIZ navigiert;
    „Neuer Patient“ gibt es nur auf der Seite `patients`. Eine Aktion zum
    Öffnen der Neuanlage für andere Plugins ist zurückgestellt, bis ein
    Plugin sie braucht.
  - Completion criteria: 1. Die offenen Fragen sind mit dem
    Projektverantwortlichen besprochen und in den Notizen dieser Task
    festgehalten. 2. Die Spec dieser Task (`TASK-045_spec.md`) liegt vor und
    ist freigegeben; die Spec von `STORY-006` ist, wo nötig, ergänzt. 3. Ein
    neuer Patient lässt sich anlegen; danach ist er der aktuelle Patient
    (`?piz=` der neuen PIZ). 4. Die Neuanlage ist per URL erreichbar und
    übersteht ein Neuladen (Regel 4.2). 5. Der Knopf „Neuer Patient“ steht
    in der Kopfzeile der Seite `patients` und öffnet die Neuanlage.
  - Summary: Es wird besprochen und festgelegt, wie ein neuer Patient
    angelegt wird, und das danach gebaut.
  - Resolution: Vom Projektverantwortlichen am 2026-10-21 bestätigt; er hat
    selbst einen neuen Patienten angelegt.

- `TASK-044` **Geteilte Tabelle in `src/shared`**
  - Uid: 744cb0a2-c60a-400b-a284-a065a13ba9ed.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-19.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: In `src/shared` liegen eine domänenfreie Tabellenkomponente auf
    Basis von ag-grid, ein vorgefertigter Standard-Adapter für das heutige
    Backend und eine Facade, über die man die Tabelle bezieht; es ist der
    erste Inhalt dieser Schicht. Die Tabelle lädt Zeilen seitenweise über
    eine von außen übergebene Ladefunktion, bietet Sortieren und
    Spaltenfilter und kennt weder Patienten noch Store, Core oder ein
    Backend-Format. Das Backend-Wissen (Feldtypen, Übersetzung der Filter in
    das JSON-Filterformat) steckt im Adapter. Die Facade setzt den
    Standard-Adapter; Nutzer übergeben nur, was vom Standard abweicht (z. B.
    einen anderen Adapter). Die Farben kommen aus dem MUI-Theme. Erster
    Nutzer ist die Patiententabelle des Plugins `patient`; spätere Listen
    (z. B. Prozessübersicht) nutzen dieselbe Facade.
  - Completion criteria: 1. Tabelle, Standard-Adapter und Facade liegen
    unter `src/shared` und importieren nur Fremdbibliotheken (Regel 1.2). 2.
    Die Tabelle holt keine Daten selbst und kennt kein Backend-Filterformat;
    Spalten und Ladefunktion werden übergeben, das Backend-Wissen liegt im
    Adapter. 3. Die Facade nutzt ohne Angabe den Standard-Adapter und nimmt
    einen abweichenden Adapter an; die Form der Facade (Komponente mit
    Standardwerten oder Hook, der Einstellungen liefert) ist so gewählt,
    dass die Tabelle nicht bei jedem Rendern neu aufgebaut wird. 4.
    Seitenweises Laden, Sortieren und Spaltenfilter funktionieren und sind
    getestet, auch mit einem abweichenden Adapter. 5. Die Tabelle übernimmt
    ihre Farben aus dem MUI-Theme und folgt dem hellen und dunklen Modus. 6.
    `ag-grid-community` und `ag-grid-react` sind als Abhängigkeiten
    eingetragen (freigegeben am 2026-10-19). 7. Der Adapter bietet die
    Übersetzung von Filtern in das Backend-Format auch ohne Tabelle an (z.
    B. „Feld `primary_hospital_id` gleich `05687261`“, Teiltreffer über
    mehrere Felder), über die öffentliche API von `src/shared`; genutzt von
    TASK-047 (exakte PIZ) und TASK-049 (Suchfeld) (Vitest).
  - Summary: Die Patiententabelle wird als allgemeine Tabelle gebaut, die
    jede Liste in der App nutzen kann. Das Wissen über die Datenbank steckt
    in einem austauschbaren Adapter; wer nichts angibt, bekommt den
    Standard.
  - Resolution: Vom Projektverantwortlichen am 2026-10-21 bestätigt.

- `TASK-048` **Übersicht und Patiententabelle**
  - Uid: ac2cb999-e728-4dd8-8bb1-9fa23e3fb610.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-012`, `TASK-044`, `TASK-047`.
  - Goal: `patient` trägt den Tab `overview` mit Sidebar und den Eintrag
    `patients` bei. Die Seite zeigt die Patiententabelle über die Facade aus
    TASK-044 (PIZ, Vorname, Nachname, Geburtsdatum, Geschlecht; Laden in
    Seiten vom Server, Sortieren, Spaltenfilter). Ein Klick auf eine Zeile
    wählt den Patienten über `usePatientActions()`.
  - Completion criteria: 1. Tab und Eintrag sind über ihre URL erreichbar,
    andere Plugins können sich in die Sidebar einhängen. 2. Die Tabelle lädt
    Patienten seitenweise, Sortieren und Filter wirken. 3. Ein Klick setzt
    `?piz=` des Patienten; nach einem Neuladen ist er weiter gewählt
    (Selenium). 4. Build und alle Tests grün.
  - Summary: Die Patientenliste wird gebaut; ein Klick öffnet den Patienten.
  - Resolution: Vom Projektverantwortlichen am 2026-10-21 bestätigt.

- `TASK-050` **Stammdaten anzeigen und bearbeiten**
  - Uid: c90baaa4-a6c6-4c6c-8d3f-390e6ee24689.
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-048`.
  - Goal: Auf der Seite `patients` zeigt `patient` neben der Tabelle die
    Stammdaten des gewählten Patienten und lässt sie bearbeiten und
    speichern (`persistPatient`). Die Maske besteht aus eigenen, einfachen
    Feldern in `patient` auf MUI-Basis mit eigener Pflichtfeld-Prüfung und
    wird so gebaut, dass die Neuanlage (TASK-045) sie wiederverwendet; sie
    nutzt keine Bausteine des ProcessManagers. Nach dem Speichern sind
    Tabelle und aktueller Patient aktuell (Tags der eigenen API).
  - Completion criteria: 1. Die Stammdaten des gewählten Patienten
    erscheinen neben der Tabelle. 2. Änderungen lassen sich speichern;
    Tabelle und `useCurrentPatient()` zeigen danach den neuen Stand (Vitest;
    der Selenium-Ablauf kommt mit TASK-053). 3. Die Maske importiert nichts
    aus anderen Plugins. 4. Gesamtablauf der Story geprüft: Patient per Link
    öffnen, Neuladen, Tab wechseln, `patient` abschalten (Vitest; Selenium
    mit TASK-053). 5. Build und alle Tests grün.
  - Summary: Die Stammdaten des gewählten Patienten lassen sich ansehen und
    ändern.
  - Resolution: Vom Projektverantwortlichen am 2026-10-21 bestätigt.

- `STORY-006` **Patientendaten als Basis-Plugin, Core bleibt reines Gerüst**
  - Uid: 284c25ac-46f8-4c96-af13-b510c4c83213.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen am 2026-10-21 bestätigt und per
    API abgeschlossen.

- `TASK-054` **Schutz vor Datenverlust beim Seitenwechsel (Tab, Sidebar, Adresse)**
  - Uid: 75c196ea-1a0c-409f-b64e-6f57c78d6173.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-045`, `TASK-050`.
  - Goal: Ein Wechsel der Seite verursacht keinen unbemerkten Datenverlust.
    Der Core bietet einen allgemeinen Mechanismus, über den jede Seite oder
    jedes Plugin ungespeicherte Änderungen meldet; ein Wechsel von Tab,
    Sidebar-Eintrag oder Adresse wird dann angehalten, bis der Nutzer
    „Änderungen verwerfen?“ bestätigt. Der Mechanismus ist nicht an
    Patientendaten gebunden, sondern soll später auch bearbeitete Prozesse
    und andere Inhalte abdecken. Erster Nutzer ist `patient`: Bearbeiten der
    Stammdaten und ein neu angelegter, noch nicht gespeicherter Patient.
  - Completion criteria: 1. Der Core stellt über seine öffentliche API einen
    allgemeinen, pluginunabhängigen Weg bereit, mit dem eine Seite meldet,
    dass sie ungespeicherte Änderungen hat, und der einen Wechsel von Tab,
    Sidebar-Eintrag oder Adresse bis zur Bestätigung anhält (Vitest). 2. Bei
    verneinter Rückfrage bleiben Adresse und Eingaben unverändert, bei
    bejahter geht die Navigation weiter und die Änderungen sind verworfen
    (Vitest). 3. `patient` meldet darüber ungespeicherte Änderungen beim
    Bearbeiten der Stammdaten und bei einem neu angelegten, noch nicht
    gespeicherten Patienten; die bisherige Rückfrage für Zeile und Abbrechen
    bleibt oder nutzt denselben Weg. 4. Ein Test im App-Gerüst mit echtem
    Router wechselt bei offenem, geändertem Formular den Tab. 5. Build und
    alle Tests grün; Techdocs beschreiben den Mechanismus so, dass andere
    Plugins (z. B. Prozesse) ihn nutzen können.
  - Summary: Der Core soll allgemein verhindern, dass beim Wechsel von Tab,
    Sidebar-Eintrag oder Adresse ungespeicherte Daten verloren gehen –
    zuerst für Patienten, später z. B. auch für Prozesse.
  - Resolution: Vom Owner bestätigt am 2026-10-21. Umgesetzt mit Core-Hook
    useUnsavedChanges, UnsavedChangesGuard im AppFrame und Meldung durch
    patient (Merge 2ef75d41).

- `TASK-055` **Regeln für die Banner klären: wann und wie viel Info kommt in Banner**
  - Uid: ae3f6543-c5db-4ea5-895f-48ac34dbf3bd.
  - Type: Task.
  - Parent: `EPIC-007`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-10-21.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Festlegen und dokumentieren, wie die Banner im Projekt genutzt
    werden: Banner transportieren einfache, kurze Infos; Dialoge (Modals)
    tragen schwere Infos, die nicht untergehen dürfen. Zu klären ist, wie
    viel Info in die Banner kommt, etwa bei jedem Speichern, nur bei Fehlern
    oder nie, wie lange sie stehen bleiben und welche Schwere (Info, Erfolg,
    Warnung, Fehler) wofür gilt.
  - Completion criteria: 1. Die Regeln sind mit dem Owner geklärt und als
    Regelwerk festgehalten (Architekturregeln oder Technische Doku).
    2. Die bestehenden Stellen, die Banner nutzen (Verbindungsverlust,
    Speichern und Formularhinweis im Patient-Plugin), sind daran angeglichen
    oder als Ausnahme begründet.
    3. Auslöser: wird wieder angesehen, sobald ein weiteres Plugin Banner
    nutzen will; bis dahin gilt die vorläufige Nutzung (Erfolg und
    Formularfehler als kurzer Banner mit Selbstschluss, schwere Fehler als
    Dialog).
  - Summary: Es ist offen, welche Meldungen als kurzer Banner erscheinen
    (zum Beispiel jedes erfolgreiche Speichern, nur Fehler oder nie) und
    welche in einen Dialog gehören. Das Ergebnis wird als feste Regeln
    festgehalten.
  - Resolution: Vom Owner bestätigt am 2026-10-21. Regeln als
    Architekturregel 10 und in den Techdocs („Banner“) festgehalten; die
    bestehenden Banner erfüllen sie, keine Codeänderung.
  - Deleted: 2026-11-03.

- `TASK-057` **Features im Manifest- und Config-Schema**
  - Uid: 45858519-88e5-47b9-9101-5c74a308b988.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-10-22). Manifest- und
    Config-Schema kennen Features; Tests, tsc und ESLint grün; gemergt in
    modularRefactor (2470b3e3).

- `TASK-058` **Auflösung der aktiven Features mit Fehlerfällen**
  - Uid: 7cf64037-d728-4740-b04c-ae649003b692.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-10-22). resolveFeatures und
    Registry-Anbindung umgesetzt; Tests, tsc und ESLint grün; gemergt in
    modularRefactor (a3d5e55e).

- `TASK-059` **Registry filtert Beiträge nach Feature, Startseitenregel**
  - Uid: a1e66942-0a95-493b-abd7-71b4edb2a53d.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-10-22). Beiträge werden nach
    Feature gefiltert; Tests, tsc und ESLint grün; gemergt in
    modularRefactor (8bbd0910).

- `TASK-060` **Hook useFeature im Core**
  - Uid: 43773eef-2ca6-4274-94da-8f0f58de41e6.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-10-22). Hook useFeature mit
    PluginIdContext und declaredFeatures umgesetzt; Tests, tsc und ESLint
    grün; gemergt in modularRefactor (a53e4f4e).

- `TASK-061` **Warnungen zu Features: Banner und Log ans Backend**
  - Uid: 261d55f5-e216-4e7a-a5d6-0e08177e286d.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-10-22). reportFeatureFindings
    meldet unbekannte Einträge als Banner und Log, nicht eingetragene
    Features nur im Log; Tests, tsc und ESLint grün; gemergt in
    modularRefactor (3444fe56).

- `STORY-003` **Plugin-Registry und Aktivierung per Config**
  - Uid: 45498803-8d3b-423c-a604-33dce274f84d.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-10-22). Alle Kriterien erfüllt
    (Registry, Aktivierung per Config, requires, dynamischer Import, i18n,
    ESLint-Regel); zuletzt um Features pro Plugin erweitert (TASK-056 bis
    TASK-061).

- `TASK-056` **Features pro Plugin: Konzept klären und spezifizieren**
  - Uid: 97b56bc5-ed26-4120-80c5-7ae68c4c25fa.
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-10-22). Konzept in der Spec,
    Regeln 3.6, 4.4 und 6.3 in den Architekturregeln, Folge-Tasks TASK-057
    bis TASK-061 umgesetzt und bestätigt.

- `TASK-074` **Schutz vor Datenverlust auch bei reinen Query-Wechseln**
  - Uid: 50f86a29-44da-430b-be37-0884c0948bc2.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Urgent.
  - Dependencies: None.
  - Goal: Der Core-Schutz vor Datenverlust (TASK-054) hält auf Wunsch der
    meldenden Seite auch Wechsel an, bei denen sich nur die Query ändert:
    Patientenwechsel über das Patientenfeld (`piz`), Ansichts-Parameter
    einer Seite (z. B. `process`, `form` des ProcessManagers) und der
    Zurück-Knopf des Browsers innerhalb einer Seite. Erster Nutzer ist der
    ProcessManager (STORY-013, TASK-068); entschieden in den Notizen von
    STORY-013 (2026-10-22).
  - Completion criteria: 1. `useUnsavedChanges(isDirty, options)` nimmt die
    Option `scope: "path" | "query"` an (Standard `"path"`); mit `"query"`
    hält die Meldung auch Wechsel an, bei denen sich nur die Query ändert;
    ohne die Option bleibt das Verhalten wie heute (nur Pfadwechsel).
    2. Bei einer solchen Meldung fragt der Core-Dialog vor jedem Wechsel der
    Adresse, auch beim Patientenwechsel und beim Zurück-Knopf; „Weiter
    bearbeiten“ lässt Adresse und Eingaben unverändert.
    3. Der Core bietet eine Hilfe, mit der eine Seite bewusst selbst
    navigiert (z. B. nach dem Speichern), ohne dass gefragt wird: Der Schutz
    wird für genau diese eine Navigation übersprungen, die Meldung der Seite
    bleibt bestehen, und das Überspringen wird auch zurückgesetzt, wenn die
    Navigation nicht stattfindet.
    4. Mehrere Meldungen mit und ohne Option ergeben weiterhin eine einzige
    Rückfrage.
    5. Tests für Query-Wechsel, Zurück-Knopf, die Navigations-Hilfe (auch
    ohne stattfindende Navigation) und das unveränderte Verhalten ohne
    Option.
    6. `docs/techdocs/interfaces.md` (Abschnitt „Ungespeicherte Änderungen“)
    beschreibt Option und Hilfe; die dort genannte Lücke ist aktualisiert.
  - Summary: Der Schutz vor verlorenen Eingaben greift auch, wenn sich nur
    die Adresszeile hinter dem Fragezeichen ändert, etwa beim
    Patientenwechsel oder bei Zurück.
  - Resolution: Vom Owner bestätigt (2026-10-22). Option scope (path|query)
    am Hook useUnsavedChanges, Guard hält Query-Wechsel und Zurück an,
    Core-Hilfe useNavigateUnguarded überspringt den Schutz für eine
    Navigation; Tests, Lint und Build grün; gemergt in modularRefactor
    (03aa0350). Nutzer folgen mit TASK-075 und TASK-068.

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
  - Goal: Die Teile des ProcessManagers sind einzeln schaltbare Features
    (Regel 3.6, Spec TASK-056): `processes` (Sidebar-Eintrag „Prozesse“ mit
    Seite) und `process-overview` (Sidebar-Eintrag „Prozessübersicht“).
    Formular-Engine und Vorlagenauswahl gehören zu keinem Feature und
    bleiben als öffentliche API erhalten. Erst umsetzbar, wenn das Plugin
    existiert und die Feature-Tasks aus STORY-003 fertig sind. Zuordnung:
    Specs von STORY-013 („Features“) und STORY-015.
  - Completion criteria: 1. Das Manifest des ProcessManagers deklariert
    `processes` und `process-overview`; die Config der Entwicklung trägt
    beide mit `true` ein (fail-safe: nicht eingetragen heißt aus).
    2. Der Eintrag „Prozesse“ nennt `processes`, der Eintrag
    „Prozessübersicht“ nennt `process-overview`.
    3. Mit ausgeschalteter Prozessübersicht fehlt ihr Sidebar-Eintrag und
    die Seite ist nicht aufrufbar; ebenso für „Prozesse“.
    4. Ist `processes` aus, wirkt der Doppelklick in der Prozessübersicht
    wie der einfache Klick (Prüfung über `useFeature`).
    5. `FormView` und die Vorlagenauswahl sind auch mit beiden Features aus
    über die öffentliche API nutzbar.
  - Summary: Der ProcessManager wird der erste Nutzer der Feature-Schalter.
  - Deleted: 2026-10-22.

- `TASK-063` **Plugin-Gerüst, Prozessliste und Vorlagenauswahl**
  - Uid: 58867f1f-1d05-4a78-842d-cf23b35ab5ed.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Plugin `process-manager` (requires `patient`) existiert mit
    eigener API auf der Core-Verbindung und dem Sidebar-Eintrag „Prozesse“
    in `patient.overview`. Es zeigt die Prozesse des aktuellen Patienten,
    legt einen neuen Prozess aus einer Vorlage an (neue `process_value_id`
    im Frontend, `isNew` nur beim ersten Speichern) und hält den gewählten
    Prozess in der URL. Das Plugin deklariert seine Features `processes` und
    `process-overview` (Regel 3.6), der Eintrag „Prozesse“ gehört zu
    `processes`.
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
    noch gewählt; ein neuer, ungespeicherter Prozess steht als
    `process=new&template=<process_id>` darin und erscheint nach dem
    Neuladen wieder leer aus derselben Vorlage.
    6. Das Manifest deklariert die Features `processes` und
    `process-overview`; der Eintrag „Prozesse“ trägt `feature: "processes"`;
    die Config der Entwicklung trägt beide mit `true` ein; mit `processes`
    aus fehlt der Eintrag und die Seite ist nicht aufrufbar (Spec TASK-056).
    7. Tests für Liste, Auswahl und URL; Test-IDs nach Regel 7.
  - Summary: Vorgänge eines Patienten sehen, auswählen und neu anlegen.
  - Resolution: Vom Owner am 2026-10-22 bestätigt, nach eigener Prüfung in
    der App. Umgesetzt in 0f9d71ad (Plugin process-manager, Prozessliste,
    Auswahl in der URL, Vorlagenauswahl).

- `TASK-064` **Kern der Formular-Engine: Modell, Validierung, Umrechnung von Eingaben**
  - Uid: a176be1e-bd3f-4b3b-81c4-20f23ae00708.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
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
    3. Die Validierung meldet je Formular gültig/ungültig und je
    fehlerhaftem Feld den Grund (Pflicht, Regex, eindeutiger Wert).
    4. Alles ist mit Vitest abgedeckt; die Tests wurden vor dem Code
    geschrieben.
    5. Kein Store, kein Backend, keine Komponenten.
  - Summary: Die Regeln der Formulare, ohne Oberfläche und gut testbar.
  - Resolution: Vom Owner bestätigt am 2026-10-22: Typen, replaceFieldValue,
    applyBoolPresets und validateForm umgesetzt, Tests zuerst, alle Tests
    grün.

- `TASK-065` **`FormView`, Feldtyp-Register und Feldkomponenten**
  - Uid: 48715231-17c2-4c2b-9988-9863c0567243.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt am 2026-10-22: FormView,
    Feldtyp-Register und Feldkomponenten umgesetzt, Tests zuerst, alle Tests
    grün. Auswahlfelder vorerst nativ, Entscheidung in TASK-076.

- `TASK-066` **Gerippe eines Prozesses und Baum-Modell**
  - Uid: 589cabc9-fc14-4a99-a65a-5e30306ccf7a.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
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
    5. Jeder Formularknoten trägt ein fertiges Anzeige-Label. Bei
    Unterformular-Einträgen bildet es die Zwischenlösung wie künftig das
    Backend: ohne Option `child_formvalue_label` „Label : Datum“ (Feld-Label
    und `created_at`, z. B. „Vorerkrankungen : 2026-10-12 14:03“), mit der
    Option aus den gewählten Feldwerten des Eintrags in Feldreihenfolge,
    verbunden mit „ - “.
    6. Das Innere der Funktion ist austauschbar, ohne dass Aufrufer sich
    ändern.
  - Summary: Den Bauplan eines Vorgangs ermitteln, ohne die Daten zu laden.
  - Resolution: Vom Owner bestätigt am 2026-10-22: ProcessTree, Labels,
    Zusammenbau und getProcessTree umgesetzt, Tests zuerst, alle Tests grün.
    Abgleich mit echten Backend-Antworten offen (STORY-013).

- `TASK-067` **Baum-Navigation und Anzeige eines Knotens**
  - Uid: 00a2d4b5-9a97-4e98-9f00-cfb3d746448d.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Summary: Der Baum eines Prozesses auf der Seite: Knoten anklicken,
    Formular laden und anzeigen.
  - Resolution: Vom Owner bestätigt am 2026-10-22: Baum und Formular auf der
    Seite, Knoten in der Adresse, Prozesse im Tab Details von patient, Baum
    im Panel und aufgewertet. Aussehen in der App vom Owner gesehen.

- `TASK-075` **Stammdaten-Formular meldet ungespeicherte Änderungen mit Query-Schutz**
  - Uid: 1ad21f09-eccb-4951-8385-01509ba91e9f.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-10-22.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-074`.
  - Goal: Die Seite „Patienten“ nutzt die Option aus TASK-074, damit das
    Stammdaten-Formular (`?edit=1`, `?edit=new`) auch beim Wechsel über das
    Patientenfeld in der Kopfzeile und beim Zurück-Knopf nicht ohne
    Rückfrage schließt. Die eigene Rückfrage in `useCoreDataEditing`
    entfällt, wo der Core sie übernimmt. Entschieden in TASK-074
    (2026-10-22).
  - Completion criteria: 1. `useCoreDataEditing` meldet ungespeicherte
    Eingaben mit der Option aus TASK-074.
    2. Patientenwechsel über das Patientenfeld und der Zurück-Knopf fragen
    bei ungespeicherten Eingaben vor dem Wechsel; „Weiter bearbeiten“ lässt
    Adresse und Eingaben unverändert.
    3. Zeilenklick, Bearbeiten, Neu und Schließen fragen genau einmal (Core
    oder Seite, nicht beide); Speichern navigiert ohne Rückfrage.
    4. Tests für Patientenfeld, Zurück-Knopf und die bestehenden Aktionen;
    vorhandene Tests von `useCoreDataEditing` sind angepasst.
    5. `docs/techdocs` ist aktualisiert, falls sich dokumentiertes Verhalten
    ändert.
  - Summary: Das Formular für Patienten-Stammdaten fragt auch beim
    Patientenwechsel über das Kopffeld und bei Zurück, bevor getippte
    Änderungen verloren gehen.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-10-22.

- `TASK-069` **Eindeutige Feldwerte**
  - Uid: 8874c9eb-46b5-4772-b330-6d6c17cc64d1.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-10-22: vergebene
    Werte eindeutiger Felder werden beim ersten Betreten geladen, auch bei
    einem noch nie gespeicherten Formular, und nach dem Speichern verworfen
    (76a210bf). Parameter-Schreibweise und Verhalten des Backends zu diesem
    Zeitpunkt nicht geprüft.

- `TASK-068` **Speichern, Validierung und Schutz vor Datenverlust**
  - Uid: f5e1568d-e39f-4708-8bc6-ce5d8ee23289.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-067`, `TASK-074`.
  - Goal: Ein Formular lässt sich speichern: vorher Validierung mit roter
    Markierung der Felder und kurzem Warn-Banner, danach Markierung als
    gespeichert. Wer ungespeicherte Änderungen verlässt (anderer Knoten,
    Prozess, Seite), wird über `core/unsavedChanges` gewarnt. Entsteht beim
    Speichern ein neues Formular, wird der Baum neu gezogen und die Ansicht
    bleibt beim Knoten (Unterformular über seine ID, Hauptformular über
    `form_id`).
  - Completion criteria: 1. Speichern validiert; bei Fehlern wird nicht
    gespeichert, alle fehlerhaften Felder sind rot markiert (auch
    unberührte) und ein kurzer Warn-Banner „Bitte prüfen Sie die markierten
    Felder“ erscheint, wie in `patient`.
    2. Backend-Fehler beim Speichern erscheinen als Dialog; Erfolg gilt nur,
    wenn das Backend keinen Fehler meldet.
    3. Baum und Formular zeigen, ob gespeichert ist.
    4. Verlassen mit ungespeicherten Änderungen fragt nach; Abbrechen bleibt
    beim Formular.
    5. Nach dem ersten Speichern eines Formulars aus der Vorlage steht es
    mit `form_value_id` im neu gezogenen Baum und bleibt gewählt; bei einem
    neuen Prozess wird `process=new&template=…` durch
    `process=<process_value_id>` ersetzt, ohne neuen Verlaufseintrag.
    6. Tests für Speichern, Validierung, Warnung und Position nach dem
    Neuziehen.
  - Summary: Formulare sichern, ohne den Platz im Vorgang zu verlieren.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-10-22: Speichern
    mit Validierung, Dialog bei Backend-Fehlern, Rückfrage bei
    ungespeicherten Änderungen und stabile Position (7509d06b). Gegen das
    echte Backend zu diesem Zeitpunkt nicht geprüft.

- `TASK-071` **Unterformular-Einträge kopieren**
  - Uid: 5467b3e2-9a89-452d-a25f-6267dde60471.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-070`.
  - Goal: Ein Unterformular-Eintrag lässt sich kopieren (neue
    `form_value_id`, eigene Unterformulare der Kopie leer). Die Beschriftung
    der Einträge liefert das Gerippe (TASK-066); der Baum zeigt nur dessen
    Label.
  - Completion criteria: 1. Kopieren legt einen neuen, ungespeicherten
    Eintrag mit den Werten des Originals an; seine Unterformular-Felder sind
    leer.
    2. Nach dem Speichern zeigt der Baum die Kopie mit dem Label aus dem neu
    geladenen Gerippe.
    3. Tests für das Kopieren.
  - Summary: Einträge kopieren und an ihren Werten erkennen.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-10-23: Ein
    gespeicherter Eintrag lässt sich kopieren; eindeutige Felder behalten
    den Wert, die vergebenen Werte werden sofort geladen (8eb544dc). Gegen
    das echte Backend zu diesem Zeitpunkt nicht geprüft.

- `TASK-070` **Neue Unterformular-Einträge anlegen**
  - Uid: b311cda3-46dd-4c40-a1fd-ef8291de0ce9.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-10-23: Neue
    Unterformular-Einträge lassen sich über den Knopf im Formular und das
    „+“ im Baum anlegen, speichern und verwerfen (f66639e2). Gegen das echte
    Backend zu diesem Zeitpunkt nicht geprüft.

- `TASK-072` **Prozessübersicht: Tabelle mit Spalten je Feld**
  - Uid: 94f37a8d-9570-4bac-9f31-c10d9e83a64c.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Ein zweiter Sidebar-Eintrag „Prozessübersicht“ (Feature
    `process-overview`) in `patient.overview` zeigt nach Wahl einer Vorlage
    eine Tabelle aller Patienten mit diesem Prozess: Patientenspalten und je
    Feld eine Spalte, gefiltert und geblättert über das Backend. Die
    geteilte Tabelle in `src/shared` wird um feste Zusatzparameter
    (`pid=<process_id>`) erweitert.
  - Completion criteria: 1. Der Eintrag „Prozessübersicht“ erscheint in der
    Sidebar.
    2. Nach Wahl einer Vorlage zeigt die Tabelle die Patienten mit diesem
    Prozess, Patientenspalten und je Feld eine Spalte passend zum Feldtyp.
    3. Filtern und Blättern laufen über das Backend; die Anfrage trägt den
    festen Parameter `pid`.
    4. Die geteilte Tabelle kann feste Zusatzparameter, ohne dass sich die
    Patiententabelle ändert.
    5. Der Eintrag trägt `feature: "process-overview"`; mit dem Feature aus
    fehlt er und die Seite ist nicht aufrufbar.
    6. Tests für Spaltenaufbau und Zusatzparameter; Test-IDs nach Regel 7.
  - Summary: Alle Patienten eines Vorgangstyps als Tabelle.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-10-23: Die
    Prozessübersicht zeigt zu einer Vorlage eine Tabelle aller Patienten mit
    Patientenspalten und einer Spalte je Feld; Filtern, Sortieren und
    Blättern laufen über das Backend mit dem festen Parameter pid
    (0e8ff14e). Gegen das echte Backend zu diesem Zeitpunkt nicht geprüft.

- `TASK-073` **Prozessübersicht: Formulare ausblenden, Patient wählen und öffnen**
  - Uid: e79e3051-9e12-48d9-8fb8-0454515e95b1.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-22.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `TASK-072`.
  - Goal: In der Prozessübersicht lassen sich die Spalten einzelner
    Formulare ein- und ausblenden. Ein Klick auf eine Zeile wählt den
    Patienten über die öffentliche API von `patient`, ein Doppelklick öffnet
    „Prozesse“ dieses Patienten, solange das Feature `processes` aktiv ist.
  - Completion criteria: 1. Je Formular lässt sich seine Spaltengruppe ein-
    und ausblenden.
    2. Ein Klick auf eine Zeile wählt den Patienten (PIZ in der URL über
    `usePatientActions`).
    3. Ein Doppelklick auf eine Zeile öffnet „Prozesse“ dieses Patienten;
    ist das Feature `processes` aus (`useFeature`), wirkt er wie der
    einfache Klick.
    4. Tests für Ausblenden und Patientenwahl.
  - Summary: Die Tabelle eingrenzen und von dort zum Patienten springen.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-10-23: Formulare
    lassen sich ausblenden, ein Klick wählt den Patienten, ein Doppelklick
    öffnet Prozesse dieses Patienten, solange das Feature processes aktiv
    ist (063ec9e9). In der App und gegen das echte Backend zu diesem
    Zeitpunkt nicht geprüft.

- `TASK-076` **Auswahlfelder: natives Select und MUI-Menü in der App vergleichen und entscheiden**
  - Uid: dd73ab30-c006-40fe-bdba-bf28bf18984f.
  - Type: Task.
  - Parent: `STORY-013`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-02: Die
    Auswahl- und Ja/Nein-Felder bleiben native Selects, nichts wird umgebaut.
    Der Owner hat nur die native Variante in der App getestet, das MUI-Menü
    nicht gesehen; er hat so entschieden.

- `STORY-013` **Prozesse erfassen: Prozessliste, Formulare im Baum, Speichern**
  - Uid: dc812552-7f29-483e-9605-36b1b7a23b66.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-02: Alle
    Pflicht-Tasks (TASK-063 bis TASK-069, TASK-076) sind abgeschlossen; der
    Owner hat die Story abgeschlossen.

- `EPIC-008` **Test**
  - Uid: 7e860109-0ac9-4945-ac13-479b8d58c714.
  - Type: Epic.
  - Status: Open.
  - Created: 2026-11-03.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Leeres Test-Epic ohne Inhalt.
  - Completion criteria: 1. Das Epic ist leer und dient nur zum Ausprobieren.
  - Summary: Leeres Epic zum Testen.
  - Deleted: 2026-11-03.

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
  - Deleted: 2026-11-03.

- `TASK-080` **Aktionen für Einträge oben im Baum und im Formular-Kopf**
  - Uid: 8760a40a-dc98-45f3-a686-73634318076e.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-03 abgeschlossen: Die Leiste steht nur
    im Kopf des Formulars und enthält nur Kopieren; neue Einträge über den
    Knopf am Unterformular-Feld. Der Vergleich der Orte ist damit
    entschieden, die übrigen Orte und das „+“ der Leiste sind entfernt.

- `TASK-078` **Unterformular-Einträge kopieren**
  - Uid: b40f52f3-c691-400c-b77e-22ccc8b899ff.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-23.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Wer ein ausgefülltes Unterformular oft mit nur wenigen geänderten
    Werten neu ausfüllen muss, kann den angezeigten Eintrag als Ganzes
    kopieren, die Werte ändern und speichern. Kopieren steht in der Leiste
    im Kopf des Formulars (Ort nach TASK-080). Die Kopie ist wie in TASK-071
    ein ungespeicherter Eintrag mit den Werten des Originals, ohne dessen
    eigene Unterformular-Einträge.
  - Completion criteria: 1. Für einen gespeicherten Unterformular-Eintrag
    steht in der Leiste im Formular-Kopf ein Kopier-Symbol mit Hovertext
    „Neuen Eintrag mit den Werten dieses Eintrags anlegen“.
    2. Bei Feldern mit „nur ein Eintrag“ gibt es keine Kopier-Aktion; bei
    einem ungespeicherten Eintrag ist sie ausgegraut mit Grund.
    3. Der Knopf „Kopieren“ im Formular entfällt.
    4. Die Kopie verhält sich wie in TASK-071 (ungespeichert, Werte des
    frisch geladenen Originals, eigene Unterformulare leer, Wert eindeutiger
    Felder bleibt und wird markiert).
    5. Tests für Symbol, Fehlen, Ausgrauen und Kopieren; Test-IDs nach Regel
    7.
  - Summary: Kopieren eines Unterformular-Eintrags über die Leiste im
    Formular-Kopf.
  - Resolution: Vom Owner am 2026-11-03 abgeschlossen: Kopieren über die
    Leiste im Formular-Kopf (nach TASK-080), Verhalten wie in TASK-071. Das
    Speichern einer Kopie ist nur mit Test-Backend geprüft, nicht gegen das
    echte Backend.

- `TASK-079` **Baum: lange Namen lesbar machen**
  - Uid: c4ea65f6-c788-4972-bfe6-b4b8660cfbc8.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-23.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Abgeschnittene Namen im Baum werden lesbar: Beim Überfahren legt
    sich der volle Name über die Zeile und die Zeilen daneben, auch über den
    Rand des Panels hinaus. Die Breite des Baums lässt sich ziehen.
  - Completion criteria: 1. Ein abgeschnittener Name zeigt beim Überfahren
    den vollen Text über der Zeile, nur wenn er wirklich abgeschnitten ist.
    2. Die Breite der Leiste mit dem Baum lässt sich ziehen (Maus und
    Pfeiltasten, mit Grenzen).
    3. Tests; Test-IDs nach Regel 7.
  - Summary: Lange Namen im Baum klappen beim Überfahren auf, Leiste
    verbreiterbar.
  - Resolution: Vom Owner am 2026-11-03 abgeschlossen: Aufklappen
    abgeschnittener Namen beim Überfahren (Tooltip-Variante entfernt),
    Breite des Baums ziehbar.

- `TASK-081` **ProcessBuilder: Aufteilung und Reihenfolge der Besprechung klären**
  - Uid: 9c94a634-c792-4149-b9f2-30c58b452fee.
  - Type: Task.
  - Parent: `EPIC-003`.
  - Required for parent: No.
  - Status: Completed.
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
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04 unter der
    Bedingung, dass alle Entscheidungen auf die passenden Specs verteilt sind;
    Abgleich durchgeführt und Lücken in der Spec von `STORY-017` ergänzt.

- `TASK-084` **Kombinierte Ansicht: Prozess-Karten mit Baum, Karte „Neuer Prozess“**
  - Uid: d005f726-4dea-45a0-a14f-6cc75f3397d3.
  - Type: Task.
  - Parent: `EPIC-002`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die beiden Baum-Varianten der Seite „Prozesse“ sind zu einer
    Ansicht kombiniert: Jeder Prozess des Patienten ist eine Karte, unter
    der gewählten hängt ihr Formular-Baum, sodass mehrere Prozesse auf einen
    Blick sichtbar sind. Oben steht eine Karte „Neuer Prozess“ mit
    Vorlagenwahl; Plus startet die gewählte Vorlage. Die Karten lassen sich
    sortieren.
  - Completion criteria: 1. Je Prozess eine Karte; die gewählte ist
    abgehoben (dunkleres Grau mit Rahmen), unter ihr hängt der Baum. Ein
    Klick auf eine andere Karte wählt sie und schließt die vorherige; ein
    Klick auf die gewählte klappt nur auf oder zu, Auswahl und Formular
    bleiben.
    2. Karte „Neuer Prozess“ oben: Vorlagenwahl per Dropdown (zuerst die
    Vorlage des gewählten Prozesses, sonst „Vorlage wählen“), Plus startet;
    ein neuer Prozess steht oben, klappt auf, das erste Formular ist
    gewählt.
    3. Sortier-Knopf: nach Zeit oder nach Vorlage gruppiert, neueste oder
    älteste oben; Vorgabe nach Zeit, neueste oben; gemerkt bis zum Neuladen.
    4. Der Kopf (Karte „Neuer Prozess“, Sortier-Knopf) steht, Karten und
    Baum scrollen; keine Überschriften, kein „alle zuklappen“.
    5. Tests; Test-IDs nach Regel 7.
  - Summary: Prozesse als Karten mit Baum darunter, oben Karte „Neuer
    Prozess“ mit Vorlagenwahl und Plus, Sortieren nach Zeit oder Vorlage.
  - Resolution: Vom Owner am 2026-11-04 abgeschlossen: Prozess-Karten mit
    Baum unter der gewählten, Karte „Neuer Prozess“ mit Vorlagenwahl und
    Plus, Sortieren nach Zeit oder Vorlage (Commits 2e6b54b, 1a384d7,
    3872c9b). Ein voller Testlauf unter normaler Last steht noch aus.

- `TASK-091` **Core: Plugin-Einstellungen nach Regel 6.2**
  - Uid: a4346f07-a9ab-42ab-bb45-aa8955247bb5.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Core liest `plugins.<id>.settings`, prüft sie gegen das
    Schema aus der Definition des Plugins (mit Vorgaben) und gibt sie über
    einen Hook an die Komponenten des Plugins. Ungültige Einstellungen
    machen das Plugin `failed`, die App läuft weiter. Einzelheiten: Spec
    `STORY-017`, Abschnitt 3.
  - Completion criteria: 1. Schema und Typ von `plugins.json` kennen
    `settings`; die Definition kennt ein optionales Schema der
    Einstellungen.
    2. Gültige Einstellungen und Vorgaben kommen über den Hook an; ungültige
    machen das Plugin `failed` mit klarer Meldung.
    3. Tests zuerst (Prüfung, Vorgaben, Hook); bestehende Tests laufen.
    4. Doku in `configuration.md` und `interfaces.md`.
  - Summary: Der Core kennt jetzt Einstellungen je Plugin: Sie stehen in
    `plugins.json`, werden gegen das Schema der Plugin-Definition geprüft
    (mit Vorgaben) und kommen über `usePluginSettings()` bei den
    Komponenten an. Ungültige Einstellungen schalten nur ihr Plugin ab.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-092` **Builder: Plugin-Gerüst mit eigenem Tab**
  - Uid: 8be016bb-0c20-42df-a256-52b1fe604bae.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-091`.
  - Goal: Plugin `process-builder` mit Manifest (`requires:
    ["process-manager"]`, keine Features), eigenem Haupt-Tab mit Sidebar und
    einem Eintrag mit leerer Editor-Seite, Einstellung `nameSeparator`
    (Vorgabe `|$|`), Eintrag im Katalog von `src/app` und abgeschaltet in
    `configs/plugins.example.json`. Einzelheiten: Spec `STORY-017`,
    Abschnitte 2 und 4. Namen vorerst nach Vorschlag: Tab `templates`
    („Vorlagen“), Eintrag `editor` („Editor“); der Aufbau der Routen wird in
    `STORY-021` neu gedacht.
  - Completion criteria: 1. Tab erscheint nur mit eingeschaltetem Builder;
    ist `process-manager` aus, ist auch der Builder aus und die App läuft.
    2. Die Einstellung `nameSeparator` ist mit Vorgabe lesbar.
    3. Tests; Test-IDs nach Regel 7; Texte de, en, fr.
  - Summary: Der Builder ist als Plugin `process-builder` da: eigener Tab
    „Vorlagen“ mit Sidebar-Eintrag „Editor“ (vorerst eine leere Seite), nur
    sichtbar, wo er eingeschaltet ist, und die Einstellung `nameSeparator`.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-093` **Builder: Vorlagenmodell als reine Funktionen**
  - Uid: 5f13e709-f00d-43db-898c-017d6d4d6ec8.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Typ der Vorlage und reine, getestete Funktionen ohne React:
    Erzeugen (eigenes Modul, IDs per `uuid`), alle Änderungen, Reihenfolge
    ohne `-1`, Namensbildung mit Trenner und Prüfung vor dem Speichern.
    Einzelheiten: Spec `STORY-017`, Abschnitt 5.
  - Completion criteria: 1. Jede Funktion aus Abschnitt 5.2 bis 5.5 hat
    Tests, geschrieben vor dem Code.
    2. Ein Test prüft für eine verschachtelte Beispielvorlage, dass alle
    Namen eindeutig sind.
    3. Keine Abhängigkeit zu React, Store oder Backend.
  - Summary: Das Vorlagenmodell des Builders steht als reine, getestete
    Funktionen: Vorlage anlegen, Formulare, Felder und Optionen ändern,
    umsortieren und verschieben, Namen bilden, vor dem Speichern prüfen und
    nummerieren. Entfernen deaktiviert nur.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-094` **Builder: Vorlage laden, neu anlegen und speichern**
  - Uid: 3ac74f4a-321b-47a4-8fae-2ce21b509e1e.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-092`, `TASK-093`.
  - Goal: Eigene API (Vorlage zusammensetzen, `persistProcessTemplate`),
    Arbeitszustand `useTemplateDraft()`, „Neu“ und „Öffnen“
    (`TemplatePicker`), URL-Parameter `template`, Meldungen und Fehler über
    den Core, Datenverlust-Schutz des Core; danach lädt `process-manager`
    seine Vorlagenliste neu (kleine Erweiterung seiner öffentlichen API).
    Einzelheiten: Spec `STORY-017`, Abschnitte 6 und 6.1.
  - Completion criteria: 1. Eine bestehende Vorlage öffnen, den Namen
    ändern, speichern; Neuladen zeigt den gespeicherten Stand.
    2. Eine neue Vorlage speichern; danach steht ihre ID in der URL und sie
    erscheint im ProcessManager unter „Neuer Prozess“.
    3. Prüffehler, Ablehnung und Verbindungsfehler laufen wie in Abschnitt
    6.1.
    4. Ungespeicherte Änderungen lösen die Rückfrage des Core aus.
    5. Tests; Test-IDs nach Regel 7.
  - Summary: Der Builder kann eine bestehende Vorlage öffnen oder eine neue
    beginnen, ihren Namen und das Label des ersten Formulars ändern und
    speichern. Prüffehler, Ablehnung und Verbindungsfehler laufen über den
    Core, ungespeicherte Änderungen lösen seine Rückfrage aus, und
    „Neuer Prozess“ im ProcessManager zeigt eine gespeicherte Vorlage.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-095` **Builder: Baum der Vorlage und Hauptformulare**
  - Uid: d5e468a3-8c75-4a8b-9c51-8c42cbfe68ab.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-094`.
  - Goal: Baum auf `SimpleTreeView` mit Hauptformularen und
    Unterformularen (benannt wie ihr Feld), Auswahl über den URL- Parameter
    `form`, Name der Vorlage, Formular hinzufügen, umbenennen, entfernen.
    Einzelheiten: Spec `STORY-017`, Abschnitt 7.
  - Completion criteria: 1. Formulare lassen sich anlegen, umbenennen,
    entfernen und speichern.
    2. Die Auswahl steht in der URL und überlebt ein Neuladen;
    Formularwechsel ohne Rückfrage.
    3. Unterformulare erscheinen verschachtelt unter ihrem Formular.
    4. Tests; Test-IDs nach Regel 7.
  - Summary: Der Builder zeigt links den Baum der Formulare (Hauptformulare mit
    ihren Unterformularen verschachtelt) und rechts das gewählte Formular.
    Formulare lassen sich hinzufügen, umbenennen und entfernen; die Auswahl
    steht in der Adresse und überlebt ein Neuladen.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-096` **Builder: Feldliste und Eigenschaftsbereich**
  - Uid: fe7275fb-5d99-4e53-b73e-8f56d0af85c6.
  - Type: Task.
  - Parent: `STORY-017`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-095`.
  - Goal: Feldliste nach Variante C mit eigenständiger Box für die
    Einstellungen, „+ Feld“ mit Typmenü, alle Einstellungen je Feldtyp
    (Pflicht, eindeutig, Ja/Nein-Voreinstellung, Optionen, Höchstdatum, „nur
    ein Eintrag“, „Label des Eintrags“), Feld entfernen; Subformular-Feld
    legt sein Unterformular sofort an. Einzelheiten: Spec `STORY-017`,
    Abschnitt 8.
  - Completion criteria: 1. Eine Vorlage mit allen acht Feldtypen und ihren
    Einstellungen lässt sich bauen und speichern; Neuladen zeigt alles
    wieder.
    2. Die Box der Einstellungen kennt ihren Ort nicht (eigene Komponente
    mit Props).
    3. Tests; Test-IDs nach Regel 7; Texte de, en, fr.
  - Summary: Im Builder zeigt jedes Formular seine Felder als Liste mit „+ Feld“
    (Menü der acht Typen). Rechts stehen die Einstellungen des gewählten
    Felds je nach Typ: Pflicht, eindeutig, Voreinstellung, Möglichkeiten,
    Höchstdatum, „nur ein Eintrag“ und „Label des Eintrags“.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `STORY-017` **Builder: Vorlagen anlegen, öffnen, bearbeiten und speichern**
  - Uid: c27c540f-9300-4ab7-b755-1529793b6358.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-097` **Builder: Umsortieren per Ziehen und Tastatur**
  - Uid: 504bd266-69ef-4f20-95b3-e2f67d0bb0a5.
  - Type: Task.
  - Parent: `STORY-018`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-096`.
  - Goal: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
    installieren (Regel 9, freigegeben) und Felder in der Feldliste,
    Hauptformulare im Baum und Optionen im Eigenschaftsbereich umsortierbar
    machen, mit typisierten Drag-Daten und Tastatur. Einzelheiten: Spec
    `STORY-018`, Abschnitte 2 und 3.
  - Completion criteria: 1. Umsortieren per Maus und Tastatur an allen drei
    Orten; Reihenfolge bleibt nach dem Speichern.
    2. Unterformulare lassen sich im Baum nicht umsortieren.
    3. Tests; Test-IDs nach Regel 7.
  - Summary: Felder, Hauptformulare und Möglichkeiten lassen sich am Griff ziehen
    oder mit der Tastatur umsortieren; die Reihenfolge bleibt beim Speichern.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-098` **Builder: Palette und Verschieben über den Baum**
  - Uid: 055b8f22-e2de-4d52-becb-cc80b6f7666c.
  - Type: Task.
  - Parent: `STORY-018`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-097`.
  - Goal: Palette der acht Feldtypen zum Ziehen (gleiche Funktion wie „+
    Feld“); Felder aus der Liste und Unterformular-Knoten auf ein aktives
    Formular im Baum ziehen, mit den Regeln für Subformular- Felder.
    Einzelheiten: Spec `STORY-018`, Abschnitt 4.
  - Completion criteria: 1. Feldtyp aus der Palette landet an der
    Ablagestelle.
    2. Felder und Unterformulare lassen sich in ein anderes Formular ziehen;
    nicht in sich selbst.
    3. Tests; Test-IDs nach Regel 7.
  - Summary: Feldtypen aus einer Palette in die Liste oder auf ein Formular ziehen;
    Felder und Unterformulare per Ziehen in ein anderes Formular im Baum verschieben.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `STORY-018` **Builder: Vorlagen per Ziehen umbauen**
  - Uid: f71aa9a0-9966-4022-b925-d210c9749ffd.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-100` **SubformField: Knopf konfigurierbar (SubformOpenProvider)**
  - Uid: 07ea39eb-f103-4cba-a3c8-bc6515767739.
  - Type: Task.
  - Parent: `STORY-019`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-04.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: `SubformField` bekommt einen kleinen, optionalen Kontext
    `SubformOpenProvider` mit Text und Aktion des Knopfs; ohne ihn bleibt
    alles wie heute. Mit ihm zeigt das Feld nur sein Label und den Knopf (ohne
    Eintragszahl) und braucht weder Knoten noch Aktionen der Prozess-Seite.
    Einzelheiten: Spec `STORY-019`, Abschnitt 3. (Umgewidmet am 2026-11-04 mit
    Zustimmung des Owners; vorher: `FormView`-Prop `fieldComponents`, wieder
    entfernt.)
  - Completion criteria: 1. Mit dem Kontext zeigt `SubformField` Label und
    Knopf mit dem gegebenen Text, ohne Eintragszahl, und ruft die Aktion mit
    dem Feld auf.
    2. Ohne den Kontext verhält sich `SubformField` wie bisher; die Erfassung
    ist unverändert.
    3. Der Kontext ist in `docs/techdocs/interfaces.md` („Formular-Engine“)
    beschrieben; Tests; Test-ID nach Regel 7.
  - Summary: Das Subformular-Feld der Erfassung lässt sich auch ohne Prozess
    zeigen, mit eigenem Knopf und eigener Aktion.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-101` **Builder: Umschalter Bearbeiten/Vorschau und Vorschau-Ansicht**
  - Uid: d43aeb57-fda0-480b-b7be-dfd0c6c4f009.
  - Type: Task.
  - Parent: `STORY-019`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-100`.
  - Goal: Umschalter „Bearbeiten / Vorschau“ auf der Bearbeitungsseite; der Modus steht als Ansichts-Parameter `mode=preview` in der URL. In der Vorschau bleibt der Baum links, rechts zeigt `FormView` das gewählte Formular aus dem Entwurf. Einzelheiten: Spec `STORY-019`, Abschnitt 2.
  - Completion criteria: 1. Umschalten zwischen Bearbeiten und Vorschau; Neuladen bleibt im Modus; `mode` fällt beim Wechsel der Ansicht weg.
    2. Die Vorschau zeigt das gewählte Formular aus dem Entwurf; Regeln wie Pflicht, Sperren, Voreinstellungen und Höchstdatum wirken.
    3. Tests; Test-IDs nach Regel 7; Texte de, en, fr.
  - Summary: Auf der Bearbeitungsseite lässt sich zwischen Bearbeiten und Vorschau umschalten; die Vorschau zeigt das Formular wie in der Erfassung.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-102` **Builder: Prüfen, Testeingaben und Moduswechsel**
  - Uid: 671d6040-d51a-4281-af57-8fbce5fb60bd.
  - Type: Task.
  - Parent: `STORY-019`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-101`.
  - Goal: Knopf „Prüfen“ zeigt die Fehler wie beim Speichern (`showAllErrors`) und sendet nichts. Testeingaben bleiben in der Vorschau, verfallen beim Zurückwechseln, ändern den Entwurf nicht und zählen nicht als ungespeicherte Änderung. Einzelheiten: Spec `STORY-019`, Abschnitt 2.
  - Completion criteria: 1. „Prüfen“ markiert alle Fehler; es wird nichts gesendet.
    2. Testeingaben bleiben beim Wechsel zwischen Formularen der Vorschau nicht verloren, verfallen beim Zurück zu „Bearbeiten“.
    3. Der Entwurf bleibt unverändert; der Schutz vor Datenverlust meldet nichts durch Testeingaben.
    4. Tests; Test-IDs nach Regel 7; Texte de, en, fr.
  - Summary: In der Vorschau lässt sich ein Formular mit Testwerten ausfüllen und prüfen, ohne dass etwas gespeichert oder der Entwurf verändert wird.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-103` **Builder: „Unterformular öffnen“ in der Vorschau**
  - Uid: 7a02062a-1899-4f7c-99d3-3729eaaf9efc.
  - Type: Task.
  - Parent: `STORY-019`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-100`, `TASK-101`.
  - Goal: Das Subformular-Feld zeigt in der Vorschau sein Label und den Knopf „Unterformular öffnen“, der im Entwurf zum Unterformular springt (`form=` in der URL, ohne Speichern und ohne Rückfrage, `useNavigateUnguarded`). Testeinträge in Unterformularen gibt es nicht. Einzelheiten: Spec `STORY-019`, Abschnitt 2 und 4.
  - Completion criteria: 1. „Unterformular öffnen“ springt zum Unterformular, ohne zu speichern und ohne Rückfrage.
    2. Die Erfassung im ProcessManager ist unverändert (Gesamtabnahme Spec, Abschnitt 4).
    3. Tests; Test-IDs nach Regel 7; Texte de, en, fr.
  - Summary: Am Subformular-Feld der Vorschau führt ein Knopf direkt zum Unterformular im Entwurf.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `STORY-019` **Builder: Vorschau einer Vorlage**
  - Uid: e7ccb42d-aee2-40d0-bfb1-92162229eee3.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-096`.
  - Goal: Umschalter „Bearbeiten / Vorschau“ auf derselben Seite; das
    gewählte Formular erscheint mit `FormView` des ProcessManagers, mit
    Testeingaben und „Prüfen“, ohne zu speichern; am Subformular-Feld ein
    Knopf „Unterformular öffnen“ über einen kleinen, allgemeinen Kontext
    an `SubformField`. Einzelheiten in der Spec dieser Story.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt 4) ist erfüllt.
    2. Der Kontext von `SubformField` ist in `interfaces.md` beschrieben.
  - Summary: Eine Vorlage so ausprobieren, wie sie in der Erfassung
    aussieht, ohne zu speichern.
  - Resolution: Vom Owner zum Abschluss freigegeben am 2026-11-04.

- `TASK-106` **Builder: Bausteinliste „Hinzufügen“ statt Knöpfe**
  - Uid: c51185ac-8491-42a1-8abe-68467a9b3001.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-04.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `TASK-105`.
  - Goal: Links unter „Aufbau“ ein Paper „Hinzufügen“ nach Spec `TASK-099`,
    Abschnitt 4: Gruppe „Formulare“ mit dem Baustein „Formular“, Trennlinie,
    Gruppe „Felder“ mit Zwischentiteln; aufklappbar, eingerückt, Griff beim
    Darüberfahren. „Formular“ ergibt im Baum ein Hauptformular, in der
    Feldliste ein Unterformular, per Klick ein Hauptformular. Feldtypen per
    Klick oder Ziehen wie die bisherige Palette. Die Knöpfe „+ Formular
    hinzufügen“ und „+ Feld“ und die bisherige Palette entfallen.
  - Completion criteria: 1. Liste wie in der Spec dieses Tasks, Abschnitt 2
    2. Klick auf einen Feldtyp fügt hinter dem gewählten Feld ein, sonst am
    Ende; Klick auf „Formular“ legt ein Hauptformular an und wählt es
    3. „Formular“ ergibt im Baum ein Hauptformular an der Linie, in der
    Feldliste ein Unterformular; das Schild zeigt es vorher
    4. Ziehen in Liste und Baum auch per Tastatur
    5. Tests angepasst und grün
  - Summary: Formulare und Felder legt man über eine übersichtliche
    Bausteinliste links an, per Klick oder Ziehen.
  - Resolution: Vom Owner bestätigt am 2026-11-04 nach Sichtprüfung ("sieht
    gut aus"). Bausteinliste Hinzufügen umgesetzt und gemergt (485bf8dd).

- `TASK-104` **Builder: Kopfzeile und Formulartitel**
  - Uid: 523beaee-792d-4386-99be-d1aa2aedb5e0.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-099` **Builder: Layout der Bearbeitungsseite klären**
  - Uid: 7d6c61d1-e043-410b-a054-c552cdfe6608.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-105` **Builder: Drei Spalten mit Papers, Eigenschaften rechts**
  - Uid: 11c8568f-4c30-4d4a-b497-fd471cfe59d4.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-107` **Gemeinsames Aussehen der Bäume in `src/shared`**
  - Uid: acf0d681-5ae7-4e79-a5aa-aa166fa0eb4f.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-108` **Builder: Kopfzeile schlanker, Prozessname und Neu/Öffnen in den Baum**
  - Uid: e2d33f58-e58f-4e5f-a452-fae9e35c1842.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-085` **Prozessübersicht: Bild an den Bildschirm anpassen**
  - Uid: 8c97482b-d44f-404f-a688-905afcaa052b.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: No.
  - Status: Rejected.
  - Created: 2026-11-03.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Bild in der Übersicht ist zu groß und wird an die
    Bildschirmgröße angepasst.
  - Completion criteria: 1. Das Bild passt in die Übersicht, ohne Scrollen
    oder Abschneiden, auf üblichen Bildschirmgrößen.
  - Summary: Das Bild der Übersicht wird an den Bildschirm angepasst.
  - Resolution: Rejected by the project owner on 2026-11-05.

- `TASK-077` **Prozessübersicht: Prozess des gewählten Patienten als Baum**
  - Uid: 8e020604-9eb2-4868-860e-5923ddd83bae.
  - Type: Task.
  - Parent: `STORY-015`.
  - Required for parent: No.
  - Status: Rejected.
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
  - Resolution: Rejected by the project owner on 2026-11-05.

- `STORY-015` **Prozessübersicht: Tabelle aller Patienten zu einer Vorlage**
  - Uid: e4e36e5d-34ab-40d5-9aa0-c1937d0c09c2.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Confirmed by the project owner on 2026-11-05.

- `TASK-116` **Builder: Feinschliff – Start mit neuem Prozess, Akkordeons rechts, Hover-Texte, Papierkorb an Feldern**
  - Uid: 32b2e3c7-4360-452d-8a24-9beff9f095e0.
  - Type: Task.
  - Parent: `STORY-022`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-112` **Builder: Modell für entfernte Elemente, echtes Löschen und Umwandlung**
  - Uid: a6db5b2f-4686-4793-830f-2320c8da6e7b.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt; die Umwandlungsfunktionen
    im Modell bleiben, ihre Nutzung ist bis STORY-023 abgeschaltet.

- `TASK-113` **Builder: Bereich „Entfernt“ mit Liste und Wiederherstellen**
  - Uid: 66df144c-5665-476d-8a37-53ed18144dfe.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-114` **Builder: Ziehen aus „Entfernt“ mit Umwandlung**
  - Uid: e05f7f69-c5d0-4f69-8225-c1070e82e762.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt; die Umwandlung ist bis
    zur Backend-Änderung STORY-023 abgeschaltet (conversionEnabled = false).

- `TASK-115` **Builder: „Wiederherstellen in …“ per Menü**
  - Uid: 0318cb12-3732-407d-9836-2d5bd2e98bfc.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: No.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt; die Umwandlung ist bis
    zur Backend-Änderung STORY-023 abgeschaltet (conversionEnabled = false).

- `TASK-117` **Builder: Formular und Formular-Feld per Ziehen umwandeln, ohne Umweg über „Entfernt“**
  - Uid: 1675c09d-f7f8-4e54-9962-ccfd95a92c85.
  - Type: Task.
  - Parent: `STORY-020`.
  - Required for parent: No.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt; die Umwandlung ist bis
    zur Backend-Änderung STORY-023 abgeschaltet (conversionEnabled = false).

- `STORY-020` **Builder: Entfernte Elemente anzeigen und wiederherstellen**
  - Uid: 31099d5f-4afb-4920-acce-2a4aca4c7951.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt, ohne das Umwandeln von
    Hauptformular und Formular-Feld: Es ist bis zur Backend-Änderung
    STORY-023 abgeschaltet (conversionEnabled = false).

- `STORY-022` **Builder: Bearbeitungsseite im neuen Layout**
  - Uid: b52a23e4-8fb7-44e9-a5af-5f2fb9d749a1.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt.

- `TASK-086` **Architektur- und Schnittstellen-Doku besser gliedern und Lücken schließen**
  - Uid: baa87a8b-07a2-4141-9176-cdeb1a43395c.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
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
  - Resolution: Vom Owner bestätigt (2026-11-05). Architektur in Index und
    Scopes core, shared, plugins und je Plugin gegliedert, englische
    Schnittstellen-Doku mit Katalogen unter docs/development/interfaces/,
    Pflichtlektüre und Required on use eingetragen; gemergt in
    modularRefactor (eaa80a0). Kürzung von docs/techdocs/interfaces.md
    folgt über den Harness.

- `TASK-082` **Patiententabelle: Auswahl springt zum Patienten**
  - Uid: 92feca73-5972-459d-a41e-b5b79252d505.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Rejected.
  - Created: 2026-11-03.
  - Area: Core.
  - Priority: Urgent.
  - Dependencies: None.
  - Goal: Wird in der Übersicht ein Patient über das Suchfeld Patient
    gewählt, springt die Patiententabelle zur Seite und Zeile dieses
    Patienten, sodass er in der Tabelle sichtbar und markiert ist.
  - Completion criteria: 1. Nach der Auswahl eines Patienten über das
    Suchfeld zeigt die Tabelle die Seite mit diesem Patienten und hebt seine
    Zeile hervor.
    2. Ein Test deckt das Verhalten ab.
  - Summary: Die Patiententabelle soll nach der Auswahl im Suchfeld zum
    gewählten Patienten springen.
  - Resolution: Verworfen durch den Owner am 2026-11-05: Der Nutzen
    rechtfertigt den Aufwand nicht. Die Tabelle kann nicht zu einer Zeile
    springen und das Backend liefert keine Position des Patienten; eine
    Lösung bräuchte eine Backend-Änderung oder einen ungenauen Workaround.

- `TASK-119` **Navigation umsortieren: Übersicht (core) und Prozesse (process-manager)**
  - Uid: 23401ab8-42c8-44c3-8cbf-aef6e17992c7.
  - Type: Task.
  - Parent: `STORY-021`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-05.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Navigation besteht aus zwei Tabs: „Übersicht“ (core,
    Kopfbereich und Sidebar, einziger Eintrag Patienten) und „Prozesse“
    (`process-manager`, Tab-Name `processes`, Kopfbereich und Sidebar,
    Einträge Prozesse, Prozessübersicht, Builder). Die Tabs
    `patient/overview`, `patient/details` und `process-builder/templates`
    entfallen. Umgehängt wird nur über das Feld `slot` der Contributions;
    die Navigation selbst ändert sich nicht. Der Builder-Eintrag heißt
    „Builder“ (Pfadname bleibt `editor`). Alte Adressen werden nicht
    weitergeleitet. Entscheidungen: Notizen von STORY-021.
  - Completion criteria: 1. Die App startet in Übersicht → Patienten; die
    Tab-Leiste zeigt genau Übersicht und Prozesse, in dieser Reihenfolge.
    2. Prozesse zeigt die Einträge Prozesse, Prozessübersicht, Builder in
    dieser Reihenfolge; jeder ist unter seinem neuen Pfad erreichbar (z. B.
    `/process-manager/processes/process-builder/editor`).
    3. Der Sprung aus der Prozessübersicht zu Prozesse führt an den neuen
    Ort.
    4. Alte Pfade zeigen „Diese Seite gibt es nicht.“.
    5. Tests und Testhelfer sind auf die neuen Pfade umgestellt; alle Tests
    sind grün.
    6. Schnittstellendoku (`patient`, `process-manager`, `process-builder`,
    navigation), Zuständigkeitstabelle im Scope plugins (Slots
    `patient.details`/`patient.overview` entfallen) und technische Doku sind
    nachgezogen.
  - Summary: Die Seiten auf zwei Tabs verteilen: Übersicht mit Patienten,
    Prozesse mit Prozessen, Prozessübersicht und Builder.
  - Resolution: Vom Owner am 2026-11-05 nach Sichtprüfung bestätigt:
    Übersicht (core) mit Patienten, Prozesse (process-manager) mit Prozesse,
    Prozessübersicht und Builder; gemergt in modularRefactor (d0f1615a).

- `STORY-021` **Navigation: Aufbau der Routen und Einhängepunkte neu denken**
  - Uid: 63fb5776-2984-44b3-8b65-e1f905a29dce.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-05 bestätigt: Navigation neu sortiert
    (Übersicht von core mit Patienten, Prozesse von process-manager mit
    Prozesse, Prozessübersicht und Builder) über TASK-119. Themen 3–6
    (weitere Ebenen, Einhängepunkte außerhalb der Navigation, Einstellungen
    pro Nutzer) nicht besprochen; bei Bedarf eigene Besprechung.

- `TASK-083` **Detailansicht: Baum passt seine Breite dem Inhalt an, höchstens die Hälfte der Seite**
  - Uid: 59e768ad-f3d6-4a67-b507-91d3cc66976d.
  - Type: Task.
  - Parent: `EPIC-002`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-11-03.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Baum in der Detailansicht wird automatisch so breit, dass
    seine Einträge sichtbar sind, höchstens aber halb so breit wie die
    Seite. Der Ziehgriff bleibt als manuelle Übersteuerung; ein Doppelklick
    darauf stellt die Auto-Breite wieder her.
  - Completion criteria: 1. Ohne Ziehen richtet sich die Baumbreite nach dem
    Inhalt: mindestens 240 px, höchstens 50 % der Seite.
    2. Ziehen am Griff setzt eine feste Breite (höchstens 50 %); Doppelklick
    auf den Griff geht zurück zur Auto-Breite.
    3. Ein Umschalter zwischen Baum und Formular ist nicht Teil dieser Task.
    4. Tests decken kurze Namen, lange Namen (Begrenzung auf 50 %) und den
    Griff ab.
  - Summary: Der Baum wird automatisch so breit wie sein Inhalt, höchstens
    halb so breit wie die Seite.
  - Resolution: Vom Owner bestätigt (2026-11-06): Der Baum passt seine
    Breite dem Inhalt an, mindestens 240 px, höchstens die Hälfte der Seite;
    Ziehgriff mit Doppelklick-Reset bleibt.

- `TASK-109` **Ungespeicherte Eingaben bei Abmeldung während der Arbeit nicht still verlieren**
  - Uid: 3e2ba1eb-b7a1-44a5-ace4-ee9815e50c6e.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Rejected.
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
  - Resolution: Abgelehnt durch den Owner am 2026-11-06: Nach einer
    Abmeldung (401/407 oder lokale Abmeldung nach Verbindungsverlust) dürfen
    nicht gespeicherte Eingaben verloren gehen. Ein Schutz davor ist nicht
    gewünscht.

- `TASK-110` **Fehlgeschlagene Anfragen einheitlich behandeln und loggen**
  - Uid: 841cab4c-56d4-425f-b778-cb4dbadc6200.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Owner am 2026-11-06 bestätigt. Fehlgeschlagene Anfragen
    laufen über die neue Core-Hilfe useReportRequestError, die alle vier
    Speicher-Hooks nutzen (Merge 78823e7a). Die Prüfung in der App gegen ein
    echtes Backend ist nicht erfolgt.

- `TASK-111` **Wiederverwendbare Ladeanzeige einer Seite; Lade-Fehler über den Core**
  - Uid: 4b5887ed-864f-4115-9ffc-84d5fc24a4fe.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-11-05.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Ladeanzeige innerhalb einer Seite (Spinner mit Text) baut
    heute jedes Plugin selbst, und Lade-Fehler zeigen die Plugins nur als
    eigenen Text in der Seite, ohne Log und am Core vorbei. Eine
    domänenfreie Komponente in `src/shared` zeigt das Laden und nach einem
    Lade-Fehler einen Platzhalter mit „Erneut versuchen“; den Fehler selbst
    meldet der Core als Banner über `useReportRequestError`. Hinweise wie
    „kein Patient gewählt“ bleiben Inhalt der Seite. Die Test-IDs übergibt
    der Besitzer (Architekturregel 7).
  - Completion criteria: 1. Eine Komponente in `src/shared` (öffentlich über
    `src/shared/index.ts`) zeigt Laden (Spinner mit Text) und nach einem
    Lade-Fehler einen Platzhalter mit „Erneut versuchen“; Grundtexte in de,
    en, fr im Namespace `shared`, jeder Text per Prop überschreibbar; Farben
    aus dem Theme.
    2. `useReportRequestError` kann einen Fehler als Banner melden: Ereignis
    mit Log; nichts bei `unauthorized` und `unreachable`; eine Meldung des
    Backends im Banner ohne Log. Standard bleibt das Modal.
    3. `patient`, `process-manager`, `process-builder` und `example` nutzen
    die Komponente und melden Lade-Fehler über `useReportRequestError` statt
    eigener Fehlertexte; Hinweise bleiben Seiteninhalt.
    4. Tests der Komponente und der Banner-Meldung; bestehende Tests grün.
    5. Architektur und development docs beschreiben die Nutzung: Lade-Fehler
    als Banner (Core-Scope), Schnittstellen-Doku unter
    `docs/development/interfaces/shared/`, Zeile im Katalog der geteilten
    Bausteine, Zeile in der Verantwortungstabelle von
    `architecture/shared.md`, Namespace `shared` und ein Eintrag in
    „Required on use“.
  - Summary: Eine gemeinsame Ladeanzeige für alle Seiten. Wenn das Laden
    scheitert, meldet der Core den Fehler als Banner und loggt ihn, die
    Seite zeigt nur „Erneut versuchen“.
  - Resolution: Vom Owner am 2026-11-06 bestätigt. LoadingState in
    src/shared mit Namespace shared; Lade-Fehler meldet
    useReportRequestError mit display: banner; patient, process-manager,
    process-builder und example umgestellt (Commits e67f9bc2 bis 1493ebee,
    direkt auf modularRefactor). Die Prüfung in der laufenden App ist nicht
    erfolgt.

- `TASK-120` **Prozessbaum aus dem Endpunkt getTreeByProcessValueId laden**
  - Uid: eaac3693-0469-4378-a926-77cd6c8d515d.
  - Type: Task.
  - Parent: `EPIC-002`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-11-10.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Baum eines gespeicherten Prozesses auf der Seite „Prozesse“
    kommt aus einem Aufruf von getTreeByProcessValueId statt aus vielen
    einzelnen Aufrufen. Das Baum-Modell folgt den Namen des Backends. Auch
    die Vorlagen (neuer Prozess) kommen aus einem Aufruf,
    getTreeByProcessId, und ersetzen damit den Zusammenbau über viele
    Aufrufe.
  - Completion criteria: 1. Der Baum eines gespeicherten Prozesses wird mit
    einem Aufruf von getTreeByProcessValueId geladen.
    2. Das Baum-Modell nutzt die Namen des Backends (form_fields,
    child_forms, field_label, form_label).
    3. Einträge zeigen das form_label des Backends; die eigene Beschriftung
    im Client entfällt.
    4. Der Baum braucht weder created_at noch field_order noch process_id.
    5. Tests und Schnittstellendoku sind angepasst.
    6. Der Baum einer Vorlage (neuer Prozess) wird mit einem Aufruf von
    getTreeByProcessId geladen; der Zusammenbau aus getProcessById und
    getFormById entfällt dafür.
    7. Ob und wie der Process Builder denselben Endpunkt nutzt, ist geklärt
    und umgesetzt oder als eigene Aufgabe festgehalten.
  - Summary: Der Baum eines Prozesses soll in einem Rutsch vom Backend
    kommen statt Stück für Stück zusammengebaut zu werden.
  - Resolution: Vom Projektinhaber bestätigt am 2026-11-11.

- `TASK-122` **Core: UUIDs in Backend-Antworten beim Einlesen klein schreiben**
  - Uid: efd28903-b88e-48e2-b81b-1fb54c920c26.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-11-12.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Das Backend liefert dieselbe UUID je nach Endpunkt groß oder klein
    geschrieben (z. B. getTreeByProcessValueId groß, getFormById klein). Der
    Core vereinheitlicht jede UUID in jeder Antwort beim Einlesen auf
    Kleinschreibung, damit Vergleiche, Mengen, Objektschlüssel und
    Cache-Tags überall übereinstimmen. Auslöser: Unterformularfelder
    erscheinen nicht mehr im Formular, weil SubformField das Feld im Baum
    nicht findet.
  - Completion criteria: 1. Jede Antwort, die durch die Verbindung des Core
    läuft, hat alle Werte, die eine UUID sind, in Kleinschreibung, auf jeder
    Tiefe, auch in Listen (z. B. field_options[].value.active) und in
    Objektschlüsseln.
    2. Andere Werte (Labels, Feldwerte, Nicht-UUID-IDs wie
    primary_hospital_id) bleiben unverändert.
    3. Die Antworten aus dem Fehlerfall von Prozess „Organoids“
    (getTreeByProcessValueId und getFormById) ergeben danach gleiche IDs;
    die Unterformularfelder „Aliquots“ und „Another Form“ erscheinen wieder
    im Formular.
    4. Tests decken Funktion und Einhängung in createConnection ab; eine
    Architekturregel hält fest, dass das Einlesen zentral im Core geschieht
    (mit Zustimmung des Owners).
  - Summary: Das Backend schreibt dieselbe UUID mal groß, mal klein. Der
    Core macht sie beim Einlesen einheitlich klein, damit die
    Unterformularfelder im Formular wieder gefunden werden.
  - Resolution: Confirmed by the project owner on 2026-11-13.

- `TASK-127` **molecular-data: Plugin eintragen, Route „Genetics“ und Eintrag „Filter“**
  - Uid: f71f1190-4393-46bb-8f38-9b4d1933abb1.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-03: Abschlusskriterien
    erfüllt.

- `TASK-126` **Patient: Suchfeld als eigenen Baustein `PatientSearch` herauslösen**
  - Uid: 58590dd8-f1ac-4f96-aca8-ca647fb9b408.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-12-03).

- `TASK-125` **Core: Store holt Daten beim Zurückkehren in den Tab neu**
  - Uid: 58b78cb0-8442-49b7-8a7f-709d37543b2e.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektverantwortlichen bestätigt (2026-12-03).

- `TASK-128` **molecular-data: API zum Laden und für den geladenen Stand**
  - Uid: bb51e29a-7183-48da-a30f-e7c9ff3ef761.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-03: Abschlusskriterien
    erfüllt.

- `TASK-129` **molecular-data: Patientenauswahl, Laden und Anzeige des Stands**
  - Uid: 9b067c89-654e-4e74-a4b4-e2a0c6bd23cd.
  - Type: Task.
  - Parent: `STORY-026`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-04: Abschlusskriterien
    erfüllt.

- `STORY-033` **Patientenübersicht: Zeilenaktionen über Slot (Doppelklick öffnet Prozesse)**
  - Uid: 0e3283c6-5362-4d57-b895-f1871bcd2fe7.
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-11-17.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: In der Patientenübersicht (Plugin `patient`) öffnet ein
    Doppelklick auf eine Zeile den Patienten unter „Prozesse“, wie in der
    alten Anwendung. `patient` kennt dabei `process-manager` nicht: Es bietet
    den Slot `patient.row-actions` an, in den andere Plugins Zeilenaktionen
    (Ziel einer Navigation, kein Callback) eintragen. Jede Aktion erscheint
    als Icon in der Zeile; die erste Aktion mit `primary` löst zusätzlich der
    Doppelklick aus. Auch der Bearbeiten-Stift läuft über diesen Slot.
  - Completion criteria: 1. `core` kennt Slots für Aktionen, die ein Plugin
    anbietet und in die Plugins beitragen, die es in `requires` haben;
    Beiträge inaktiver Plugins und Features fehlen.
    2. `patient` bietet `patient.row-actions` an und zeigt die Aktionen als
    Icons in einer Aktionsspalte; der Bearbeiten-Stift ist eine solche
    Aktion.
    3. Ein Doppelklick führt die erste `primary`-Aktion aus; ohne eine solche
    wählt er nur den Patienten aus.
    4. `process-manager` trägt „In Prozessen öffnen“ (Feature `processes`,
    `primary`) bei; ein Doppelklick in der Patientenübersicht öffnet die
    Prozesse des Patienten.
    5. Tests decken Eintragen, Filtern und Auslösen ab; Schnittstellendoku
    und Responsibilities-Tabellen sind nachgezogen.
  - Summary: Doppelklick in der Patientenübersicht öffnet wieder die
    Prozesse des Patienten. Damit das Patienten-Modul die Prozesse nicht
    kennen muss, tragen andere Module ihre Aktionen dort ein; sie erscheinen
    als Icons, eine davon auch als Doppelklick.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-07; alle Teilaufgaben
    (TASK-133 bis TASK-135) sind abgeschlossen, released mit 2.0.2 und 2.0.3.

- `TASK-133` **Core: Slots für Aktionen**
  - Uid: b798b1ee-634d-4f1e-8592-c0c948d792a1.
  - Type: Task.
  - Parent: `STORY-033`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-07.
  - Priority: Normal.
  - Dependencies: None.
  - Summary: Umgesetzt: Plugins bieten Aktions-Slots an und tragen Aktionen
    bei; `core` prüft, filtert nach Feature und liefert sie über
    `useSlotActions`. `useViewLink` nimmt Parameter der Ansicht an.
  - Goal: Ein Plugin kann in seiner Definition Slots für Aktionen
    anbieten; Plugins, die es in `requires` haben, tragen darin Aktionen
    bei. `core` prüft die Beiträge, filtert nach aktiven Plugins und
    Features und stellt sie über einen Hook bereit (Details: Spec
    `STORY-033`).
  - Completion criteria: 1. Typen für angebotene Aktions-Slots und
    Aktionsbeiträge in `PluginDefinition`.
    2. Ein Beitrag in einen unbekannten Slot oder von einem Plugin ohne den
    Besitzer in `requires` macht das Plugin `failed`.
    3. Ein Hook liefert die Beiträge eines Slots in fester Reihenfolge, ohne
    die inaktiver Plugins und Features.
    4. Unit-Tests für Prüfung, Filter und Hook; `core.md` und
    Schnittstellendoku nachgezogen.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-07.

- `TASK-134` **Patient: Slot `patient.row-actions` und Aktionsspalte**
  - Uid: bb0d8ec1-6b26-4ac5-aef4-916f63a29de1.
  - Type: Task.
  - Parent: `STORY-033`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-07.
  - Priority: Normal.
  - Dependencies: `TASK-133`.
  - Goal: `patient` bietet den Slot `patient.row-actions` an. Die
    Patiententabelle zeigt alle Aktionen als Icons in einer Aktionsspalte
    und führt bei Doppelklick die erste `primary`-Aktion aus. Der
    Bearbeiten-Stift wird eine eigene Aktion von `patient`.
  - Completion criteria: 1. Slot mit typisiertem Beitrag (Ziel als Seite
    plus Parameter der Ansicht) im öffentlichen API von `patient`.
    2. Icons als Links mit Testkennung je Aktion und Zeile.
    3. Doppelklick: erste `primary`-Aktion; ohne sie nur Auswahl.
    4. Bearbeiten-Stift läuft über den Slot und verhält sich wie bisher.
    5. Tests; Doku von `patient` und Responsibilities-Tabelle nachgezogen.
  - Summary: Die Patiententabelle zeigt Aktionen als Icons in einer
    Aktionsspalte; Doppelklick führt die erste Hauptaktion aus.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-07 (inklusive Korrektur der
    Breite der Icon-Spalte, Release 2.0.3).

- `TASK-135` **ProcessManager: Aktion „In Prozessen öffnen“**
  - Uid: f7e76125-1371-4514-8194-957c5d6fabc2.
  - Type: Task.
  - Parent: `STORY-033`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-07.
  - Priority: Normal.
  - Dependencies: `TASK-134`.
  - Goal: `process-manager` trägt in `patient.row-actions` die Aktion „In
    Prozessen öffnen“ bei (Feature `processes`, `primary`). Ein Doppelklick
    in der Patientenübersicht öffnet die Prozesse des Patienten.
  - Completion criteria: 1. Beitrag in der Definition von `process-manager`,
    Texte in de/en/fr.
    2. Ist das Feature `processes` aus, fehlt die Aktion, und ein
    Doppelklick wählt nur aus.
    3. Test mit Vitest im Zusammenspiel von `patient` und `process-manager`:
    Doppelklick in der Patientenübersicht öffnet die Prozesse; Klick aufs
    Icon ebenso. Der Selenium-Ablauf folgt in `TASK-136` unter `STORY-012`.
  - Summary: `process-manager` bietet „In Prozessen öffnen“ als Aktion an;
    Doppelklick in der Patientenübersicht öffnet die Prozesse.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-07.

- `TASK-139` **Layouts füllen das Fenster, Inhalte übernehmen die Größe des Elternbereichs**
  - Uid: 91abba8c-2336-4bfe-8ea5-6f7335383120.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-12-08.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: `RootLayout` und `SubLayout` (Header, Sidebar, Inhaltsbereich)
    füllen zusammen genau die Fensterhöhe. Der Inhaltsbereich ist damit ein
    Bereich mit bekannter Breite und Höhe; Seiten und Tabellen übernehmen die
    Größe ihres Elternelements (`flex: 1`, `height: 100%`, `maxHeight: 100%`)
    und rechnen keine Höhe mehr selbst aus. Heute rechnen Tabelle (`80vh`),
    Sidebar und Prozessansicht (`useViewportMaxHeight`) und der
    Builder-Editor (`useFillViewportHeight`) jeweils für sich, und die
    Patiententabelle lässt unten Platz frei und zwingt zum Scrollen.
  - Completion criteria: 1. `RootLayout` hat die Höhe des Fensters (`100dvh`);
    `SubLayout` verteilt sie auf Header und Zeile aus Sidebar und Inhalt;
    nichts davon scrollt das ganze Fenster, nur der Inhaltsbereich (und die
    Sidebar bei langer Liste) scrollt in sich.
    2. Die Patiententabelle und die Prozessübersicht reichen bis zum unteren
    Rand des Inhaltsbereichs, ohne dass die Seite scrollt; die Seitenleiste
    der Tabelle (Seitengröße, Blättern) steht am unteren Rand.
    3. `ProcessView` (Baum und Formular) und der Builder-Editor übernehmen die
    Höhe des Inhaltsbereichs; `useViewportMaxHeight` und
    `useFillViewportHeight` sind entfernt, ebenso das feste `80vh` der
    Tabelle.
    4. Seiten ohne Füllbedarf (`FilterPage`, Beispiel- und Layout-Plugins) und
    der Login bleiben unverändert benutzbar; bei kleinem Fenster scrollt der
    Inhaltsbereich statt dass Inhalt abgeschnitten wird.
    5. Im Browser geprüft (Screenshots in mehreren Fenstergrößen, Hell und
    Dunkel, mit und ohne Banner); Tests, Interface-Docs und Techdocs sind
    aktuell.
  - Summary: Die Layouts füllen das Fenster, und Tabellen und Seiten nehmen
    einfach die Größe ihres Bereichs, statt sie selbst zu berechnen.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-08; die Architekturregel 8
    (Scope `core`) ist freigegeben; Release als Patch.

- `TASK-124` **ProcessManager: View-Höhe auf 100vh setzen**
  - Uid: 2094edef-8895-40b8-b84f-963a64e0dd89.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-11-17.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Ansicht (View) im ProcessManager nutzt die volle
    Bildschirmhöhe (100vh).
  - Completion criteria: 1. Die Views des ProcessManagers haben die Höhe
    100vh.
    2. Es entsteht kein zusätzlicher Seiten-Scrollbalken durch die Höhe.
  - Resolution: Confirmed by the project owner on 2026-12-08.

- `TASK-140` **Feld-Optionen mit Wert: zentraler Mechanismus, umgesetzt an den Datumsgrenzen**
  - Uid: c43580ea-8036-4d5b-86ac-3fcd80b4e81f.
  - Type: Task.
  - Parent: `STORY-016`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-12-08.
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
  - Deleted: 2026-12-08.

- `TASK-137` **Prozessübersicht: inaktive Prozesse mit Filter ein- und ausblenden**
  - Uid: 36605e26-5164-4fbc-ac87-e81bec5539d9.
  - Type: Task.
  - Parent: `STORY-032`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber nach eigener Prüfung bestätigt am 2026-12-09.

- `TASK-138` **Schalter „Inaktive anzeigen“: Ort des Zustands für Prozessliste und Übersicht klären**
  - Uid: 85491a8e-e8b1-4279-aa69-186f683f4119.
  - Type: Task.
  - Parent: `STORY-032`.
  - Required for parent: No.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber nach eigener Prüfung bestätigt am 2026-12-09.

- `STORY-032` **Prozesse inaktivieren und wiederherstellen, inaktive Prozesse nur lesen**
  - Uid: 3bf9e00b-9775-4017-86f3-39fceff2c129.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09, nachdem die Prozessübersicht (TASK-137, TASK-138) geprüft wurde.

- `TASK-141` **Selenium-Grundgerüst und erster Systemtest**
  - Uid: e21244f6-1b20-4b0f-88eb-a80167b2790c.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem lokalem Lauf von `npm run test:system` gegen https://et.localhost.

- `TASK-142` **Replay-Backend für Systemtests in der Cloud**
  - Uid: 399c0e58-cc9d-4fbf-bedf-91a655d7ada4.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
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
    Testlauf; Ausnahme: Abfragen der Patiententabelle (`getPatientList`,
    `getTableRowCount`) ohne Mitschnitt werden aus der aufgezeichneten
    Gesamtliste abgeleitet (Teilzeichenkette in PIZ, Vorname, Nachname). 3. Der erste Systemtest aus TASK-141 läuft in der
    Cloud-Sitzung gegen den Replay-Server grün. 4. `tests/README.md`
    beschreibt beide Modi und wie neue Mitschnitte aufgenommen und
    umgewandelt werden.
  - Summary: Ein nachgespieltes Backend aus Browser-Mitschnitten, damit die
    Browser-Tests auch dort laufen, wo das echte Backend fehlt (Cloud).
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem Replay-Lauf in der Cloud und lokal (`npm run test:system:replay`).

- `TASK-052` **Selenium-Ablauf für die Patiententabelle nachziehen (Auswahl und Neuladen)**
  - Uid: 802b1465-f9c3-4330-bda3-e72d3fac180c.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem Replay-Lauf des Systemtests `patientTable` (`npm run test:system:replay`).

- `TASK-143` **Core-Dialog: konfigurierbare Knöpfe und Höhe**
  - Uid: 6449deca-9f5e-463b-95f1-a59460e19719.
  - Type: Task.
  - Parent: `STORY-034`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-09.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Bestätigungsdialoge des Core (`modals.confirm`,
    `modals.confirmWithBody`) nehmen optional eine Liste eigener Knöpfe und
    eine Höhe an. Ohne diese Angaben verhalten sie sich wie bisher.
    Einzelheiten in der Spec dieses Tasks.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt „Abnahme“) ist
    erfüllt.
    2. Bestehende Aufrufer und ihre Tests laufen unverändert.
    3. `modals.md` und `interfaces.md` beschreiben die neuen Angaben.
  - Summary: Dialoge können eigene Knöpfe (auch solche, die nicht
    schließen) und volle Höhe bekommen; Grundlage für die JSON-Ansicht.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09.

- `TASK-144` **Builder: Knopf und JSON-Ansicht der Vorlage**
  - Uid: 49243624-5a03-4ca1-85d7-cd832af6fc0c.
  - Type: Task.
  - Parent: `STORY-034`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-09.
  - Priority: Normal.
  - Dependencies: `TASK-143`.
  - Goal: Ein Knopf im Fuß der linken Spalte des Builders öffnet einen
    Dialog mit der aktuellen Vorlage im Speicherformat: Karten mit Details
    und Rohdaten je Bereich als Grundansicht, umschaltbar auf Baum und
    gesamtes JSON nebeneinander mit gekoppeltem Scrollen; das JSON lässt
    sich kopieren. Einzelheiten in der Spec dieses Tasks.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt „Abnahme“) ist
    erfüllt.
    2. Texte in de, en und fr; Tests und Doku sind aktuell.
  - Summary: Die eigentliche Ansicht: Vorlage als Karten oder als Baum
    neben dem JSON, nur zum Ansehen und Kopieren.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09; die Kopplung von „Baum + JSON“ bleibt.

- `TASK-145` **Builder: JSON-Ansicht nachbessern (Reiter JSON, Einklappen, Suche)**
  - Uid: 614d9c7e-5eac-4d7a-91cd-e69a125e0e97.
  - Type: Task.
  - Parent: `STORY-034`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-09.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die JSON-Ansicht im Builder wird nach dem Test des Owners
    nachgebessert: ein dritter Reiter „JSON“ nur mit dem JSON; je Karte ein
    „Im JSON zeigen“, das dort zur Stelle springt und sie hervorhebt;
    Formulare einklappen; je ein Umschalter für alle Details und alle
    Formulare; Felder unter ihrem Formular eingerückt und Hauptformulare
    deutlicher abgesetzt; Suche, Kennzeichen „Pflicht“ und „eindeutig“ im
    Kopf der Feldkarte, stehenbleibender Formularkopf und Kopieren im
    Kartenkopf. Einzelheiten in der Spec dieses Tasks.
  - Completion criteria: 1. Die Abnahme der Spec (Abschnitt „Abnahme“) ist
    erfüllt.
    2. Texte in de, en und fr; Tests und Doku sind aktuell.
    3. Mit 300 Feldern bleiben Öffnen, Einklappen, Suchen und Scrollen ohne
    spürbare Wartezeit.
  - Summary: Die JSON-Ansicht wird übersichtlicher und schneller bedienbar:
    eigener Reiter für das reine JSON, Einklappen, Suche und Sprung von der
    Karte ins JSON.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09; enthalten in Release 2.1.0.

- `STORY-034` **Builder: Vorlage als JSON in einem Popup anzeigen**
  - Uid: bc658a4e-44ab-4d4d-814f-df467dda7fe3.
  - Type: Story.
  - Parent: `EPIC-003`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-12-09.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Im Builder gibt es einen Knopf, der die aktuell bearbeitete
    Vorlage als JSON anzeigt, in einem Popup-Fenster (Dialog). Das JSON
    zeigt den aktuellen Bearbeitungsstand, auch ungespeicherte Änderungen,
    nur lesend; das JSON lässt sich kopieren. Einzelheiten in der Spec
    dieser Story und den Specs ihrer Tasks.
  - Completion criteria: 1. Ein Knopf im Builder öffnet ein Popup mit der
    aktuellen Vorlage als formatiertem JSON.
    2. Das Popup lässt sich schließen, ohne die Vorlage zu verändern.
    3. Texte sind übersetzt (de/en); Tests und Doku sind aktuell.
  - Summary: Die Vorlage lässt sich im Builder per Knopf als JSON ansehen,
    z. B. zur Fehlersuche.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09; umgesetzt mit TASK-143, TASK-144 und TASK-145 (Release 2.1.0 und 2.1.1).

- `TASK-051` **Selenium-Ablauf für die Kopfzeilenfelder nachziehen (Suche und aktueller Patient)**
  - Uid: 727e23f5-356f-4b5f-8f62-d9bb743d4317.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem Replay-Lauf des Systemtests `patientSearch` (PIZ- und Namenssuche, `npm run test:system:replay`).

- `TASK-136` **Selenium-Ablauf für Zeilenaktionen der Patientenübersicht nachziehen**
  - Uid: 859f4a85-fd53-4141-afdb-9115ba3e5b3e.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem Replay-Lauf des Systemtests `patientRowActions` (`npm run test:system:replay`).

- `TASK-053` **Selenium-Gesamtablauf der Stammdaten nachziehen (Patient öffnen, ändern, speichern)**
  - Uid: bc9c50de-e6d3-4047-a6b7-5e8849e895a2.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-20.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-050`, `TASK-141`, `TASK-142`.
  - Goal: Der Gesamtablauf von STORY-006 und das Bearbeiten der Stammdaten
    laufen als Selenium-Systemtest: Patient per Link mit `piz` öffnen,
    Neuladen (Patient bleibt gewählt), Tab und Sidebar-Eintrag wechseln
    (`piz` bleibt, Ansichts-Parameter fallen weg), Stammdaten ändern und
    speichern (Tabelle und Kopfzeile zeigen den neuen Stand). Das Abschalten
    des Plugins `patient` gehört nicht zum Systemtest (Vitest prüft es).
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über Test-IDs. 2.
    Er prüft die vier Schritte des Gesamtablaufs. 3. Er läuft nach der
    Anleitung in `tests/README.md` grün, im Replay-Modus und lokal gegen das
    echte System.
  - Summary: Der Selenium-Test für das Bearbeiten der Stammdaten und den
    Gesamtablauf der Patienten-Story wird nachgeholt, sobald Selenium
    eingerichtet ist.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem Replay-Lauf der Systemtests `patientLink` und `patientMasterData` (`npm run test:system:replay`).

- `TASK-146` **Selenium-Ablauf für die JSON-Ansicht der Vorlage im Builder**
  - Uid: 60e1062e-710c-4f95-a23a-791bdb4f54bd.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-09.
  - Priority: Normal.
  - Dependencies: `TASK-141`, `TASK-142`, `TASK-145`.
  - Goal: Die JSON-Ansicht der Vorlage im Builder (STORY-034) läuft als
    Selenium-Systemtest: eine Vorlage im Builder öffnen, die ein Formular mit
    Feldern und ein Unterformular enthält, über den Knopf „JSON“ den Dialog
    öffnen; die Karten und der Navigationsbaum sind da, ein Formular lässt
    sich ein- und ausklappen, die Suche filtert, „Im JSON zeigen“ wechselt in
    den Reiter „JSON“ und markiert die Stelle; der Dialog lässt sich
    schließen, ohne die Vorlage zu verändern („Speichern“ bleibt aus). Die
    Vorlage muss im Mitschnitt des Replay-Modus (`TASK-142`) enthalten sein;
    fehlt sie, ist der Mitschnitt zu ergänzen (mit dem Projektverantwortlichen
    klären, falls dafür das echte System nötig ist).
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über Test-IDs
    (`processBuilderTestIds`, Dialog über `coreTestIds`).
    2. Er prüft das Öffnen über „JSON“, die Karten, das Einklappen eines
    Formulars, die Suche, „Im JSON zeigen“ im Reiter „JSON“ und das
    Schließen ohne Änderung.
    3. Er läuft nach der Anleitung in `tests/README.md` grün (Replay-Lauf),
    und die Testliste in `tests/README.md` und `README_DEV.md` ist
    ergänzt.
  - Summary: Der Browser-Test für die JSON-Ansicht der Vorlage im Builder
    wird nachgeholt; bis dahin ist sie mit Vitest geprüft.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem Replay-Lauf des Systemtests `builderJsonView` (`npm run test:system:replay`); der Lauf gegen das echte System steht aus.

- `TASK-147` **Selenium-Ablauf für Entfernen, Wiederherstellen und Feld-Einstellungen im Builder**
  - Uid: 84f312f3-f55c-4677-aca8-104e5c81cc8d.
  - Type: Task.
  - Parent: `STORY-012`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-09.
  - Priority: Normal.
  - Dependencies: `TASK-141`, `TASK-142`, `TASK-146`.
  - Goal: Der Papierkorb und die Einstellungen der Felder im Builder laufen
    als Selenium-Systemtest: in der Vorlage „Organoids“ ein Feld und ein
    Unterformular entfernen, sie im Bereich „Entfernt“ sehen und
    wiederherstellen; an neuen Feldern Höchstdatum, Voreinstellung eines
    Bool-Felds und die Auswahlen einer Aufzählung setzen; „Entfernte
    anzeigen“ in der JSON-Ansicht zeigt die entfernten Elemente; am Ende
    speichern („Speichern“ ist wieder aus). Es braucht keinen neuen
    Mitschnitt: Entfernen, Wiederherstellen und Einstellungen liegen bis zum
    Speichern im Frontend, die Antwort auf das Speichern kommt aus
    `08-process-builder`.
  - Completion criteria: 1. Der Systemtest liegt in
    `tests/implementation/system/` und findet Elemente nur über Test-IDs
    (`processBuilderTestIds`, Dialog über `coreTestIds`).
    2. Er prüft das Entfernen eines Felds und eines Unterformulars, ihre
    Einträge in „Entfernt“ und das Wiederherstellen.
    3. Er setzt Höchstdatum, Voreinstellung eines Bool-Felds und die
    Auswahlen einer Aufzählung und prüft sie in den Eigenschaften und in der
    JSON-Ansicht („Entfernte anzeigen“).
    4. Er läuft nach der Anleitung in `tests/README.md` grün (Replay-Lauf),
    und die Testliste in `tests/README.md` und `README_DEV.md` ist
    ergänzt.
  - Summary: Der Browser-Test für Papierkorb und Feld-Einstellungen im
    Builder; ein neuer Mitschnitt ist nicht nötig.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-09 nach grünem Replay-Lauf des Systemtests `builderRemoveRestore` (`npm run test:system:replay`); der Lauf gegen das echte System steht aus, das Höchstdatum ist nur als gesperrt getestet.

- `TASK-149` **Fehleranzeige auf `display_handling` des Backends umstellen (planen und umsetzen)**
  - Uid: 11264655-c830-4026-b1a7-019f7816cf5d.
  - Type: Task.
  - Parent: `STORY-029`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-10.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die UI zeigt Fehler des Backends nach dem neuen Fehlervertrag
    `PluginEndpointError` (Plugin-SDK, Contract v12) an: Die Anzeigeart
    (`display_handling.behavior`: `transient`, `dismissable`, `permanent`) und
    die Schwere (`display_handling.severity`: `info`, `warning`, `error`)
    bestimmen, wie die Meldung erscheint. Fehlt `display_handling`, gilt die
    bisherige Standardanzeige des Core. Der Task wird zuerst mit dem Owner
    geplant und erst danach umgesetzt.
  - Completion criteria: 1. Die Planung mit dem Owner ist in Notizen und Spec
    festgehalten (Abbildung von Schwere und Anzeigeart auf Dialog und Banner,
    Feldnamen auf dem Draht, Umgang mit fehlendem `display_handling`).
    2. Die Fehleranzeige des Core liest `display_handling` und zeigt die
    Meldung entsprechend an; Fehler ohne das Feld verhalten sich wie bisher.
    3. Die Architekturregeln und Schnittstellendoku zu Fehlern, Dialog und
    Banner (`core.md`, `docs/development/interfaces/core/errors.md`) sind
    abgestimmt.
    4. Tests und Doku sind aktuell.
  - Summary: Das Backend sagt der UI jetzt, wie ein Fehler angezeigt werden
    soll; die UI soll das auswerten. Zuerst wird mit dem Owner geplant.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-10 nach Prüfung gegen das echte Backend: Doppelte PIZ beim Speichern zeigt die Meldung des Backends mit Details, ohne Verbindungstest. Release v2.1.3 (Patch).

- `TASK-151` **molecular-data: Analysen abfragen, Entwurf und Modell der Paper**
  - Uid: 6ca522d7-8f4e-4670-97eb-8ad9142ef63f.
  - Type: Task.
  - Parent: `STORY-035`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-10.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die Bausteine für die Analyse-Auswahl stehen, ohne die heutige
    Ansicht zu ändern: Typen und Query `getPatientAnalyses` (ohne
    `refetchOnFocus`), der Entwurf des nächsten Ladens als reine Funktionen,
    Store-Slice und Hook, das Modell `patientPapers` mit `loadReadiness` und
    `toSelections`, `defaultAnalysis` und `analysisDisplay` (Spec
    `STORY-035`, Abschnitte „Bausteine“, „Zustände“, „Vorauswahl“, „Laden“).
  - Completion criteria: 1. `getPatientAnalyses` ist in `molecular-data.api`
    registriert; ein API-Test prüft Query-Parameter, Antwort und Fehler.
    2. Unit-Tests decken Entwurfsfunktionen, Vorauswahl, alle Zustände von
    `patientPapers` (auch nach Wechsel des geladenen Stands),
    `loadReadiness`, `toSelections` und `analysisDisplay` mit `null`-Feldern
    ab.
    3. Der Slice ist im Plugin registriert und hält nur Abweichungen vom
    geladenen Stand.
    4. Build, Lint und alle Tests sind grün; die bestehende Ansicht
    funktioniert unverändert.
  - Summary: Die unsichtbaren Bausteine für die Analyse-Auswahl: Analysen
    abfragen, Änderungen merken, Zustand je Patient berechnen.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-15 nach Prüfung von Code, Techdocs und Tagesbericht; `npm test` (247 Dateien, 3011 Tests) und `tsc` sind grün.

- `TASK-152` **molecular-data: Paper je Patient und Laden mit gewählter Analyse**
  - Uid: 453e89b6-22d0-4e6d-a0de-0be1f1696b20.
  - Type: Task.
  - Parent: `STORY-035`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-10.
  - Priority: Normal.
  - Dependencies: `TASK-151`.
  - Goal: Auf der Page „Filter“ zeigt je Patient ein Paper Auswahl,
    Ladestand und Geladenes; `loadSnvData` bekommt `selections`. Chips,
    `LoadOutcome`, `LoadedStatePanel`, der Fall `not_loaded` und die Warnung
    `TEMPORARY_ANALYSIS_AUTO_SELECTION` entfallen (Spec `STORY-035`).
  - Completion criteria: 1. Paper mit Spalten, Zuständen und Vorauswahl wie
    in der Spec; die Spalten kommen aus einer Spaltenliste.
    2. Laden sendet `selections` in der Reihenfolge der Paper; Fehler laufen
    über den Core, der Entwurf bleibt; bei den Analysefehlern werden die
    Analysen neu abgefragt.
    3. Der Entwurf bleibt beim Wechsel der Page; ein Stand aus einem anderen
    Tab wird mit dem Entwurf verrechnet.
    4. Texte de, en, fr; Test-IDs, Interface-Katalog und Techdocs aktuell;
    Integrationstests für die Abläufe der Spec; Build, Lint und alle Tests
    grün.
  - Summary: Die neue Ansicht: ein Paper je Patient, Analyse wählen und
    laden.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-15 nach Prüfung von Code, Techdocs und Tagesbericht; `npm test` (247 Dateien, 3011 Tests) und `tsc` sind grün.

- `TASK-153` **Formular-Feld „Form“ nur aus dem Formular anzeigen**
  - Uid: 633a5c63-7540-47e4-8848-34400dcf223c.
  - Type: Task.
  - Parent: `STORY-014`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-11.
  - Priority: Important.
  - Dependencies: None.
  - Goal: Das Formular rechts wird komplett aus der Antwort seiner eigenen
    Abfrage (`getFormById` / `getRecursiveFormById`) aufgebaut, auch das
    Form-Feld mit Name, Anzahl der Einträge und Knopf. Es hängt nicht mehr
    vom Baum ab; der Baum dient nur der Navigation.
  - Completion criteria: 1. Ein Form-Feld ohne Einträge zeigt „0 Einträge“
    und „Neuer Eintrag“, im Hauptformular wie in einem Untereintrag, bei
    neuen, kopierten und gespeicherten Formularen.
    2. Die Anzahl kommt aus `child_forms` des Felds (fehlt oder `null` = 0,
    sonst die Länge der Liste).
    3. Die Anzeige des Form-Felds liest nichts aus dem Baum.
    4. Nach dem Speichern eines neuen Untereintrags zeigt das Formular
    darüber die neue Anzahl (es wird neu geladen).
    5. Beim Kopieren werden Untereinträge weiterhin nicht mitkopiert.
  - Summary: Das Feld für Unterformulare (z. B. „Aliquots“, „Passage Form“)
    verschwindet, sobald es keine Einträge hat. Künftig zeigt das Formular
    es immer, allein aus seinen eigenen Daten.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-15 nach Prüfung von Code, Techdocs und Tagesbericht; `npm test` (247 Dateien, 3011 Tests) und `tsc` sind grün.

- `STORY-035` **molecular-data: Auswahl von Analyse und Probe vor dem Laden**
  - Uid: 030d6fa6-fcbc-428f-9147-4a411dcfa815.
  - Type: Story.
  - Parent: `EPIC-004`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-12-09.
  - Priority: Normal.
  - Dependencies: `STORY-026`.
  - Goal: Vor dem Laden wählt man neben dem Patienten die Daten aus, die
    geladen werden: ein Patient kann mehrere Analysen haben, und eine Analyse
    gehört zu Sequenzen und damit zu Proben (z. B. Keimbahn und Tumor). Es
    wird geklärt, welche Angaben die UI vor dem Laden braucht (Analyse,
    Probe, evtl. Rolle), wie die Auswahl angeboten und wie sie an das Backend
    übergeben wird. Heute lädt das Backend automatisch `analyses[0]`
    (Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION`).
  - Completion criteria: 1. Festgelegt ist, was man vor dem Laden außer dem
    Patienten auswählen muss und warum (in der Spec).
    2. Festgelegt ist, welche Daten das Backend dafür liefert und wie die
    Auswahl an `loadSnvData` übergeben wird; fehlt dem Backend etwas, steht
    es in `STORY-027` (Backend `TASK-007`).
    3. Die Auswahl ist in der Ladeansicht umgesetzt und im Test belegt, und die
    Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` entfällt, sobald das Backend
    die Auswahl nutzt.
  - Summary: Wer Daten lädt, soll die richtige Kombination aus Patient,
    Analyse und Probe wählen können, statt dass das Backend die erste
    Analyse nimmt.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-15 nach Prüfung der Abschlusskriterien; alle Pflicht-Tasks sind Completed, `npm test` grün (3011 Tests).

- `STORY-014` **Unterformulare: Einträge anlegen und kopieren**
  - Uid: 8a9a60f3-0fbd-49fa-ae60-7fddfa375dbd.
  - Type: Story.
  - Parent: `EPIC-002`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-22.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-15 nach Prüfung der Abschlusskriterien; alle Pflicht-Tasks sind Completed, `npm test` grün (3011 Tests).

- `TASK-154` **molecular-data: Varianten als Paper, konfigurierbar, mit Seiten**
  - Uid: ce1a5c1b-0907-4b08-9eda-8935cee818b4.
  - Type: Task.
  - Parent: `STORY-025`.
  - Required for parent: Yes.
  - Status: Completed.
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
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-15; Build, Lint und alle Tests grün (3086 Tests).
