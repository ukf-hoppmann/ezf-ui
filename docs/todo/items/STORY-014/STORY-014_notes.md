# STORY-014 — Unterformulare: Einträge anlegen und kopieren

## State

- Goal/Status: Alle Abschlusskriterien geprüft und erfüllt, Awaiting confirmation (2026-12-15)
- Next step: Bestätigung durch den Owner (2026-12-15)
- Open:
  - Speichern einer Kopie nicht gegen das echte Backend geprüft (TASK-078) (2026-11-03)
- Decided:
  - Eintrag nur unter gespeichertem Elternformular; Baum zeigt das fertige Label aus dem Gerippe, vorläufige Einträge Feld-Label + „neu“; Kopieren nur in der Leiste im Formular-Kopf (TASK-080) (2026-11-03)
  - Formular und Baum sind unabhängig, jeder zeigt nur, was seine API liefert; Form-Feld nur aus dem Formular (2026-12-11)
- References: EPIC-002, TASK-070, TASK-071, TASK-078, TASK-079, TASK-080, TASK-153, STORY-036 (2026-12-11)

State confirmed after entry 2026-12-15 — Prüfung auf Abschluss nach der Wiedereröffnung (529be52aab6f)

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

## 2026-11-03 — Alle Pflicht-Aufgaben abgeschlossen, Story wartet auf Bestätigung

### Discussed

- TASK-070, TASK-071, TASK-078, TASK-079 und TASK-080 sind abgeschlossen (2026-11-03).
- Abschlusskriterien geprüft: neue Einträge (auch „nur ein Eintrag“), vorläufige Einträge im Baum markiert und verwerfbar, Ansicht bleibt nach dem Speichern beim Eintrag, Kopieren über die Leiste im Formular-Kopf, Labels aus dem Gerippe mit den neuesten Einträgen oben (`buildProcessTree`, `sortNewestFirst`).

### Decided

- Story auf „Awaiting confirmation“ gesetzt; der Owner bestätigt den Abschluss.

### Open

- Speichern einer Kopie nicht gegen das echte Backend geprüft (TASK-078).

## 2026-12-11 — Wieder geöffnet: Form-Feld fehlt ohne Einträge

### Discussed

- Ein Form-Feld ohne Einträge fehlt im Formular und im Baum, bei neuen, kopierten und gespeicherten Einträgen sowie im Hauptformular. Ursache und Belege in den Notizen von TASK-153.

### Decided

- Story mit Zustimmung des Owners wieder geöffnet, weil die Anzeige von Unterformularen zu ihrem Inhalt gehört. Neuer Pflicht-Task TASK-153; der Backend-Teil steht als STORY-036 unter EPIC-005.
- Grundsatz: Formular und Baum sind unabhängig, jeder zeigt nur, was seine API liefert.

### Open

- keine

## 2026-12-15 — Prüfung auf Abschluss nach der Wiedereröffnung

### Discussed

- Alle Pflicht-Tasks sind Completed (`TASK-070`, `TASK-071`, `TASK-078`, `TASK-079`, `TASK-080`, `TASK-153`). Kriterien 1–5 sind durch sie belegt; `TASK-153` zeigt das Form-Feld nun allein aus dem Formular (`npm test` 3011 Tests grün).
- Der Baum-Teil der Wiedereröffnung (leere Form-Felder im Baum) hängt am Backend, `STORY-036` unter `EPIC-005`; er gehört nicht zu den Abschlusskriterien dieser Story.

### Decided

- Story auf „Awaiting confirmation“ gesetzt; der Owner bestätigt den Abschluss.

### Open

- Speichern einer Kopie nicht gegen das echte Backend geprüft (`TASK-078`).
