# TASK-037 — Store mit Plugin-Slices

## 2026-10-09 — Entscheidungen aus TASK-036

### Decided

- Redux Toolkit (`@reduxjs/toolkit` 2.13) und `react-redux` (9.3) als Laufzeit-Abhängigkeiten freigegeben; `redux` und `@types/react-redux` nicht direkt installieren.
- Die Plugin-Definition bekommt ein Feld für den Reducer; `src/app` baut den Store einmal je Start nach der Registry aus `registry.active()` und vor dem Rendern. Kein nachträgliches Einhängen, weil zur Laufzeit nichts abgeschaltet wird (TASK-005).
- Der Core legt das Fach unter die Plugin-ID; ein Plugin wählt den Namen nicht. Ein ungültiger Reducer macht das Plugin `failed` (`definition-invalid`).
- Der Core hat vorerst kein eigenes Fach: Hell/Dunkel merkt sich MUI (TASK-019), gemeinsamer Zustand wie der aktuelle Patient kommt mit STORY-006, der Anmeldezustand liegt außerhalb des Stores (TASK-039). Ausnahme: Cache der Basis-API (TASK-038).
- Architekturregel 5.3 geändert: Zustand, den Plugins ohne Abhängigkeit untereinander teilen, gehört einem Plugin, das alle in `requires` haben.
- Details und Gründe: Notizen von TASK-036, Blöcke 1 und 2.

## 2026-10-14 — Umsetzungsplan, Ort des Store-Baus

### Discussed

- Die Spec nennt main.tsx als Ort für createAppStore; seit TASK-039 läuft der Start in startApp.

### Decided

- Der Store wird in startApp direkt nach startPlugins gebaut (nach der Anmeldung) und im Ergebnis kind app als Feld store geliefert; main.tsx reicht ihn nur an den StoreProvider weiter. Inhaltlich unverändert zur Spec: einmal je Start, nach Anmeldung und Plugin-Start, kein nachträgliches Einhängen.
- Der Core exportiert zusätzlich StoreProvider, damit src/app react-redux nicht selbst importiert.
- Plan in 8 Abschnitten: Pakete, reducer-Feld, createAppStore, React-Zugang, startApp, Beispiel-Plugin-Zähler, Doku, Integration.

## 2026-10-14 — Umsetzung abgeschlossen

### Discussed

- Alle 8 Abschnitte umgesetzt, 871 Vitest-Tests und der Build (tsc, eslint, vite) laufen.

### Decided

- Beispiel-Plugin: Slice, Selektor selectExampleCount, Aktion exampleCountUp und exampleTestIds werden aus der index.ts exportiert.
- Ein Core-Fach, dessen Name eine Plugin-ID ist, lässt createAppStore mit einem Fehler scheitern.
