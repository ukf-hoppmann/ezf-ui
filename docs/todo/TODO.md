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
  - Summary: Die UI wird wie das Backend aufgebaut: ein schlanker Kern und
    Plugins, die sich zur Laufzeit per Config an- und abschalten lassen. Der
    alte Code wandert nach `src_old`, der neue Aufbau startet von null.
  - Notes: `items/EPIC-001/EPIC-001_notes.md`.
  - Goal: Ein neues `src` mit Core (Boot, Config, Routen, Store, Auth,
    Patient, Root-Layout), `shared`-Schicht und Plugin-Infrastruktur
    (Registry, Slots, Unterrouten, Aktivierung per JSON-Schema-geprüfter
    Config) nach `docs/development/architecture.md`; der bisherige Code liegt
    unverändert in `src_old`.
  - Completion criteria: `src` ist nach `src_old` verschoben und nichts
    importiert daraus; der Core importiert kein Plugin; ein Plugin lässt sich
    per Config an- und abschalten und die App läuft in jeder Kombination;
    eine ungültige Config wird beim Start mit klarer Meldung abgelehnt; die
    Abhängigkeitsregeln werden per ESLint geprüft und `tsc` sowie `eslint`
    laufen fehlerfrei.
- `EPIC-002` **ProcessManager als Plugin**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `EPIC-001`.
  - Summary: Die bisherige Prozessverwaltung (Prozess-Übersicht,
    Prozessliste, Formular-Stepper, Unterformulare) wird als erstes großes
    Plugin im neuen Aufbau umgesetzt. Die Formular-Engine wird vorher
    gesondert geplant.
  - Notes: `items/EPIC-002/EPIC-002_notes.md`.
  - Goal: Das Plugin `process-manager` bietet die Funktionen der bisherigen
    Prozessverwaltung mit eigener Hauptroute, Unterrouten, eigenem State und
    eigenen API-Endpunkten nach den Architekturregeln.
  - Completion criteria: Prozess-Übersicht, Prozessliste, Formular-Stepper
    mit Speichern und Validierung sowie rekursive Unterformulare funktionieren
    wie in `src_old`; das Plugin ist abschaltbar, ohne dass die App bricht;
    es nutzt Core und andere Schichten nur über deren öffentliche API.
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
    `process-manager` in `requires` und nutzt nur dessen öffentliche API; ist
    der ProcessManager inaktiv, ist auch der Builder inaktiv.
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

- `STORY-003` **Plugin-Registry und Aktivierung per Config**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`, `TASK-002`, `STORY-007`.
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
  - Notes: `items/STORY-003/STORY-003_notes.md`.

- `STORY-004` **Navigation und Slots**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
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
    per URL erreichbar und übersteht ein Neuladen; ist das Host-Plugin
    inaktiv, verschwindet auch das Unterplugin ohne Fehler.
  - Summary: Plugins erscheinen automatisch in der Navigation, und kleine
    Plugins können sich in große einhängen.
  - Notes: `items/STORY-004/STORY-004_notes.md`.

- `STORY-005` **Store, API und Auth im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`, `TASK-002`.
  - Goal: Plugins hängen eigene Store-Slices (unter ihrer Plugin-ID) und
    API-Endpunkte an den Core an; der Core stellt die Basis-API mit
    Behandlung von 401/407 und den LDAP-Login bereit.
  - Completion criteria: Ein Beispiel-Plugin nutzt eigenen State und einen
    eigenen Endpunkt; ist es inaktiv, fehlt sein Slice im Store; eine
    401-Antwort leitet auf den Login um; Login und Logout funktionieren wie
    in `src_old`.
  - Summary: Store, API-Anbindung und Anmeldung werden in den Core gebracht.
  - Notes: `items/STORY-005/STORY-005_notes.md`.

- `STORY-006` **Fachliche Domänen im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-005`.
  - Goal: Der Core hat einen einheitlichen, schlanken Aufbau für fachliche
    Daten, die mehrere voneinander unabhängige Plugins brauchen (State,
    Endpunkte und öffentliche API je Domäne, exportiert über
    `core/index.ts`). Der Patient ist die erste Domäne.
  - Completion criteria: Die Patienten-Domäne ist nach diesem Aufbau
    umgesetzt; Plugins nutzen sie nur über die öffentliche API des Core; ein
    Patient lässt sich wie in `src_old` per PIZ in der URL öffnen.
  - Summary: Der Kern bekommt einen festen Platz für Daten, die mehrere
    Plugins teilen. Als Erstes kommt der Patient dorthin; welche
    Patientendaten das genau sind, klärt ein eigener Task.

- `TASK-001` **Patienten-Domäne klären und spezifizieren**
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Festlegen, welche Patientendaten der Core hält, wie sie geladen
    werden und wie Plugins den aktuellen Patienten auswählen und lesen; das
    Ergebnis ist die Spec von `STORY-006`.
  - Completion criteria: Die Spec von `STORY-006` liegt vor und ist vom
    Projektverantwortlichen freigegeben.
  - Summary: Klärt, wie der Patient im Kern aussehen soll, bevor er
    umgesetzt wird.

- `STORY-007` **Logging im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: In progress.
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
  - Notes: `items/STORY-007/STORY-007_notes.md`.

- `TASK-004` **App-Config laden und prüfen**
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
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
  - Notes: `items/TASK-004/TASK-004_notes.md`.
  - Spec: `items/TASK-004/TASK-004_spec.md`.

- `TASK-005` **Plugins erkennen, aktivieren und laden**
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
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
  - Notes: `items/TASK-005/TASK-005_notes.md`.
  - Spec: `items/TASK-005/TASK-005_spec.md`.

- `TASK-006` **ESLint-Regel: Plugin-Imports über requires erlauben**
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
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
  - Notes: `items/TASK-006/TASK-006_notes.md`.
  - Spec: `items/TASK-006/TASK-006_spec.md`.

- `TASK-007` **Dialoge (Modals) als Hook im Core**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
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
  - Notes: `items/TASK-007/TASK-007_notes.md`.
  - Spec: `items/TASK-007/TASK-007_spec.md`.

- `TASK-009` **Logger-Kern mit Level, Herkunft und austauschbaren Ausgaben**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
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
  - Spec: `items/TASK-009/TASK-009_spec.md`.

- `TASK-010` **Log-Ausgabe ans Backend**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Open.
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
  - Spec: `items/TASK-010/TASK-010_spec.md`.

- `TASK-011` **Unbehandelte Fehler und Render-Fehler erfassen**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Open.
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
  - Spec: `items/TASK-011/TASK-011_spec.md`.

- `TASK-012` **Prüfen, ob Log-Fälle vor dem Login fürs Backend relevant sind**
  - Type: Task.
  - Parent: `STORY-007`.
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
  - Summary: Später prüfen, ob Fehler, die vor dem Anmelden passieren, auch
    auf dem Server gespeichert werden sollten.

- `TASK-013` **reportError: Fehler loggen und dem Nutzer zeigen**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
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
  - Spec: `items/TASK-013/TASK-013_spec.md`.
  - Notes: `items/TASK-013/TASK-013_notes.md`.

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

- `TASK-014` **Dialog-Demoseite für die Entwicklung**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: No.
  - Status: Awaiting confirmation.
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
  - Notes: `items/TASK-014/TASK-014_notes.md`.
