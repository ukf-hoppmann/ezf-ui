# Backlog-Archiv

Erledigte und abgelehnte Einträge, unverändert aus `TODO.md` verschoben nach
Entscheidung des Projektverantwortlichen.

Format: Claude_Harness-Backlogformat Version 1. Die Regeln stehen im
`todo`-Skill des claude-harness-Plugins (`skills/todo/format.md`).

## Work items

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
