# NEW-json-view-refinement — Builder: JSON-Ansicht nachbessern (Reiter JSON, Einklappen, Suche)

## State

- Goal/Status: 2026-12-09 Angelegt und spezifiziert; Umsetzungsplan noch nicht freigegeben.
- Next step: 2026-12-09 Plan vorlegen und vom Owner freigeben lassen, dann umsetzen; danach Release 2.1.0.
- Open:
  - Freigabe des Umsetzungsplans (2026-12-09)
- Decided:
  - Details bleiben wie sie sind: leere Werte ausgelassen, vollständig stehen sie in den Rohdaten (Owner) (2026-12-09)
  - Umfang: Reiter „JSON“, „Im JSON zeigen“, Einklappen, zwei Umschalter, Einrückung der Felder und abgesetzte Hauptformulare, Suche, Kennzeichen, stehenbleibender Formularkopf, Kopieren im Kartenkopf (Owner) (2026-12-09)
  - Release 2.1.0 (minor) nach diesem Task (Owner) (2026-12-09)
- References: Spec NEW-json-view-refinement_spec.md; Notizen von STORY-034 (Besprechung); Spec von TASK-144 (archiviert)

State confirmed after entry 2026-12-09 — Übernahme aus der Besprechung (ec1efdbd6e6d)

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
