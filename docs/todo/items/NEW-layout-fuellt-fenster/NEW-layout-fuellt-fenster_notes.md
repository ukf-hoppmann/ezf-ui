# NEW-layout-fuellt-fenster — Layouts füllen das Fenster

## State

- Goal/Status: Idee und Prüfung der Layouts abgeschlossen, Spec geschrieben; noch nicht umgesetzt (2026-12-08)
- Next step: Plan vorlegen und vom Owner freigeben lassen (2026-12-08)
- Open:
  - Verhalten bei sehr kleinem Fenster: Inhaltsbereich scrollt, Tabelle behält Mindesthöhe (Vorschlag, 2026-12-08)
- Decided:
  - Größe wird von den Layouts vorgegeben, Inhalte folgen dem Elternbereich statt selbst zu messen (2026-12-08)
  - Umsetzung über Flex-Kette in `RootLayout` und `SubLayout`, nicht über Hooks in jedem Element (2026-12-08)
  - Ein Task unter `EPIC-001`, keine Story: ein Vertrag, eine Session (2026-12-08)
- References: Spec NEW-layout-fuellt-fenster_spec.md; TASK-016, TASK-017, TASK-044, TASK-048, TASK-099

State confirmed after entry 2026-12-08 — Anlass und Ansatz (0a3b4f1001e8)

## 2026-12-08 — Anlass und Ansatz

### Discussed

- Anlass: Die Patiententabelle nimmt nicht die ganze Höhe ein; unten bleibt Platz, die Seite scrollt trotzdem. Ursache: `Table` hat fest `80vh`.
- Frage des Owners: Kann man statt der Einzelrechnung die Layouts (Root und Sub-Layout mit Header und Sidebar) so bauen, dass sie das Fenster füllen, und alles darunter übernimmt die Größe des Elternbereichs?
- Variante A (Flex-Kette in den Layouts): Root hat Fensterhöhe, Sub-Layout teilt auf Header und Zeile auf, der Inhaltsbereich ist die Fläche für die Seiten. Vorteil: eine Stelle definiert die Größe, Banner und Header ändern sie automatisch, keine Messung mit `getBoundingClientRect` und `ResizeObserver`. Nachteil: Die Kette darf nicht unterbrochen werden; Seiten-Wrapper müssen mitmachen, und das Scrollen verlagert sich vom Fenster in den Inhaltsbereich.
- Variante B (nur `useViewportMaxHeight` als Standard in der Tabelle): klein, ändert aber nichts am Prinzip und lässt drei Mechanismen nebeneinander (Tabelle, Sidebar und Prozessansicht, Builder).
- Prüfung aller Layouts und Seiten: siehe Spec, Abschnitt „Betroffene Stellen“.

### Decided

- Variante A. Begründung des Owners: Größendefinition gehört in die Eltern; Kinder übernehmen sie und können sie mit `maxHeight` begrenzen, müssen ihr aber nicht folgen.
- Als Task unter `EPIC-001` angelegt (Auftrag des Owners).

### Open

- Mindestgröße kleiner Fenster: Vorschlag, dass der Inhaltsbereich scrollt und die Tabelle eine Mindesthöhe von 240 px behält (heutiger Wert in `useViewportMaxHeight`).
