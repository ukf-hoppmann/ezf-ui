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
