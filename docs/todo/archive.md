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
