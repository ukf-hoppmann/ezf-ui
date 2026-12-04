# NEW-process-deactivate — Prozesse inaktivieren und wiederherstellen, inaktive Prozesse nur lesen

## State

- Goal/Status: 2026-12-04 Anforderung, Backend-Verhalten und fast alle Fragen geklärt; Spec ist aktuell.
- Next step: 2026-12-04 Owner bestätigt Namen der Eigenschaft und „Aktionen weg statt inaktiv“, danach Umsetzungsplan vorlegen.
- Open:
  - Name der neuen Eigenschaft: Vorschlag `readOnly` statt `isActive` (2026-12-04)
  - Bei inaktiven Prozessen Aktionen weg statt inaktiv: Vorschlag weg (2026-12-04)
- Decided:
  - Aktive Prozesse wie bisher, inaktive ausgegraut; Symbol je Karte zum Inaktivieren/Wiederherstellen; Schalter zum Ein-/Ausblenden neben dem Sortieren, standardmäßig an (2026-12-04)
  - Jeder Prozess steht genau einmal in der Liste: der aktive, sonst der neueste inaktive; kein Backend-Umbau nötig (2026-12-04)
  - Inaktive Prozesse sind abrufbar, aber nur lesbar: Felder deaktiviert über eine neue Eigenschaft der Feldkomponenten, Formular ohne Speichern-Knopf (2026-12-04)
  - Der geöffnete Prozess bleibt beim Inaktivieren offen und wird nur lesbar (2026-12-04)
  - Ungespeicherte Eingaben: vor dem Inaktivieren nachfragen (2026-12-04)
  - Keine Sicherheitsabfrage vor dem Inaktivieren (2026-12-04)
  - Alles, was Daten ändern oder speichern könnte, ist im Nur-Lesen-Zustand weg oder inaktiv (2026-12-04)
  - Keine eigene Rechteprüfung (2026-12-04)
- References: Spec NEW-process-deactivate_spec.md; Backend ukf-hoppmann/EZF-Backend, Branch Development, Plugins/ProcessTracker (sql/set_process_value_active_state.sql, sql/list_patient_processes.sql); EPIC-002

State confirmed after entry 2026-12-04 — Antworten auf die sechs offenen Fragen (dd4225f49a2a)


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
