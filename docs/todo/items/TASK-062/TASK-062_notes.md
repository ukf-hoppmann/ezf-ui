# TASK-062 — ProcessManager-Teile als Features anbieten

## State

- Features `processes` und `process-overview`; Engine und Vorlagenauswahl ohne Feature.
- Doppelklick der Übersicht nur bei aktivem `processes`.
- Config der Entwicklung trägt beide Features mit `true` ein (fail-safe).
- Keine Abhängigkeiten eingetragen, Feature-Story läuft parallel.

State confirmed after entry 2026-10-22 — Feature-Namen und Zuordnung im ProcessManager (1972697fa2d1)

## 2026-10-22 — Prüfung vor der Umsetzung

### Discussed

- Ein Plugin process-manager gibt es noch nicht (src/plugins kennt example, example-addon, patient und die Layout-Plugins). Der Task ist erst umsetzbar, wenn EPIC-002 das Plugin liefert und TASK-057 bis TASK-061 fertig sind.

### Open

- Welche Teile des ProcessManagers Feature oder Plugin sind, entscheidet der Owner, wenn das Plugin entsteht.

## 2026-10-22 — Feature-Namen und Zuordnung im ProcessManager

### Discussed

- Prüfung der Specs von EPIC-002 gegen TASK-056: Abhängigkeiten von TASK-062 fehlten; Doppelklick der Prozessübersicht führt zur Seite „Prozesse“ (Abhängigkeit zwischen Features, Regel 3.6); `entries` aus der TASK-056-Spec ist verwechselbar mit den Unterformular-Einträgen aus STORY-014; was ohne Feature bleibt, stand nirgends.

### Decided

- 2026-10-22: Keine Abhängigkeiten eintragen; der Owner setzt die Feature-Story gerade um.
- 2026-10-22: Feature-Namen `processes` (Sidebar-Eintrag „Prozesse“ mit Seite) und `process-overview` (Sidebar-Eintrag „Prozessübersicht“).
- 2026-10-22: Formular-Engine und Vorlagenauswahl gehören zu keinem Feature und bleiben als öffentliche API erhalten (ProcessBuilder).
- 2026-10-22: Ist `processes` aus, wirkt der Doppelklick der Prozessübersicht wie der einfache Klick (Prüfung über `useFeature`). Ziel und Abschlusskriterien entsprechend angepasst.
