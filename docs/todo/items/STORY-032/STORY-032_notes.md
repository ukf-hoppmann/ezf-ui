# STORY-032 — Prozesse inaktivieren und wiederherstellen, inaktive Prozesse nur lesen

## State

- Goal/Status: 2026-12-07 Wieder geöffnet für den Task „Prozessübersicht: inaktive Prozesse filtern“; die Prozessliste selbst ist umgesetzt und vom Owner bestätigt.
- Next step: 2026-12-07 Backend-Team klärt den Filter (MEMO-015); danach den Task umsetzen und die Story erneut zur Bestätigung vorlegen.
- Open:
  - Ob die Kriterien dieser Story um die Prozessübersicht ergänzt werden sollen (2026-12-07)
- Decided:
  - Aktive Prozesse wie bisher, inaktive ausgegraut; Symbol je Karte zum Inaktivieren/Wiederherstellen; Schalter zum Ein-/Ausblenden neben dem Sortieren, standardmäßig an (2026-12-04)
  - Jeder Prozess ist durch seine `process_value_id` einzeln; die UI gibt sie dem Backend mit und bekommt sie von dort (2026-12-04)
  - Annahme: Das Backend liefert je `process_value_id` genau einen Eintrag, den aktiven oder den letzten inaktiven; der heutige Stand von `getProcessListById` weicht davon ab und wird außerhalb dieses Backlogs behoben, dafür gibt es hier keinen Eintrag (2026-12-04)
  - Inaktive Prozesse sind abrufbar, aber nur lesbar: Felder deaktiviert über die neue Eigenschaft `readOnly` der Feldkomponenten, Formular ohne Speichern-Knopf (2026-12-04)
  - Im Nur-Lesen-Zustand sind Knöpfe, die Daten ändern oder speichern, ganz weg (Speichern, Verwerfen, neuer Eintrag, Kopieren); Felder bleiben sichtbar und deaktiviert (2026-12-04)
  - Der geöffnete Prozess bleibt beim Inaktivieren offen und wird nur lesbar (2026-12-04)
  - Ungespeicherte Eingaben: vor dem Inaktivieren nachfragen (2026-12-04)
  - Keine Sicherheitsabfrage vor dem Inaktivieren (2026-12-04)
  - Keine eigene Rechteprüfung (2026-12-04)
  - Story wieder geöffnet für den Task zur Prozessübersicht (2026-12-07)
- References: Spec STORY-032_spec.md; Backend ukf-hoppmann/EZF-Backend, Branch Development, Plugins/ProcessTracker (sql/list_patient_processes.sql, sql/persist_process_form.sql, sql/set_process_value_active_state.sql); EPIC-002

State confirmed after entry 2026-12-07 — Story wieder geöffnet für die Prozessübersicht (973f1929b557)

## 2026-12-04 — Anforderung und Backend-Endpunkt

### Discussed

- Backend (Branch `Development`): `POST /setProcessValueActiveState` mit `process_value_id` und `active`. Inaktivieren trifft genau die übergebene Zeile; Aktivieren nimmt die neueste inaktive Zeile desselben Patienten und derselben Vorlage und gibt deren ID zurück. Einzelheiten in der Spec.
- Der Owner fragte, warum das indirekt sei: ID und Zustand mitzugeben sei doch eindeutig. Antwort: Für das Inaktivieren stimmt das genau. Nur beim Wiederherstellen wählt das Backend selbst die Zeile; in der Praxis ist es die angezeigte, weil die Liste ohne aktive Zeile die neueste inaktive zeigt. Die UI übernimmt trotzdem die zurückgegebene ID und lädt neu.
- Lesen: `getProcessListById` liefert je Patient und Vorlage eine Zeile (aktive bevorzugt, sonst die neueste inaktive) mit `active`. Der Wunsch „aktive und inaktive in der Liste“ ist damit nur erfüllt, wenn zu einer Vorlage nicht beides vorkommt. Ob es je Vorlage mehrere Prozesse gibt (die UI gruppiert nach Vorlage), ist live zu prüfen.
- Die Aktionsleiste `EntryActionsBar` gehört zu Unterformular-Einträgen (Kopieren) im Formular-Kopf und passt nicht zu einer Aktion für einen ganzen Prozess; deshalb das Symbol an der Karte. Die Karte ist ein `<button>` und muss umgebaut werden.

### Decided

- Aktive wie bisher, inaktive ausgegraut; Symbol je Karte (Inaktivieren/Wiederherstellen); Ein-/Ausblende-Schalter neben dem Sortieren (Owner).
- Inaktive Prozesse sind abrufbar und nur lesbar: Felder deaktiviert über eine neue Eigenschaft der Feldkomponenten, kein Speichern-Knopf (Owner).
- Keine Rechteprüfung; Inaktivieren genügt (Owner).

### Open

- Mehrere Prozesse je Vorlage und Patient: Liefert das Backend sie, oder nur einen? Falls nur einen, ist eine Backend-Änderung (EPIC-005) nötig, damit inaktive neben einem aktiven erscheinen.
- Der geöffnete Prozess wird inaktiviert: bleibt er geöffnet (nur lesbar) oder schließt er?
- Ungespeicherte Eingaben beim Inaktivieren: nachfragen oder verwerfen?
- Sicherheitsabfrage vor dem Inaktivieren: ja oder nein? (Wiederherstellen ist jederzeit möglich.)
- Voreinstellung des Schalters: inaktive anzeigen oder ausblenden? Vorschlag: anzeigen.
- Nur-Lesen: Entfallen „neuer Eintrag“ und „Kopieren“? Vorschlag: ja.

## 2026-12-04 — Antworten auf die sechs offenen Fragen

### Discussed

- Mehrere Prozesse je Vorlage: Laut Owner liefert das Backend jeden Prozess genau einmal (den aktiven, sonst den neuesten inaktiven). Das deckt sich mit `list_patient_processes.sql` (eine Zeile je Patient und Vorlage). Folge: Wird zu einer Vorlage ein neuer Prozess angelegt, während der alte inaktiv ist, steht in der Liste nur der neue; der inaktive erscheint wieder, wenn der neue inaktiviert wird.
- Nur-Lesen-Technik (Vorstellung des Owners): Beim Rendern der Formulare (früher flexibleFieldTypes) gibt es einen Zusatzparameter; ist er gesetzt, sind die Felder deaktiviert, und das Formular zeigt keine Speichern-Knöpfe mehr. Zum Namen: `isActive` mit „true = deaktiviert“ wäre verwirrend, der Zustand „Prozess aktiv“ und „Felder aktiv“ sind zwei Dinge. Vorschlag `readOnly` (true = nur lesen), abgeleitet aus `active === false` des Prozesses.
- Weg oder inaktiv: Felder bleiben sichtbar und deaktiviert, damit man die Werte lesen kann. Knöpfe, die nichts mehr bewirken können (Speichern, Verwerfen, neuer Eintrag, Kopieren), sind besser ganz weg: ein deaktivierter Knopf lädt zur Frage „warum geht das nicht?“ ein und braucht einen Erklärtext an jeder Stelle. Statt „Gespeichert“ steht ein Hinweis, dass der Prozess inaktiv und nur lesbar ist.

### Decided

- Offene Prozess-Seite bleibt beim Inaktivieren offen und wird nur lesbar (Owner).
- Ungespeicherte Eingaben: vor dem Inaktivieren nachfragen (Owner).
- Keine Sicherheitsabfrage vor dem Inaktivieren (Owner).
- Schalter für Inaktive: standardmäßig an (Owner).
- Im Nur-Lesen-Zustand ist alles weg oder inaktiv, was Daten ändern oder speichern könnte (Owner).

### Open

- Name der Eigenschaft: `readOnly` (Vorschlag) oder `isActive`.
- Für Knöpfe: „weg“ (Vorschlag) oder „inaktiv“; Felder bleiben in jedem Fall sichtbar und deaktiviert.

Open from 2026-12-04 (Anforderung und Backend-Endpunkt) resolved: Mehrere Prozesse je Vorlage (kein Backend-Umbau nötig), geöffneter Prozess, ungespeicherte Eingaben, Sicherheitsabfrage, Voreinstellung des Schalters; „Nur-Lesen: welche Aktionen entfallen“ ist beantwortet, offen ist nur noch weg oder inaktiv.

## 2026-12-04 — Korrektur zur Prozessliste, Name der Eigenschaft, Knöpfe

### Discussed

- Der Owner widerspricht der Folgerung aus dem vorigen Eintrag („zu einer Vorlage steht nur der neue Prozess in der Liste“): Die `process_value_id` ist je Prozess einzeln, die `process_id` (Vorlage) ist bei mehreren Prozessen gleich. Die UI gibt die `process_value_id` mit und bekommt sie vom Backend.
- Nachgeprüft im Backend (`Development`): `persist_process_form.sql` legt für einen neuen Prozess eine neue Zeile in `process_values` mit der vom Client gelieferten ID an, ohne zu prüfen, ob es zur Vorlage schon eine aktive gibt. Mehrere Prozesse derselben Vorlage je Patient sind also möglich, jeder mit eigener `process_value_id`. Das stützt die Sicht des Owners.
- Dagegen steht `list_patient_processes.sql` (und ein Test im Backend, der es festschreibt): `PARTITION BY pv.patient_id, pv.process_id` mit `selection_rank = 1`. Das liefert je Patient und Vorlage **eine** Zeile, nicht je `process_value_id`. Bei zwei aktiven Prozessen derselben Vorlage käme nur der neueste. Entweder liefert das laufende Backend etwas anderes als dieser Stand, oder die Liste zeigt heute schon nicht alle Prozesse. Ohne Zugriff auf das laufende Backend nicht entscheidbar; ein Aufruf am Swagger klärt es.
- Falls die Liste je Vorlage nur eine Zeile liefert, ist für den Wunsch („jeder Prozess steht in der Liste, aktiv oder inaktiv“) eine Backend-Änderung nötig: die Rangfolge müsste je `process_value_id` statt je Vorlage gelten.

### Decided

- Name der Eigenschaft: `readOnly` (Owner).
- Knöpfe, die Daten ändern oder speichern, sind im Nur-Lesen-Zustand ganz weg, Felder bleiben deaktiviert sichtbar (Owner).
- Jeder Prozess ist durch seine `process_value_id` einzeln (Owner).

### Open

- Wie viele Zeilen liefert `getProcessListById` (template=false) für einen Patienten mit zwei Prozessen derselben Vorlage?

Open from 2026-12-04 (Antworten auf die sechs offenen Fragen) resolved: Name der Eigenschaft und „weg statt inaktiv“. Die Aussage „Jeder Prozess steht genau einmal in der Liste, kein Backend-Umbau nötig“ aus diesem Eintrag ist zurückgenommen und wieder offen (siehe oben).

## 2026-12-04 — Annahme zur Prozessliste

### Discussed

- Der Backend-Stand (`list_patient_processes.sql`) liefert je Patient und Vorlage eine Zeile; der Owner erwartet je `process_value_id` genau einen Eintrag (den aktiven, sonst den letzten inaktiven). Das Backend wird außerhalb dieses Backlogs angepasst; die UI baut auf die erwartete Antwort.

### Decided

- Die UI geht davon aus, dass jede `process_value_id` genau einmal in der Liste steht. Kein Backlog-Eintrag für die Backend-Änderung (Owner).

Open from 2026-12-04 (Korrektur zur Prozessliste) resolved: Die Frage nach der Zeilenzahl von `getProcessListById` entfällt; es gilt die Annahme oben.


## 2026-12-04 — Umsetzung abgeschlossen

### Discussed

- Plan §1–§8 umgesetzt, Commits auf `development` (zuletzt Prozessliste mit Knopf, Schalter, Ausgrauen). Tests: 223 Dateien, 2682 grün; `tsc -b` und `eslint` ohne Meldung. Techdocs und `pages.md`/`form-engine.md` aktualisiert.
- Kriterium 6 (gegen das echte Backend geprüft) ist aus der Cloud-Sitzung nicht möglich; deshalb bleibt der Status „In progress“. Bekannt: Die Liste im Backend liefert noch nicht je `process_value_id` einen Eintrag (wird außerhalb behoben).

## 2026-12-07 — Story wieder geöffnet für die Prozessübersicht

### Discussed

- Die Prozessübersicht (STORY-015) zeigt bisher keine Behandlung inaktiver Prozesse, obwohl sie in der UI ankommen. Gewünscht: Filter, vorgegeben ausgeblendet; eingeblendet erscheinen sie ausgegraut. Der Zustand des Schalters ist lokaler State der Ansicht (anders als in der Prozessliste, dort liegt `showInactive` im Slice des Plugins, vorgegeben „an“).
- Passende Eltern waren alle abgeschlossen: STORY-032 (Umgang mit inaktiven Prozessen), STORY-015 (Prozessübersicht), oder eine neue Story unter EPIC-002.

### Decided

- 2026-12-07: STORY-032 wird wieder geöffnet, der neue Task liegt darunter (Owner). Ziel und Abschlusskriterien dieser Story bleiben vorerst unverändert.

### Open

- Soll der Story-Text (Ziel, Kriterien) um die Prozessübersicht ergänzt werden? Das ändert den Sinn von Ziel und Kriterien und braucht die Freigabe des Owners.
