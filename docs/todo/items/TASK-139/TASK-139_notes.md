# TASK-139 — Layouts füllen das Fenster, Inhalte übernehmen die Größe des Elternbereichs

## State

- Goal/Status: Abgeschlossen: vom Owner bestätigt, Architekturregel 8 freigegeben, als Patch veröffentlicht (2026-12-08)
- Next step: keiner (2026-12-08)
- Open:
  - Gespeicherter Prozess in `ProcessView` und dunkles Farbschema nicht im echten Backend geprüft (2026-12-08)
- Decided:
  - Größe wird von den Layouts vorgegeben, Inhalte folgen dem Elternbereich statt selbst zu messen (2026-12-08)
  - Umsetzung über Flex-Kette in `RootLayout` und `SubLayout`, nicht über Hooks in jedem Element (2026-12-08)
  - Ein Task unter `EPIC-001`, keine Story: ein Vertrag, eine Session (2026-12-08)
  - Bei kleinem Fenster scrollt der Inhaltsbereich; Tabelle hat 240 px, Builder-Editor 780 px Mindesthöhe (2026-12-08)
  - Layout-Vertrag als Regel 8 im Scope `core` verankert; Zeile „Höhe eines Panels“ im Scope `shared` entfällt; vom Owner freigegeben (2026-12-08)
  - Task bestätigt, Veröffentlichung als Patch (2026-12-08)
- References: Spec TASK-139_spec.md; TASK-016, TASK-017, TASK-044, TASK-048, TASK-099

State confirmed after entry 2026-12-08 — Bestätigung und Release (bf70d10dce55)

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

## 2026-12-08 — Umsetzung und Prüfung

### Discussed

- Plan mit sechs Abschnitten vom Owner freigegeben: Layout-Vertrag im Core, Tabelle füllt, Prozessansicht, Builder-Editor, Aufräumen und Doku, Integration.
- Die Regel „Höhe eines Panels bis zum Fensterrand“ stand im Scope `shared` als Zuständigkeit von `useViewportMaxHeight`. Sie widersprach dem neuen Vertrag und wurde ersetzt (Regel 8 im Scope `core`, Zuständigkeit `RootLayout`/`SubLayout`); der Owner hatte die Doku-Änderungen im Plan freigegeben.
- Browser-Prüfung mit einem Mock-Backend (Chromium, Fenster 1400×800, 1400×450, 700×800): Das Fenster scrollt nirgends. Patiententabelle und Prozessübersicht enden am unteren Rand des Inhaltsbereichs, die Seitenleiste der Tabelle steht unten. Neben dem Patientenformular teilen sich Tabelle und Formular die Höhe. In der Prozessansicht scrollt das Formular im Paper, der Fuß „Speichern“ bleibt stehen. Der Builder-Editor füllt den Bereich; unter 780 px scrollt der Inhaltsbereich.

### Decided

- `useViewportMaxHeight` und `useFillViewportHeight` samt Test entfernt; die Seiten messen nichts mehr.
- Nicht geändert: `FilterPage`, Beispiel- und Layout-Plugins, Login (fließen im scrollenden Inhaltsbereich).

### Open

- Nicht im echten Backend geprüft: gespeicherter Prozess in `ProcessView` (nur neuer Prozess aus Vorlage mit Mock) und dunkles Farbschema.

## 2026-12-08 — Bestätigung und Release

### Decided

- Der Owner hat die Architekturänderung (Regel 8 im Scope `core`, Wegfall der Zuständigkeit im Scope `shared`) freigegeben, den Task bestätigt und die Veröffentlichung als Patch gewählt.
- Die Mindesthöhen (240 px Tabelle, 780 px Builder) wurden nicht gesondert beantwortet; mit der Bestätigung des Tasks gelten sie.
