# STORY-015 — Prozessübersicht: Tabelle aller Patienten zu einer Vorlage

## State

- Vorlage steht als Ansichts-Parameter `template` in der URL.
- Klick wählt den Patienten, Doppelklick öffnet „Prozesse“ dieses Patienten, solange das Feature `processes` aktiv ist.
- Feature `process-overview`, Bindung in TASK-062.
- Spec aktuell; Entscheidungen zur Aufteilung in den Notizen von EPIC-002.

State confirmed after entry 2026-10-22 — Doppelklick bei abgeschaltetem Feature `processes` (1146101cbbe7)

## 2026-10-22 — Vorlage in der URL und Doppelklick

### Discussed

- Vorschläge aus der Spec: a) die gewählte Vorlage als Ansichts-Parameter `template` (process_id), damit Neuladen und Zurück funktionieren wie bei den Prozessen; b) Doppelklick auf eine Zeile öffnet „Prozesse“ dieses Patienten, entsprechend dem Sprung in die Detailansicht (damals der ProcessManager) in `src_old`.

### Decided

- 2026-10-22: Beide Vorschläge übernommen.

## 2026-10-22 — Doppelklick bei abgeschaltetem Feature `processes`

### Decided

- 2026-10-22: Features hängen nicht voneinander ab (Regel 3.6). Ist `processes` aus, wirkt der Doppelklick wie der einfache Klick; die Prüfung über `useFeature` kommt mit TASK-062. Der Eintrag gehört zum Feature `process-overview`.
