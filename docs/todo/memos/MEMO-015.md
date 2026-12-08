# MEMO-015
Uid: 480ff985-09ef-4818-9c12-9582b937eb73
Summary: Backend-Team: Filter für inaktive Prozesse in der Prozessübersicht besprechen
Status: waiting
Topic: TOPIC-001
Review: 2026-12-08T07:00:00Z
Mode: any
Created: 2026-12-04T12:04:25.771075Z
Updated: 2026-12-04T12:04:25.771075Z
Archived: false
Deleted:

Entschieden am 2026-12-07: Inaktive Prozesse sollen in der Prozessübersicht vorkommen. Standardmäßig sind sie ausgeblendet; ein Schalter in der Kopfzeile der Übersicht nimmt sie hinein, dann erscheinen sie ausgegraut. Der Schalter ist nur lokaler Zustand der Ansicht (`useState`).

**Morgen früh mit dem Backend-Team besprechen:** Für diesen Filter muss das Backend angepasst werden. Die Übersicht lädt die Zeilen seitenweise vom Backend (Sortieren, Filtern und Blättern laufen dort); im Frontend lässt sich nach „inaktiv“ nicht filtern, ohne das Blättern und die Gesamtzahl zu verfälschen.

Eckpunkte für das Gespräch:

1. **Filter im Backend:** Die Patiententabelle mit festem Parameter `pid` (Vorlage) soll einen Parameter bekommen, der inaktive Prozesse ein- oder ausschließt (etwa wie `includeInactives` bei den Formular-Endpunkten). Vorgabe der UI: ohne den Parameter bleiben inaktive Prozesse draußen. Das gilt für die Zeilen und für die Gesamtzahl.
2. **Zusätzliche Felder je Zeile:** Die Zeile der Übersicht (`getViewByProcessId`) hat heute nur `patient` und `fieldsByForms`. Gewünscht: `process_value_id` (eindeutig, je Prozess) und `active` (Aktiv-Zustand des Prozesses, nicht der Felder) direkt neben `patient`; optional `created_at`. Befund am vollständigen Datensatz: Eine Zeile enthält nur `patient` und `fieldsByForms`; die `form_id` dort ist die der Vorlage, das `active` dort gehört zum Feld. Die UI braucht `active` zum Ausgrauen und `process_value_id` als Zeilen-ID.
3. **Eine Zeile je Prozess:** Ein Patient kann mehrere Prozesse haben, auch mehrere derselben Vorlage. Die Übersicht liefert schon mehrere Zeilen je Patient (an echten Daten gesehen: zwei Zeilen mit gleicher `patient.id`). Mit der `process_value_id` als Zeilen-ID ersetzt sie die PIZ (die ist nur je Patient einmalig); damit kann der Doppelklick genau den Prozess öffnen. Backend: bestätigen, dass das gewollt und stabil ist.
4. **Zeitplan:** Die UI-Umsetzung wartet auf die Antwort; die Aufgabe im Backlog hängt an diesem Gespräch.

Danach: Ergebnis in die Notes von TASK-137 eintragen, dann das Memo auf `done` setzen.
