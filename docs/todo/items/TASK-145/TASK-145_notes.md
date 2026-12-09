# TASK-145 — Builder: JSON-Ansicht nachbessern (Reiter JSON, Einklappen, Suche)

## State

- Goal/Status: 2026-12-09 Plan freigegeben, in Umsetzung (§1–§6).
- Next step: 2026-12-09 §1 bis §5 umsetzen (Test zuerst), dann Release 2.1.0.
- Open:
  - Keine (2026-12-09)
- Decided:
  - Details bleiben wie sie sind: leere Werte ausgelassen, vollständig stehen sie in den Rohdaten (Owner) (2026-12-09)
  - Umfang: Reiter „JSON“, „Im JSON zeigen“, Einklappen, zwei Umschalter, Einrückung der Felder und abgesetzte Hauptformulare, Suche, Kennzeichen, stehenbleibender Formularkopf, Kopieren im Kartenkopf (Owner) (2026-12-09)
  - Release 2.1.0 (minor) nach diesem Task (Owner) (2026-12-09)
  - Umsetzungsplan §1–§6 vom Owner freigegeben (2026-12-09)
- References: Spec TASK-145_spec.md; Notizen von STORY-034 (Besprechung); Spec von TASK-144 (archiviert)

State confirmed after entry 2026-12-09 — Plan freigegeben, Umsetzungsbeginn (3cb90872ffdb)

## 2026-12-09 — Übernahme aus der Besprechung

### Discussed

- Der Owner sah die Ansicht im echten Builder (Formulare „Freeze Organoids“, „Modellvorhaben“) und wünschte die Nachbesserungen; die Besprechung steht in den Notizen von STORY-034.
- Details: Die Auslassung leerer Werte passt, weil die Rohdaten alles zeigen; meine Rückfrage zu `form_fields`/`child_forms` in den Details entfällt.
- „Baum“ meint die Karten: Felder sollen eingerückt unter dem Formular stehen, Hauptformulare sich von Unterformularen abheben (Unterformulare sehen schon gut aus).
- Beide Umschalter ja; Reiter „JSON“ ja; neu vom Owner: ein „Springen zu“ neben „Rohdaten“, das im Reiter „JSON“ zur Stelle springt und sie hervorhebt.
- Vorschläge 1–4 (Suche, Kennzeichen, stehenbleibender Formularkopf, Kopieren im Kartenkopf) aufgenommen; Vorschlag 5 (Änderungen gegenüber dem gespeicherten Stand) nicht.

### Decided

- Entscheidungen wie im Head (Owner). Task unter STORY-034 angelegt; die Story steht dafür wieder auf `In progress`.

### Open

- Freigabe des Umsetzungsplans.

## 2026-12-09 — Plan freigegeben, Umsetzungsbeginn

### Discussed

- Plan mit sechs Abschnitten vorgelegt (§1 reine Funktionen, §2 Reiter „JSON“ und „Im JSON zeigen“, §3 Karten, §4 Suche und Navigationsbaum, §5 Doku und Messung, §6 Release 2.1.0), Stopp-Punkte: spürbar schlechte Leistung bei 300 Feldern, nötige Änderung bestehender Tests, nicht sauber stapelnde Köpfe (dann nur Hauptformulare sticky).

### Decided

- Der Owner gab den Plan frei („setze es so um“); Status `In progress`.
