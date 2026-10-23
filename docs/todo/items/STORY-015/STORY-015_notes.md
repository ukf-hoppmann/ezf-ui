# STORY-015 — Prozessübersicht: Tabelle aller Patienten zu einer Vorlage

## State

- Vorlage steht als Ansichts-Parameter `template` in der URL.
- Klick wählt den Patienten, Doppelklick öffnet „Prozesse“ dieses Patienten, solange das Feature `processes` aktiv ist.
- Feature `process-overview` (Bindung in TASK-062 erledigt).
- Die Übersicht nutzt die vorhandene geteilte Tabelle (ag-grid Community, `DataTable`); neu ist nur der feste Zusatzparameter `pid`.
- Unterformular-Felder bekommen in TASK-072 keine Spalte (Variante A).
- Offen: Wie sind Unterformulare in der Übersicht erreichbar? Empfehlung: Detailbereich mit dem Baum des angeklickten Patienten (TASK-073 prüfen), später evtl. Spalte „Anzahl Einträge“ (Backend-Frage). Ag-grid Tree Data und Master/Detail sind Enterprise, nicht empfohlen.

State confirmed after entry 2026-10-23 — Unterformular-Felder in der Prozessübersicht (d9bec323c336)

## 2026-10-22 — Vorlage in der URL und Doppelklick

### Discussed

- Vorschläge aus der Spec: a) die gewählte Vorlage als Ansichts-Parameter `template` (process_id), damit Neuladen und Zurück funktionieren wie bei den Prozessen; b) Doppelklick auf eine Zeile öffnet „Prozesse“ dieses Patienten, entsprechend dem Sprung in die Detailansicht (damals der ProcessManager) in `src_old`.

### Decided

- 2026-10-22: Beide Vorschläge übernommen.

## 2026-10-22 — Doppelklick bei abgeschaltetem Feature `processes`

### Decided

- 2026-10-22: Features hängen nicht voneinander ab (Regel 3.6). Ist `processes` aus, wirkt der Doppelklick wie der einfache Klick; die Prüfung über `useFeature` kommt mit TASK-062. Der Eintrag gehört zum Feature `process-overview`.

## 2026-10-23 — Unterformular-Felder in der Prozessübersicht

### Discussed

- Problem: Die Übersicht hat eine Zeile je Patient mit einer Spalte je Feld der Hauptformulare. Ein Unterformular-Feld hat aber keinen einzelnen Wert, sondern eine Liste von Einträgen mit eigenen Feldern (z. B. mehrere Vorerkrankungen je Patient). Der Altcode gab solchen Feldern eine Textspalte, die nichts Sinnvolles zeigen kann.
- Frage des Owners: Kann ag-grid eine Tree-Tabelle, sodass ein Unterformular-Feld unter der Zeile neue Zeilen mit dem Unterformular öffnet? Antwort: Tree Data und Master/Detail sind ag-grid Enterprise (lizenzpflichtig, neue Abhängigkeit nach Architekturregel 9). Außerdem lädt die geteilte Tabelle über das Infinite Row Model; das lässt sich mit Tree Data und Master/Detail nicht verbinden (dafür wäre das Server-Side Row Model nötig, ebenfalls Enterprise, mit anderem Backend-Format). Aus dem Code und dem Wissen über ag-grid geschlossen, nicht in der Dokumentation nachgelesen.
- Ideen: A) keine Spalte für Unterformular-Felder. B) Spalte „Anzahl Einträge“ je Unterformular-Feld; braucht, dass das Backend die Zahl je Zeile liefert und danach filtern kann (Backend-Wunsch, EPIC-005). C) Detailbereich unter oder neben der Tabelle: Klick auf eine Zeile zeigt den Prozess dieses Patienten als Baum (der vorhandene `ProcessTreeView`, nur lesend) mit seinen Unterformular-Einträgen; nutzt vorhandene Teile, kein Enterprise, gehört zu TASK-073 (Zeile anklicken). D) Zeile aufklappen mit Master/Detail oder Tree Data in ag-grid; Enterprise, Umbau der Tabelle, nicht empfohlen. E) Eine Zeile je Eintrag (der Patient steht mehrfach); braucht ein anderes Backend-Format.

### Decided

- 2026-10-23: Für TASK-072 gilt Variante A: Unterformular-Felder bekommen keine Spalte. Die Übersicht nutzt die vorhandene geteilte Tabelle (`DataTable`, ag-grid Community) und braucht dafür nur den festen Zusatzparameter `pid`; keine neue Tabelle.

### Open

- Wie sollen Unterformulare in der Übersicht erreichbar sein? Empfehlung: Variante C in TASK-073 prüfen (Detailbereich mit dem Baum des angeklickten Patienten), danach Variante B, falls das Backend die Zahl der Einträge je Feld liefern kann (zu klären mit dem Backend-Team, EPIC-005). Entscheidung des Owners steht aus.
