# Backlog-Archiv

Erledigte und abgelehnte Einträge, unverändert aus `TODO.md` verschoben nach
Entscheidung des Projektverantwortlichen.

Format: Claude_Harness-Backlogformat Version 1. Die Regeln stehen im
`todo`-Skill des claude-harness-Plugins (`skills/todo/format.md`).

## Work items

- `TASK-040` **Zentrale Behandlung von Verbindungsverlust**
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
  - Notes: `items/TASK-040/TASK-040_notes.md`.
  - Spec: `items/TASK-040/TASK-040_spec.md`.

- `TASK-042` **Banner als Hook im Core**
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
  - Notes: `items/TASK-042/TASK-042_notes.md`.

- `TASK-043` **Gemeinsamer Kopfbereich für App-Rahmen und Login-Seite**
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
  - Notes: `items/TASK-043/TASK-043_notes.md`.

- `TASK-018` **Patientendaten in URLs und Zugriffslogs mit dem Team klären**
  - Type: Task.
  - Parent: `EPIC-006`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-10-02.
  - Area: Team.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Mit dem Team ist geklärt, ob und wie Patientendaten aus URLs
    (App-Links und Backend-Suche per GET-Filter) aus den Zugriffslogs
    herausgehalten werden.
  - Completion criteria: Das Ergebnis der Besprechung steht in den Notizen;
    nötige Änderungen (z. B. nginx-Log-Format, Backend-Suche per POST) sind
    als Backlog-Einträge angelegt oder bewusst verworfen.
  - Summary: Im Team besprechen, ob Patientendaten, die in Adressen stehen,
    in den Server-Logs landen dürfen und was dagegen getan wird.
  - Notes: `items/TASK-018/TASK-018_notes.md`.
  - Deleted: 2026-10-16.

- `STORY-004` **Navigation und Slots**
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
  - Notes: `items/STORY-004/STORY-004_notes.md`.

- `TASK-015` **Konzept Navigation und Slots klären und spezifizieren**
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
  - Notes: `items/TASK-015/TASK-015_notes.md`.

- `TASK-016` **Hauptrouten, App-Rahmen und Unterlayout**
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
  - Notes: `items/TASK-016/TASK-016_notes.md`.
  - Spec: `items/TASK-016/TASK-016_spec.md`.

- `TASK-017` **Sidebar und Unterrouten**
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
  - Notes: `items/TASK-017/TASK-017_notes.md`.
  - Spec: `items/TASK-017/TASK-017_spec.md`.

- `EPIC-006` **Test**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-10-14.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Platzhalter-Epic zum Ausprobieren des Backlogs.
  - Completion criteria: Wird festgelegt, sobald der Epic einen echten
    Inhalt bekommt.
  - Summary: Test-Epic ohne fachlichen Inhalt.
  - Deleted: 2026-10-15.

- `TASK-019` **Sprachumschalter und Hell/Dunkel in der App-Leiste**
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
  - Notes: `items/TASK-019/TASK-019_notes.md`.

- `TASK-022` **Theme (UKF-Farben) aus dem alten Stand übernehmen**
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
  - Notes: `items/TASK-022/TASK-022_notes.md`.

- `TASK-036` **Konzept Store, API und Auth klären und spezifizieren**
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
  - Notes: `items/TASK-036/TASK-036_notes.md`.

- `TASK-037` **Store mit Plugin-Slices**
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
  - Notes: `items/TASK-037/TASK-037_notes.md`.
  - Spec: `items/TASK-037/TASK-037_spec.md`.

- `TASK-038` **Basis-API und Endpunkte der Plugins**
  - Type: Task.
  - Parent: `STORY-005`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-10-09.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-036`, `TASK-039`, `TASK-037`.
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
  - Notes: `items/TASK-038/TASK-038_notes.md`.
  - Spec: `items/TASK-038/TASK-038_spec.md`.

- `TASK-039` **Login, Logout und Routenschutz**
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
  - Notes: `items/TASK-039/TASK-039_notes.md`.
  - Spec: `items/TASK-039/TASK-039_spec.md`.

- `TASK-002` **Grundsatz klären: Erweiterungsmechanismen erst mit echtem Nutzer**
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

- `STORY-001` **Neustart-Gerüst mit leerer App-Shell**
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
  - Notes: `items/STORY-001/STORY-001_notes.md`.
  - Spec: `items/STORY-001/STORY-001_spec.md`.

- `STORY-002` **Architekturregeln automatisch prüfen**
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
  - Notes: `items/STORY-002/STORY-002_notes.md`.

- `TASK-003` **Konzept Plugin-Registry klären und spezifizieren**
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
  - Notes: `items/TASK-003/TASK-003_notes.md`.

- `TASK-008` **Konzept Logging klären und spezifizieren**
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
  - Notes: `items/TASK-008/TASK-008_notes.md`.

- `TASK-007` **Dialoge (Modals) als Hook im Core**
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
  - Notes: `items/TASK-007/TASK-007_notes.md`.
  - Spec: `items/TASK-007/TASK-007_spec.md`.

- `TASK-009` **Logger-Kern mit Level, Herkunft und austauschbaren Ausgaben**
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
  - Spec: `items/TASK-009/TASK-009_spec.md`.

- `TASK-013` **reportError: Fehler loggen und dem Nutzer zeigen**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-009`, `TASK-007`.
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
  - Notes: `items/TASK-013/TASK-013_notes.md`.
  - Spec: `items/TASK-013/TASK-013_spec.md`.

- `TASK-014` **Dialog-Demoseite für die Entwicklung**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Low.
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
  - Notes: `items/TASK-014/TASK-014_notes.md`.

- `TASK-011` **Unbehandelte Fehler und Render-Fehler erfassen**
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
  - Spec: `items/TASK-011/TASK-011_spec.md`.

- `TASK-004` **App-Config laden und prüfen**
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
  - Notes: `items/TASK-004/TASK-004_notes.md`.
  - Spec: `items/TASK-004/TASK-004_spec.md`.

- `TASK-005` **Plugins erkennen, aktivieren und laden**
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
  - Notes: `items/TASK-005/TASK-005_notes.md`.
  - Spec: `items/TASK-005/TASK-005_spec.md`.

- `TASK-006` **ESLint-Regel: Plugin-Imports über requires erlauben**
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
  - Notes: `items/TASK-006/TASK-006_notes.md`.
  - Spec: `items/TASK-006/TASK-006_spec.md`.

- `STORY-003` **Plugin-Registry und Aktivierung per Config**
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
  - Resolution: Vom Projektverantwortlichen am 2026-10-01 bestätigt.
  - Notes: `items/STORY-003/STORY-003_notes.md`.

- `TASK-010` **Log-Ausgabe ans Backend**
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
  - Notes: `items/TASK-010/TASK-010_notes.md`.
  - Spec: `items/TASK-010/TASK-010_spec.md`.

- `STORY-007` **Logging im Core**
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
  - Notes: `items/STORY-007/STORY-007_notes.md`.

- `STORY-008` **Dialoge (Modals) als Hook im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`.
  - Goal: Der Core stellt Hinweis- und Bestätigungsdialoge über einen Hook
    `useModals()` bereit, den Core und Plugins nutzen. Übernommen und
    bereinigt aus `src_old/Views/Basics/RootLayout/Modals/`: Hinweis mit
    Schweregrad, Nutzertext und aufklappbaren technischen Details;
    Bestätigung mit Ja/Nein als Promise; Bestätigung mit eigenem Inhalt, der
    Daten zurückgibt.
  - Completion criteria: `useModals()` ist über die öffentliche API des Core
    nutzbar und meldet einen klaren Fehler außerhalb des Providers; ein
    Hinweis zeigt Schweregrad, Titel, Nutzertext, Zeitpunkt und zugeklappte
    Details; eine Bestätigung liefert `true` nur bei Bestätigen, sonst
    `false`; eine Bestätigung mit eigenem Inhalt liefert Auswahl und die
    zuletzt eingegebenen Daten; alle Texte kommen über i18n (de, en, fr);
    alle bedienbaren Elemente tragen Test-IDs (Regel 7); die Altlasten aus
    den Notizen sind entschieden und umgesetzt.
  - Summary: Core und Plugins können einheitlich Meldungen und Rückfragen an
    den Nutzer anzeigen.
  - Notes: `items/STORY-008/STORY-008_notes.md`.
  - Deleted: 2026-09-30.
