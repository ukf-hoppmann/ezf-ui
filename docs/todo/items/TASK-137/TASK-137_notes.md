# TASK-137 — Prozessübersicht: inaktive Prozesse mit Filter ein- und ausblenden

## State

- Goal/Status: 2026-12-08 Umgesetzt und getestet (Status Awaiting confirmation); Kriterium 5 (Prüfung gegen das echte Backend) liegt beim Owner.
- Next step: 2026-12-08 Owner prüft gegen das echte Backend (`includeInactives`, Markierung, Doppelklick) und bestätigt.
- Open:
  - Kriterium 5: Prüfung gegen das echte Backend ist aus der Cloud-Sitzung nicht möglich (2026-12-08)
- Decided:
  - Inaktive Prozesse kommen in der Übersicht vor; vorgegeben ausgeblendet, über einen Schalter „Inaktive anzeigen“ einblendbar (2026-12-07, Name 2026-12-08)
  - Eingeblendete inaktive Zeilen sind ausgegraut, mehr nicht (kein Symbol, keine Statusspalte) (2026-12-07)
  - Die Übersicht hat eine Zeile je Prozess; die `process_value_id` ist eindeutig, kommt vom Backend in jeder Zeile und ist die Zeilen-ID (2026-12-07)
  - Gefiltert wird im Backend, nicht in der UI, weil Blättern und Gesamtzahl dort laufen (2026-12-07)
  - Backend liefert den Parameter `includeInactives` (Text `true`/`false`, vorgegeben `false`) sowie `active` und `process_value_id` je Zeile (2026-12-08)
  - `includeInactives=true` liefert alle aktiven Prozesse und nur den neuesten inaktiven je Patient; ältere inaktive bleiben als Änderungshistorie zurück (Owner, 2026-12-08)
  - Der Zustand des Schalters ist lokaler `useState` der Übersicht, vorgegeben aus, unabhängig vom Schalter der Prozessliste (TASK-138, 2026-12-08)
  - Markiert wird genau eine Zeile (die `process_value_id`), gehalten im Ansichtsparameter `processValue` der Adresse; wechselt der Patient von außen, ist keine Zeile markiert (Owner, 2026-12-08)
  - Der Doppelklick öffnet den Patienten und dort genau den Prozess der Zeile; `processes` und `process-overview` sind getrennte Features, ohne `processes` wirkt der Doppelklick wie ein Klick (2026-12-08)
  - Ansichtsparameter werden umbenannt: `template` → `processTemplate` (Vorlage, `process_id`), `process` → `processValue` (`process_value_id`), in Prozessen, Übersicht und Builder; jetzt, weil vor der Veröffentlichung nichts gespeichert ist (Owner, 2026-12-08)
- References: TASK-138 (Ort des Zustands); MEMO-015; STORY-032; STORY-015 (Prozessübersicht); TASK-077 (Notizen zu mehreren Prozessen je Patient)

State confirmed after entry 2026-12-08 — Backend geliefert, Entscheidungen zu Filter, Markierung und Parametern (874dd5582052)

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

## 2026-12-08 — Zeilen-ID und Markierung: Befund an echten Daten

### Discussed

- Befund (Datensatz des Owners aus `getViewByProcessId`): Eine Zeile ist `{ patient, fieldsByForms }`. `patient` hat `id` (UUID des Patienten), Name, PIZ und so weiter. Die zwei Zeilen von „Sham Phoo“ und die zwei von „Pippilotta …“ haben dieselbe `patient.id`. Eine `process_value_id` oder `active` steht auf Zeilenebene nicht; die Formulare in `fieldsByForms` waren im Auszug nicht aufgeklappt. Die UI liest daraus nur `field_id` und `field_value`.
- Ursache der doppelten Markierung: `getRowId` liefert die PIZ, also haben zwei Zeilen dieselbe ID, und die Markierung läuft über diese ID (`selectedRowId` = PIZ des aktuellen Patienten). Doppelte Zeilen-IDs sind auch sonst ein Risiko in ag-grid (Zeilen werden verwechselt).
- Zwei getrennte Fragen: (1) Eindeutigkeit der Zeile, (2) was „ausgewählt“ heißt. Ein Klick wählt den Patienten, aber die Markierung gehört zu einer Zeile, also einem Prozess.
- Mögliche IDs: A) `process_value_id` je Zeile vom Backend: eindeutig und auch für den Doppelklick nötig, weil die Seite „Prozesse“ den Prozess über `process=<process_value_id>` wählt. B) `form_value_id` des ersten Hauptformulars, falls das Backend es in `fieldsByForms` schon mitliefert: je Prozess eindeutig, aber der Doppelklick kann den Prozess damit nicht öffnen. C) `patient.id` plus Zeilennummer der Seite: nicht stabil beim Sortieren, Filtern, Blättern. D) `patient.id` plus Hash der Feldwerte: zwei gleich gefüllte Prozesse kollidieren. Empfehlung: A.
- Markierung: Vorschlag, dass nur die angeklickte Zeile markiert ist (lokaler State der Ansicht, `process_value_id` der Zeile). Wird der Patient von außen gewechselt (Suchfeld), gibt es keine angeklickte Zeile: keine Markierung, oder alle Zeilen des Patienten leicht markiert, oder nur wenn es genau eine ist.

### Decided

- 2026-12-08: Der Doppelklick soll genau den Prozess der Zeile öffnen, nicht nur den Patienten (Owner).
- 2026-12-08: Die Kennzeichnung `active` je Zeile braucht das Backend ohnehin; zusätzliche Felder dürfen erbeten werden (Owner). Wunsch: `process_value_id` und `active` in jeder Zeile neben `patient`.

### Open

- Die Markierungsregel (siehe oben).
- Ob die Formulare in `fieldsByForms` schon IDs tragen; der Owner schaut in den aufgeklappten Datensatz.

Nur mitgeschrieben, nichts umgesetzt.

## 2026-12-08 — Ort des Schalter-Zustands (nicht geklärt)

### Discussed

- Der Owner will noch überlegen, ob der Zustand „inaktive anzeigen“ global (Redux, wie heute in der Prozessliste) oder lokal in der Ansicht liegt, eventuell lokal mit Ablage in einem Sitzungsspeicher (Session-Cookie bzw. `sessionStorage`).
- Redux: global, gilt über Seiten und Tabs der App hinweg, solange die App geladen ist; ein Neuladen der Seite setzt ihn zurück. Lokaler `useState`: gilt nur, solange die Ansicht eingehängt ist; beim Verlassen weg. Mit `sessionStorage` (kein Cookie, nichts geht ans Backend) bleibt er auch nach Neuladen im selben Tab erhalten.

### Decided

- Nichts. Die Entscheidung vom 2026-12-07 („lokaler `useState`“) gilt vorläufig weiter, wird aber nicht als geklärt geführt.

### Open

- Ort des Zustands für Prozessliste und Übersicht: Redux, lokaler State, lokaler State mit Sitzungsspeicher.

## 2026-12-08 — Vollständiger Datensatz von `getViewByProcessId`

### Discussed

- Der Owner hat den vollständigen Datensatz einer Seite gezeigt (16 Zeilen, 14 Patienten). Aufbau einer Zeile: `patient` (`id`, `first_name`, `last_name`, `primary_hospital_id`, `date_of_birth`, `sex`, `identifiers`) und `fieldsByForms`, eine Liste mit je `form_id` und `fields`. Ein Feld hat `field_id`, `field_name`, `field_abbreviation`, `field_label`, `field_type`, `field_value`, `field_order`, `active`.
- Befund: Nirgends steht eine Kennung des Prozesses. Keine `process_value_id`, keine `process_id`, kein Datum. Die `form_id` ist die ID des Formulars aus der Vorlage und in allen Zeilen gleich, also keine `form_value_id` und keine Zeilen-ID (Variante B aus dem Eintrag oben fällt weg). Das `active` an den Feldern gehört zum Feld der Vorlage, nicht zum Prozess; es darf nicht mit dem Aktiv-Zustand des Prozesses verwechselt werden.
- Die zwei Zeilen von „Sham Phoo“ (PIZ 05687261) und die zwei von „Pippilotta …“ (PIZ 15282096) sind nur an den Feldwerten zu unterscheiden (z. B. Diagnose). Zwei gleich gefüllte Prozesse wären gar nicht zu unterscheiden.
- Folge: Ohne Änderung im Backend lässt sich weder eine eindeutige Zeilen-ID bilden noch der Aktiv-Zustand des Prozesses anzeigen oder filtern.

### Decided

- 2026-12-08: Das Backend muss den Aktiv-Zustand des Prozesses je Zeile liefern (`active`); zusammen mit `process_value_id` je Zeile ist das die Mindestanforderung ans Backend (Owner).
- 2026-12-08: Vorschlag, noch nicht entschieden: zusätzlich `created_at` je Zeile, damit sich mehrere Prozesse derselben Vorlage in der Tabelle unterscheiden lassen.

### Open

- `created_at` je Zeile gewünscht? Als Spalte oder nur als Sortierung?
- Die Markierungsregel bleibt offen (siehe Eintrag oben).

Open from 2026-12-08 (Zeilen-ID und Markierung) resolved: Ob die Formulare IDs tragen; sie tragen nur die `form_id` der Vorlage.

## 2026-12-08 — Frage zum Ort des Zustands in einen eigenen Task ausgelagert

### Discussed

- Die Frage, wo der Zustand des Schalters liegt (Redux, lokaler `useState`, lokal mit `sessionStorage`), betrifft auch die Prozessliste aus STORY-032. Der Owner wollte sie als eigenen Task.

### Decided

- 2026-12-08: Die Frage mit allem Besprochenen ist in den Task TASK-138 übertragen (Owner). Dieser Task geht vorläufig von einem lokalen `useState` mit der Vorgabe „aus“ aus und wartet nicht auf die Entscheidung.

### Open

- Ob dieser Task von TASK-138 abhängen soll; das ändert `Dependencies` und braucht die Freigabe des Owners.

## 2026-12-08 — Abhängigkeit von TASK-138

### Decided

- 2026-12-08: Dieser Task hängt von TASK-138 ab (`Dependencies`, Owner). Die Umsetzung des Schalters beginnt erst, wenn der Ort des Zustands entschieden ist. Das ersetzt die Aussage vom selben Tag, dieser Task warte nicht auf die Entscheidung.

Open from 2026-12-08 (Frage zum Ort des Zustands in einen eigenen Task ausgelagert) resolved: Die Abhängigkeit ist eingetragen.

## 2026-12-08 — Backend geliefert, Entscheidungen zu Filter, Markierung und Parametern

### Discussed

- Das Backend hat den Parameter `includeInactives` für die Patiententabelle mit `pid` geliefert (Swagger: Text, Beispiel `false`) und liefert `process_value_id` und `active` je Zeile. Der vollständige Datensatz enthält nur aktive Zeilen, je Patient eine.
- Laut Swagger gehören zu `true` alle aktiven Prozesse und der neueste inaktive je Patient. Der Owner: `active` dient auch als Änderungshistorie (die nicht mehr aktiven Elemente bleiben als Reihenfolge nachvollziehbar), deshalb wird nur der letzte inaktive mitgegeben. Der Schalter heißt daher „Inaktive anzeigen“.
- Markierung: Mit der `process_value_id` als Zeilen-ID wird nur noch eine Zeile markiert, nicht mehr alle Zeilen eines Patienten. Der Doppelklick soll zusätzlich zum Patienten den gewählten Prozess öffnen.
- Der Prozess der Zeile steht im Ansichtsparameter, nicht im State, weil er Neuladen und Links überleben soll (Regel 2.5 von `plugins.md`). `template` der Übersicht ist die Vorlage (`process_id`, der feste Parameter `pid`), `process` der Seite „Prozesse“ die Instanz (`process_value_id`). Damit `process` nicht je Ansicht etwas anderes heißt, werden beide eindeutig benannt: `processTemplate` und `processValue`.
- Das Umbenennen jetzt statt später: Es gibt noch keine gespeicherten Adressen, die Veröffentlichung steht aus. Der Builder liest ebenfalls `template` (Vorlage) und wird mit umbenannt.
- Features: `processes` (Seite „Prozesse“) und `process-overview` sind getrennt; `OverviewTable` prüft `useFeature("processes")` schon heute.

### Decided

- 2026-12-08: Entscheidungen wie im Kopf (Owner): Filter über `includeInactives`, Name „Inaktive anzeigen“, ein Schalter je Ansicht als lokaler `useState`, Markierung einer Zeile im Parameter `processValue`, Doppelklick öffnet den Prozess, Umbenennen der Parameter jetzt.

### Open

- Prüfung gegen das echte Backend (Kriterium 5) durch den Owner.

Open from 2026-12-07 (Eine Zeile je Prozess, `process_value_id` als Zeilen-ID) resolved: Backend liefert die Zeilen-ID; die Markierung gilt für eine Zeile. Open from 2026-12-08 (Zeilen-ID und Markierung) resolved: `created_at` ist nicht nötig, die Zeilen unterscheidet die Markierung; Markierungsregel entschieden. Open from 2026-12-07 (Anforderung und offene Fragen ans Backend) resolved: Backend hat Filter und Kennzeichen geliefert.
