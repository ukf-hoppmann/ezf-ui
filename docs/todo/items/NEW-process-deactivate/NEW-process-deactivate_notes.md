# NEW-process-deactivate — Prozesse inaktivieren und wiederherstellen, inaktive Prozesse nur lesen

## State

- Goal/Status: 2026-12-04 Anforderung vom Owner erfasst, Backend-Endpunkt gelesen, Spec angelegt; noch offene Fragen.
- Next step: 2026-12-04 Offene Fragen klären, dann Umsetzungsplan vorlegen.
- Open:
  - Liefert die Prozessliste mehrere Prozesse je Vorlage und Patient? Laut SQL nur eine Zeile (2026-12-04)
  - Verhalten, wenn der geöffnete Prozess inaktiviert wird (2026-12-04)
  - Ungespeicherte Eingaben beim Inaktivieren (2026-12-04)
  - Sicherheitsabfrage vor dem Inaktivieren (2026-12-04)
  - Voreinstellung des Ein-/Ausblende-Schalters (2026-12-04)
  - Welche Aktionen im Nur-Lesen-Prozess entfallen (neuer Eintrag, Kopieren) (2026-12-04)
- Decided:
  - Aktive Prozesse wie bisher, inaktive ausgegraut (2026-12-04)
  - Symbol je Karte zum Inaktivieren/Wiederherstellen (2026-12-04)
  - Schalter zum Ein-/Ausblenden der Inaktiven neben dem Sortieren (2026-12-04)
  - Inaktive Prozesse sind abrufbar, aber nur lesbar: Felder deaktiviert über eine neue Eigenschaft der Feldkomponenten, kein Speichern-Knopf (2026-12-04)
  - Keine eigene Rechteprüfung; Inaktivieren genügt (2026-12-04)
- References: Spec NEW-process-deactivate_spec.md; Backend ukf-hoppmann/EZF-Backend, Branch Development, Plugins/ProcessTracker (sql/set_process_value_active_state.sql, sql/list_patient_processes.sql); EPIC-002, EPIC-005

State confirmed after entry 2026-12-04 — Anforderung und Backend-Endpunkt (60a716d765d4)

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
