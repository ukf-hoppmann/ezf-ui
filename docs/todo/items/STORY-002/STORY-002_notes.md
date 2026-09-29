# STORY-002 — Architekturregeln automatisch prüfen

## 2026-09-29 — Planung

### Discussed

- Eigene ESLint-Regel im Projekt gegen `eslint-plugin-boundaries`: die eigene Regel braucht keine neue Abhängigkeit (Regel 9) und kann `requires` später direkt aus der Plugin-Definition lesen.
- Regel 2.1 nannte `shared` nicht ausdrücklich, verbot aber Deep-Imports in jede andere Schicht.

### Decided

- Eigene Regel `architecture/boundaries` in `configs/eslint/`, getestet mit ESLints `RuleTester` unter Vitest; keine neue Abhängigkeit.
- A: Imports zwischen Plugins werden vorerst immer gemeldet; die Ausnahme für `requires` kommt mit STORY-003 (Kriterien beider Stories angepasst).
- B: Tests sind kein Produktionscode und dürfen Interna aus `src` importieren; nur `src_old` ist verboten.
- C: Auch `shared` wird nur über `src/shared/index.ts` importiert; Regel 2.1 entsprechend klargestellt.
- D: `app` importiert nur `core` und Plugin-Einstiegspunkte, nicht `shared`, wie in Regel 1.2.
