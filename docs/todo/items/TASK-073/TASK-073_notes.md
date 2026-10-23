# TASK-073 — Prozessübersicht: Formulare ausblenden, Patient wählen und öffnen

## State

Umgesetzt und gemergt (modularRefactor, 063ec9e9): In der Prozessübersicht lassen sich die Spalten je Formular über Schalter in der Kopfzeile aus- und einblenden (Zustand gehört zur Vorlage). Ein Klick auf eine Zeile wählt den Patienten (PIZ in der Adresse, Vorlage bleibt, Zeile markiert); ein Doppelklick öffnet „Prozesse“ dieses Patienten, solange das Feature `processes` aktiv ist, sonst wirkt er wie ein Klick. Die geteilte Tabelle kennt jetzt `onRowDoubleClick`. Tests, `tsc`, ESLint grün. Offen: Prüfung in der App und gegen das echte Backend; der Doppelklick öffnet den neuesten Prozess (TASK-077).

State confirmed after entry 2026-10-23 — Umsetzung: Formulare ausblenden, Patient wählen und öffnen (75c47734abb1)

## 2026-10-23 — Umsetzung: Formulare ausblenden, Patient wählen und öffnen

### Discussed

- Der Link zu einem Patienten (`linkToPatient` aus `usePatientActions`) verwirft die Ansichts-Parameter. Ein Klick über `selectPatient` hätte `template` aus der Adresse gelöscht, und die Tabelle wäre verschwunden.
- Wohin führt der Doppelklick? Die Zeile liefert nicht sicher die `process_value_id`; „Prozesse“ zeigt den neuesten Prozess des Patienten.
- Unterformulare in der Übersicht: Variante C (Detailbereich mit dem Baum) als eigener Task, siehe Notizen von STORY-015.

### Decided

- Ein Klick baut den Link mit `linkToPatient(undefined, piz)` und hängt `template` wieder an (`?piz=…&template=…`); die Zeile des gewählten Patienten ist markiert.
- Der Doppelklick öffnet `/patient/details/process-manager/processes?piz=…`, solange das Feature `processes` aktiv ist (`useFeature`); sonst wirkt er wie ein Klick. Er öffnet vorerst den neuesten Prozess des Patienten; TASK-077 stellt ihn auf den Prozess der Vorlage um.
- Die geteilte Tabelle bekommt `onRowDoubleClick` (ein Klick auf Knopf oder Link in einer Zelle zählt nicht). Der Zustand der ausgeblendeten Formulare lebt auf der Seite (nicht in der Adresse) und gehört zur gewählten Vorlage; eine andere Vorlage beginnt mit allen Formularen.
- Der Baum-Detailbereich wurde als TASK-077 angelegt (Entscheidung des Owners, 23.10.).

### Open

- Gegen das echte Backend und in der App ungeprüft: Verhalten von Klick und Doppelklick, Aussehen der Schalter in der Kopfzeile.
- Der Doppelklick öffnet den neuesten Prozess des Patienten, nicht den der Vorlage (bis TASK-077).
