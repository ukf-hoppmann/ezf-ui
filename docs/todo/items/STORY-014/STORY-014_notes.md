# STORY-014 — Unterformulare: Einträge anlegen und kopieren

## State

- Eintrag nur unter gespeichertem Elternformular (Dialog des Cores).
- Der Baum zeigt das fertige Label aus dem Gerippe (TASK-066); vorläufige Einträge zeigen Feld-Label + „neu“.
- Offen: Aussehen des Unterformular-Felds im Formular (TASK-070).
- Entscheidungen zur Aufteilung in den Notizen von EPIC-002.

State confirmed after entry 2026-10-22 — Beschriftung kommt aus dem Gerippe (5afab3a8858f)

## 2026-10-22 — Elternformular speichern und Beschriftung von Einträgen

### Discussed

- Ein Eintrag nur unter gespeichertem Elternformular, wie in `src_old`; der Hinweis dort war `openAlert`, also schon ein modaler Dialog (`AlertModal`), neu über die Dialoge des Cores.
- Einträge eines Unterformular-Felds haben alle dasselbe Formular-Label. `src_old` zeigte „Label : Datum“ oder mit `child_formvalue_label` Werte aus Feldern des Eintrags und lud dafür jeden Eintrag. Das Gerippe enthält keine Feldwerte; `created_at` kann es mitliefern.

### Decided

- 2026-10-22: Eintrag nur unter gespeichertem Elternformular, Hinweis als Dialog des Cores.
- 2026-10-22: Vorerst zeigt jeder Eintrag „Label : Datum“ (z. B. „Vorerkrankungen : 2026-10-12 14:03“), auch bei `child_formvalue_label`; das Frontend lädt dafür keine Einträge nach. Der Owner klärt, ob das Backend die Beschriftung je Eintrag fertig im Gerippe liefert (Label + Datum oder aus den gewählten Feldern zusammengesetzt, z. B. „Demenz in Jugend“); dann zeigt das Frontend nur noch dieses Label.

## 2026-10-22 — Beschriftung kommt aus dem Gerippe

### Discussed

- Bisher: vorerst immer „Label : Datum“, Beschriftung aus Feldwerten erst mit dem Backend-Endpunkt. Owner: Der Baum nimmt nur das Label; die Zwischenlösung des Gerippes soll es schon passend bauen.

### Decided

- 2026-10-22: Das Gerippe liefert je Eintrag ein fertiges Anzeige-Label („Label : Datum“ oder aus den Feldern nach `child_formvalue_label`), gebildet in TASK-066. Diese Story bildet keine Beschriftung; TASK-071 heißt „Unterformular-Einträge kopieren“, die Story „Unterformulare: Einträge anlegen und kopieren“.
- 2026-10-22 (Vorschlag in der Spec, beim Owner nachzufragen): Ein vorläufiger Eintrag zeigt bis zum Speichern das Label des Unterformular-Felds mit dem Zusatz „neu“.
