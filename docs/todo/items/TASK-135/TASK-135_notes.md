# TASK-135 — ProcessManager: Aktion „In Prozessen öffnen“

## State

- Goal/Status: Umgesetzt (§1–§3); Lint, Build und Tests grün; wartet auf Bestätigung.
- Next step: Owner bestätigt; STORY-033 stellt die Planungs-Session um.
- Open:
  - Keine.
- Decided:
  - `processesPage` liegt in `targets/processesPage.ts`, die Aktion in `entries/openProcessesAction.ts` (2026-12-07)
  - Feld `view` des Beitrags wird nicht gesetzt (Ziel braucht keine Ansichts-Parameter) (2026-12-07)
- References: STORY-033 (Spec Teil 3); TASK-133; TASK-134

State confirmed after entry 2026-12-07 — Umsetzung (ddd4307e3c07)

## 2026-12-07 — Umsetzung

### Abweichungen vom Plan

- Im Test „Feature aus“ klickt der Test zweimal und dann doppelt, weil `fireEvent.doubleClick` allein keine Klicks erzeugt (ein echter Doppelklick enthält zwei).
- Versionsentscheidung (SemVer-Modul ist aus): nicht nötig.
