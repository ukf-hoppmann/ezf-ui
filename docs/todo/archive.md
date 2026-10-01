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
  - Notes: `items/STORY-001/STORY-001_notes.md`.
  - Spec: `items/STORY-001/STORY-001_spec.md`.
  - Resolution: Vom Projektverantwortlichen am 2026-09-29 abgenommen: leere
    App-Shell mit i18n, Theme, RootLayout und Test-IDs; alter Stand in
    `src_old`; Merge-Commit 3d2e2f29.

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
  - Notes: `items/STORY-002/STORY-002_notes.md`.
  - Resolution: Confirmed by the project owner on 2026-09-29.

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
  - Notes: `items/TASK-003/TASK-003_notes.md`.
  - Resolution: Confirmed by the project owner on 2026-09-30.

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
  - Notes: `items/TASK-008/TASK-008_notes.md`.
  - Resolution: 2026-09-30: Vom Projektverantwortlichen bestätigt. Alle
    Umsetzungs-Tasks von STORY-007 haben freigegebene Specs.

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
  - Notes: `items/TASK-007/TASK-007_notes.md`.
  - Spec: `items/TASK-007/TASK-007_spec.md`.
  - Resolution: Confirmed by the project owner on 2026-09-30.
