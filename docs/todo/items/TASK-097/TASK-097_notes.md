# TASK-097 — Builder: Umsortieren per Ziehen und Tastatur

## State

- Goal/Status: Umgesetzt und geprüft (Unit- und Integrationstests, `tsc`, `eslint`, Doku); wartet auf die Bestätigung des Owners (2026-11-04).
- Next step: Bestätigung durch den Owner; danach `TASK-098` (Palette und Verschieben über den Baum) auf demselben Drag-&-Drop-System.
- Open:
  - Optik und Gefühl des Ziehens in einem echten Browser nicht geprüft; alle Tests laufen in jsdom mit gestubbten Maßen (2026-11-04)
  - Verzögerung „je ziehbarem Element“ (Spec Abschnitt 2): hier nur eine Distanzschwelle am Griff; je Element erst mit der Palette in `TASK-098` (2026-11-04)
- Decided:
  - Ein `DndContext` (`BuilderDnd`) um Baum und Editor; das Ablegen ruft `applyDrop` auf, das nur `reorderField`, `reorderForm` oder `reorderEnumOption` wählt (2026-11-04)
  - Gezogen wird nur am Griff (kein Konflikt mit Klick, Auswahl, Texteingabe); Maus nach 5 px, Tastatur mit Enter, Pfeiltasten, Enter, Escape (2026-11-04)
  - Typisierte Drag-Daten (`DragData`), echte IDs ohne Präfix (2026-11-04)
  - Ziel ist nur ein Element derselben Liste (`sameList`), für Kollision und Tastatur; sonst springt ein Feld beim Hochziehen zu einem Formular im Baum (2026-11-04)
  - Inaktive Möglichkeiten: kein Griff, kein Ziel, bleiben an ihrem Platz; der Zielindex zählt unter den aktiven (2026-11-04)
  - Unterformulare im Baum ohne Griff; die Zeile eines Hauptformulars wandert samt Unterformularen (2026-11-04)
  - Texte (Griff, Anleitung, Ansagen für Screenreader) in de, en, fr (2026-11-04)
- References: Spec STORY-018 (Abschnitte 2, 3); `src/plugins/process-builder/dnd/` (`BuilderDnd.tsx`, `SortableItem.tsx`, `applyDrop.ts`, `dragData.ts`), `FieldList.tsx`, `FormTree.tsx`, `EnumOptionsSetting.tsx`; Tests `tests/implementation/unit/plugins/process-builder/dnd/applyDrop.test.ts`, `tests/implementation/integration/app/plugins/processBuilderSort.test.tsx`

State confirmed after entry 2026-11-04 — Umsetzung und Funde (b3703bf2f4bf)

## 2026-11-04 — Umsetzung und Funde

### Discussed

- Verzögerung je Element: In `@dnd-kit` gilt sie je Sensor, nicht je Element. Mit dem Griff genügt eine Distanzschwelle; je Element wird sie erst gebraucht, wenn die Palette (`TASK-098`) anderes Verhalten verlangt. Vom Owner mit dem Plan angenommen.
- Der Baum: Die Zeile eines Hauptformulars bekommt über `slotProps.root` ref und Stil von `useSortable`, damit sie samt Kindern wandert. Das funktioniert mit `SimpleTreeView` (kein Ausweichen nötig).

### Decided

- Siehe Kopf.
- Fund 1: Ohne Einschränkung auf die eigene Liste wählte die Kollision beim Hochziehen eines Felds das Hauptformular im Baum als Ziel, mit der Maus wie mit der Tastatur. Behoben mit `sameList`; durch den Integrationstest „Feld hochziehen“ gesichert.
- Fund 2: `disabled: true` bei `useSortable` sperrt nur das Ziehen; das Element bleibt Ablageziel. Für inaktive Möglichkeiten daher `{ draggable: true, droppable: true }`; gesichert durch den Test mit der inaktiven Möglichkeit.
- Tests: `applyDrop` und `sameList` zuerst (rot, dann grün); die Integrationstests der Oberfläche danach, mit gestubbten `getBoundingClientRect` und einem `PointerEvent`-Ersatz, weil jsdom beides nicht liefert. Geprüft: Feld mit Tastatur und Maus, Abbruch mit Escape, bloßes Drücken ohne Ziehen, Reihenfolge nach dem Speichern, Möglichkeiten mit inaktiver, Hauptformulare im Baum, kein Griff am Unterformular.

### Open

- Siehe Kopf.
