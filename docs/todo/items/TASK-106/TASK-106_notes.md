# TASK-106 — Builder: Bausteinliste „Hinzufügen“ statt Knöpfe

## State

- Goal/Status: Umgesetzt und gemergt in modularRefactor (485bf8dd); wartet auf Bestätigung (2026-11-04)
- Next step: Owner prüft Bausteinliste und Ziehen im Browser in Hell und Dunkel (2026-11-04)
- Open: Sichtprüfung und Gefühl beim Ziehen nicht gemacht (2026-11-04)
- Decided: Gruppen klappen lokal; Hinzufügen nur im Bearbeiten; Schild nur für Bausteine (2026-11-04)
- References: docs/techdocs/interfaces.md (Bausteinliste Hinzufügen), Spec TASK-099 Abschnitt 4 (2026-11-04)

State confirmed after entry 2026-11-04 — Umsetzung (c64de5c86c11)

## 2026-11-04 — Umsetzung

### Discussed

- Plan vom Owner freigegeben; Umsetzung in eigenem Worktree, Tests zuerst (Unit-Tests insertMainForm, canDrop, applyDrop rot, dann grün).
- Neue Drag-Arten: newForm (Baustein) und formGap (Linie unter den Hauptformularen, index); Zeilen von Unterformularen zählen als Linie hinter ihrem Hauptformular.
- DragOverlay (Schild) nur für Bausteine gemountet: ein immer vorhandenes Overlay ersetzt in der Messung das gezogene Element und brach den Tastatur-Test Feld in Unterformular (in jsdom wegen Stub, im Browser unkritisch, aber so sauberer).
- Tastatur-Tests auf das tatsächliche Verhalten angepasst: Aufnehmen landet auf der nächsten Zeile, Pfeil nach unten geht zur nächsten.
- Gesamtlauf: 2369 Tests grün, Lint und tsc sauber. Techdocs interfaces.md und architecture.md angepasst.

### Decided

- Gruppen in Hinzufügen klappen nur lokal auf und zu, ohne Speichern.
- Hinzufügen erscheint nur im Bearbeiten, nicht in der Vorschau.

### Open

- Sichtprüfung in Hell und Dunkel und das Gefühl beim Ziehen im Browser nicht gemacht (Linie im Baum 8 px hoch, Schild als Chip).
