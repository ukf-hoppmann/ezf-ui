# NEW-builder-json-view — Builder: Knopf und JSON-Ansicht der Vorlage

## State

- Goal/Status: 2026-12-09 Spezifiziert, nicht begonnen; wartet auf NEW-core-modal-actions.
- Next step: 2026-12-09 Nach dem Core-Task Umsetzung nach Plan, der beim Start zur Freigabe vorgelegt wird.
- Open:
  - Keine (2026-12-09)
- Decided:
  - Angezeigt wird das Speicherformat (`templateToRequest`), also genau das, was ans Backend und in die DB geht, mit dem aktuellen, auch ungespeicherten Stand (2026-12-09)
  - Der Knopf ist immer sichtbar; die Ansicht zeigt nur an, sie bearbeitet und speichert nicht (2026-12-09)
  - Das JSON lässt sich kopieren (2026-12-09)
  - Der Dialog ist das Core-Modal mit eigenen Knöpfen und voller Höhe (NEW-core-modal-actions) (2026-12-09)
  - Darstellung: Kombination – Karten mit Details und Rohdaten je Bereich als Grundansicht, Umschalter auf Baum und gesamtes JSON nebeneinander mit gekoppeltem Scrollen (2026-12-09)
  - Nur UI im Plugin `process-builder`: eigene Komponente, Knopf in `EditorFooter`, Aufruf in der Bearbeitungsseite; die Speicherlogik wird nur gelesen (2026-12-09)
- References: Spec NEW-builder-json-view_spec.md; Notizen von STORY-034 (Mockup und Abwägungen); `src/plugins/process-builder/model/wire.ts`

State confirmed after entry 2026-12-09 — Übernahme aus STORY-034 (2d5741029343)

## 2026-12-09 — Übernahme aus STORY-034

### Discussed

- Format: interne Bearbeitungsform oder Speicherformat; der Owner will das Speicherformat, weil es um das geht, was in die DB geht.
- Darstellung: reines JSON, Baum neben JSON (Variante A) oder Karten mit Details (Variante B); ein Mockup zeigte A und B. Der Owner wählte die Kombination.
- Umfang: Der Owner fragte, ob nur UI betroffen ist; im Builder ja, die einzige Änderung außerhalb ist die Erweiterung des Core-Dialogs (eigener Task).

### Decided

- Entscheidungen wie im Head (Owner).
