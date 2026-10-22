# STORY-014 — Unterformulare: Einträge anlegen, kopieren und beschriften

## State

- Eintrag nur unter gespeichertem Elternformular (Dialog des Cores).
- Beschriftung vorerst „Label : Datum“; die Beschriftung aus Feldwerten soll später fertig vom Backend im Gerippe kommen (Sprint-Liste, Punkt 9).
- Offen: Aussehen des Unterformular-Felds im Formular (TASK-070).
- Entscheidungen zur Aufteilung in den Notizen von EPIC-002.

State confirmed after entry 2026-10-22 — Elternformular speichern und Beschriftung von Einträgen (2b1e84ce7e27)

## 2026-10-22 — Elternformular speichern und Beschriftung von Einträgen

### Discussed

- Ein Eintrag nur unter gespeichertem Elternformular, wie in `src_old`; der Hinweis dort war `openAlert`, also schon ein modaler Dialog (`AlertModal`), neu über die Dialoge des Cores.
- Einträge eines Unterformular-Felds haben alle dasselbe Formular-Label. `src_old` zeigte „Label : Datum“ oder mit `child_formvalue_label` Werte aus Feldern des Eintrags und lud dafür jeden Eintrag. Das Gerippe enthält keine Feldwerte; `created_at` kann es mitliefern.

### Decided

- 2026-10-22: Eintrag nur unter gespeichertem Elternformular, Hinweis als Dialog des Cores.
- 2026-10-22: Vorerst zeigt jeder Eintrag „Label : Datum“ (z. B. „Vorerkrankungen : 2026-10-12 14:03“), auch bei `child_formvalue_label`; das Frontend lädt dafür keine Einträge nach. Der Owner klärt, ob das Backend die Beschriftung je Eintrag fertig im Gerippe liefert (Label + Datum oder aus den gewählten Feldern zusammengesetzt, z. B. „Demenz in Jugend“); dann zeigt das Frontend nur noch dieses Label.
