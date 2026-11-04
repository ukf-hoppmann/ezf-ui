# TASK-098 — Builder: Palette und Verschieben über den Baum

## State

- Goal/Status: Umgesetzt und geprüft (Unit- und Integrationstests, `tsc`, `eslint`, Doku); wartet auf die Bestätigung des Owners (2026-11-04).
- Next step: Bestätigung durch den Owner; danach Abnahme von `STORY-018` (Spec Abschnitt 5) durchgehen.
- Open:
  - Optik und Gefühl des Ziehens (Palette, Hervorheben, Strich vor der Zeile) in einem echten Browser nicht geprüft; alle Tests laufen in jsdom mit gestubbten Maßen (2026-11-04)
  - Verzögerung „je ziehbarem Element“ (Spec Abschnitt 2) weiter nur als Distanzschwelle; die Palette brauchte nichts anderes (2026-11-04)
- Decided:
  - Palette: ein Chip je Feldtyp unter „+ Feld“, ganzer Chip ist der Griff; „+ Feld“ bleibt (2026-11-04)
  - Ablage aus der Palette: auf eine Zeile vor diese Zeile, auf die Fläche am Listenende ans Ende, auf ein Formular im Baum ans Ende; das neue Feld wird gewählt, wenn es im gezeigten Formular landet (2026-11-04)
  - Kein `DragOverlay`: der Chip bewegt sich selbst; einfacher und für die Tastatur robuster (Abweichung vom Plan) (2026-11-04)
  - Verschieben: Feld oder Unterformular-Knoten auf die Zeile eines aktiven Formulars im Baum; ein Unterformular-Knoten verschiebt sein Subformular-Feld; nicht in sich selbst oder darunter (kein Ziel); gleiches Formular ohne Wirkung (2026-11-04)
  - Hervorheben: `data-drop-target="over"` beim Darüberziehen, `dropped` etwa 1,5 s nach dem Ablegen; kein Banner (Regel 10) (2026-11-04)
  - Ziele nach `canDrop`, für die Maus unter dem Zeiger (daneben kein Ziel, Ablegen bricht ab), für die Tastatur das nächste erlaubte (2026-11-04)
  - Zeile als Ziel getrennt vom sortierbaren Hauptformular-Knoten (`formTarget` auf der Zeile statt auf dem Zweig), damit der Zeiger über einem Unterformular nicht das Elternformular trifft (2026-11-04)
- References: Spec STORY-018 (Abschnitt 4); `src/plugins/process-builder/dnd/` (`dragData.ts`, `applyDrop.ts`, `BuilderDnd.tsx`, `DragItem.tsx`, `SortableItem.tsx`, `dropMark.ts`, `dropEvents.ts`), `FieldPalette.tsx`, `FieldList.tsx`, `FieldsEditor.tsx`, `FormTree.tsx`; Tests `tests/implementation/unit/plugins/process-builder/dnd/applyDrop.test.ts`, `tests/implementation/integration/app/plugins/processBuilderMove.test.tsx`, `processBuilderPalette.test.tsx`, Helfer `tests/helpers/dndLayout.ts`, `dndActions.ts`

State confirmed after entry 2026-11-04 — Umsetzung und Funde (45e14254a98d)

## 2026-11-04 — Umsetzung und Funde

### Discussed

- Wie ein Feld im Baum gezielt wird: Der Hauptformular-Knoten ist schon sortierbar. Als Ablageziel misst er aber den ganzen Zweig; mit dem Zeiger über einem Unterformular träfe man das Elternformular. Gewählt: ein eigenes Droppable `formTarget` nur auf der Zeile, der sortierbare Knoten bleibt für das Sortieren.
- Was beim Ablegen ohne gültiges Ziel passiert: nichts (Abbruch), statt am nächsten Ziel abzulegen. Nur die Tastatur nimmt das nächste erlaubte Ziel.
- Wie das neue Feld nach dem Ablegen gewählt wird: ein kleiner Beobachter (`useDropListener`), den `FieldsEditor` abonniert, statt den Zustand der Auswahl hochzuheben.

### Decided

- Siehe Kopf.
- Fund 1: `sortableKeyboardCoordinates` braucht zum gezogenen Element einen Droppable mit derselben ID. Ein Unterformular-Knoten ist nur ziehbar, nicht sortierbar; die Tastatur bewegte sich dort gar nicht. Behoben mit einem leeren Platzhalter im Koordinatengeber.
- Fund 2: Enter am Griff lief nach oben zum Baumeintrag und wählte ihn aus (die Auswahl sprang auf das Unterformular). Die Tasten des Griffs werden jetzt am Griff gestoppt.
- Fund 3: dnd-kit springt beim ersten Pfeil auf das zweitnächste Ziel, weil das nächste schon „darüber“ ist; die Tastaturtests benutzen deshalb Links und Hoch.
- Fund 4: Der Layout-Stub für jsdom muss Baum, Liste und Palette in eigene Spalten legen und verschachtelte Baumzeilen untereinander; sonst liegen die Ziele übereinander.
- Tests: `canDrop` und `applyDrop` zuerst (rot, dann grün); danach Integrationstests: Feld per Maus auf ein Hauptformular, per Tastatur in ein Unterformular, Hervorheben und Blinken, nicht in sich selbst, Ablegen daneben, Unterformular-Knoten mit Unterformular verschieben, gleiches Label verhindert das Speichern; Palette auf eine Zeile, ans Ende, in ein leeres Formular, auf ein Baumformular, per Tastatur, Speichern mit fortlaufenden Nummern.

### Open

- Siehe Kopf.
