# NEW-overview-inactive-filter — Prozessübersicht: inaktive Prozesse mit Filter ein- und ausblenden

## State

- Goal/Status: 2026-12-07 Entscheidungen zur UI stehen, Umsetzung wartet auf das Gespräch mit dem Backend-Team.
- Next step: 2026-12-08 Mit dem Backend-Team Filter und Kennzeichen je Zeile klären (MEMO-015); Ergebnis hier eintragen, dann Spec und Plan.
- Open:
  - Backend: Parameter zum Ein- und Ausschließen inaktiver Prozesse für die Patiententabelle mit `pid`, Kennzeichen `active` je Zeile (2026-12-07)
  - Backend: bestätigen, dass die Übersicht je Prozess eine Zeile liefert und `process_value_id` in jeder Zeile steht (2026-12-07)
  - Frontend: Zeilen-ID von der PIZ auf `process_value_id` umstellen; Auswahl des Patienten und Doppelklick (öffnet genau diesen Prozess) neu denken (2026-12-07)
- Decided:
  - Inaktive Prozesse kommen in der Übersicht vor; vorgegeben ausgeblendet, über einen Schalter einblendbar (2026-12-07)
  - Eingeblendete inaktive Zeilen sind ausgegraut, mehr nicht (kein Symbol, keine Statusspalte) (2026-12-07)
  - Der Zustand des Schalters ist lokaler State der Ansicht (`useState` in der Seite), nicht im Store und nicht in der URL (2026-12-07)
  - Klick auf eine inaktive Zeile wählt den Patienten, Doppelklick öffnet „Prozesse“ wie bei aktiven (2026-12-07)
  - Die Übersicht hat eine Zeile je Prozess, nicht je Patient: Ein Patient kann mehrere Zeilen haben, auch mehrere Prozesse derselben Vorlage. Das Backend liefert die `process_value_id` immer mit; sie ist eindeutig und ersetzt die PIZ als Zeilen-ID (2026-12-07)
  - Gefiltert wird im Backend, nicht in der UI, weil Blättern und Gesamtzahl dort laufen (2026-12-07)
- References: MEMO-015; STORY-032; STORY-015 (Prozessübersicht); TASK-077 (Notizen zu mehreren Prozessen je Patient)

State confirmed after entry 2026-12-07 — Eine Zeile je Prozess, `process_value_id` als Zeilen-ID (045243ad5921)


## 2026-12-07 — Anforderung und offene Fragen ans Backend

### Discussed

- Ist-Zustand: Die Übersicht (`ProcessOverviewPage` → `OverviewTable`) ist die geteilte Tabelle mit dem Standard-Adapter für `patients` und festem Parameter `pid`; Sortieren, Filtern und Blättern laufen im Backend. Eine Zeile (`OverviewRow`) hat nur `patient` und `values`, kein Kennzeichen für den Zustand des Prozesses. Die Zeilen-ID ist die PIZ.
- Warum im Backend: Ein Filter in der UI würde Blättern und Gesamtzahl verfälschen.
- Mehrere Prozesse je Patient: Jeder Prozess hat seine eigene `process_value_id` (sie ist die Identität eines gespeicherten Prozesses; sie wird zum Laden, Speichern und Inaktivieren gebraucht, die Vorlage `pid` ist dafür zu grob). Die Übersicht braucht sie heute nicht, weil sie von einer Zeile je Patient ausgeht. Aus STORY-032 ist bekannt, dass `list_patient_processes.sql` je Patient und Vorlage nur eine Zeile liefert.
- Zustand: In der Prozessliste liegt `showInactive` im Slice des Plugins (global, vorgegeben „an“). Für die Übersicht wird ein eigener lokaler Zustand genutzt, vorgegeben „aus“.

### Decided

- 2026-12-07: Entscheidungen wie im Kopf (Owner): Filter vorgegeben aus; lokaler `useState`; Klick und Doppelklick wie bei aktiven; Ausgrauen reicht.
- 2026-12-07: Das Backend muss für den Filter angepasst werden; der Owner bespricht es am 2026-12-08 mit dem Backend-Team. Eckpunkte stehen in `MEMO-015`.

### Open

- Die drei Fragen ans Backend (siehe Kopf).

## 2026-12-07 — Eine Zeile je Prozess, `process_value_id` als Zeilen-ID

### Discussed

- Antwort des Owners auf die Frage nach mehreren Prozessen: Die `process_value_id` soll in der Übersicht immer mitgeliefert werden und ist eindeutig. Sie soll statt der PIZ die Zeilen-ID sein, weil die PIZ nur je Patient einmalig ist, die Übersicht aber mehrere Zeilen je Patient bekommen kann. Ein Patient kann auch mehrere gleiche Prozesse (derselben Vorlage) haben; Beispiel der Prozessliste: zwei aktive Prozesse „Modellvorhaben“ mit gleicher `process_id` und verschiedener `process_value_id` (04.12. und 07.12.).
- Folgen für die UI: `rowId` und der Typ `OverviewRow` ändern sich (`process_value_id`, `active`). Die Auswahl des aktuellen Patienten (Markierung der Zeile) vergleicht bisher über die PIZ; mit mehreren Zeilen je Patient wären sonst mehrere Zeilen markiert. Der Doppelklick kann den Prozess dieser Zeile öffnen statt den neuesten des Patienten (Verbesserung zu TASK-077/TASK-073).

### Decided

- 2026-12-07: Eine Zeile je Prozess; `process_value_id` ist die Zeilen-ID und kommt vom Backend in jeder Zeile (Owner).

### Open

- Backend bestätigt das (Gespräch am 2026-12-08).
- Wie die Zeile des aktuellen Patienten markiert wird, wenn er mehrere Zeilen hat (alle, oder nur die des zuletzt gewählten Prozesses).
