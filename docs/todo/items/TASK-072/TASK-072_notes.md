# TASK-072 — Prozessübersicht: Tabelle mit Spalten je Feld

## State

Umgesetzt und gemergt (modularRefactor, 0e8ff14e): Der Eintrag „Prozessübersicht“ (Feature `process-overview`) in der Sidebar der Übersicht zeigt nach Wahl einer Vorlage (Ansichts-Parameter `template`) eine Tabelle aller Patienten mit diesem Prozess, mit Patientenspalten und einer Spalte je Feld. Es ist die vorhandene geteilte Tabelle; der Standard-Adapter schickt jetzt feste Zusatzparameter (`pid`) mit. Unterformular-Felder haben keine Spalte. Tests, `tsc`, ESLint grün. Offen: Prüfung gegen das echte Backend (Zeilenform, Filter der Feldspalten); Frage zu Unterformularen in den Notizen von STORY-015. Formulare ausblenden und Zeile anklicken: TASK-073.

State confirmed after entry 2026-10-23 — Umsetzung: Prozessübersicht als Tabelle (45fab387f1c5)

## 2026-10-23 — Umsetzung: Prozessübersicht als Tabelle

### Discussed

- Wiederverwendung: Die Übersicht nutzt die vorhandene geteilte Tabelle (ag-grid Community, DataTable); keine Neuerfindung. Die Spec fragte, ob das Überschreiben je Spalte (`queryType`, `queryTable`, `queryPivot`) für die Feldspalten reicht: Ja. Neu ist nur der feste Zusatzparameter `pid`.
- Wohin kommen die Zusatzparameter: als Option `params` des Standard-Adapters oder als Prop an DataTable? Eine Prop an DataTable wurde zuerst geschrieben und wieder entfernt, weil die Übersicht wegen der Spalten-Abweichungen ohnehin einen eigenen Adapter übergibt.
- Unterformular-Felder in der Übersicht: ag-grid Tree Data und Master/Detail sind Enterprise und passen nicht zum Infinite Row Model; weitere Ideen und die offene Frage stehen in den Notizen von STORY-015.

### Decided

- Unterformular-Felder bekommen keine Spalte (Variante A, Entscheidung des Owners, 23.10.).
- Der Standard-Adapter der geteilten Tabelle schickt feste Zusatzparameter zwischen Tabelle und Filter mit (`table=patients&pid=<id>&filter=…`, URL-kodiert); die Patiententabelle bleibt unverändert.
- Die Zeilenform liest `fieldsByForms` (Altcode) und `fieldsByForm` (Spec) gleichermaßen, bis das Backend geprüft ist.
- Die Vorlage steht als Ansichts-Parameter `template` in der Adresse; Formulare ausblenden, Zeile anklicken und Doppelklick bleiben bei TASK-073.

### Open

- Gegen das echte Backend ungeprüft: Zeilenform, `pid`, Filtern und Sortieren der Feldspalten mit `queryType: "id"` und dem Feldtyp als Tabelle.
- Wie sind Unterformulare in der Übersicht erreichbar? Siehe Notizen von STORY-015.
