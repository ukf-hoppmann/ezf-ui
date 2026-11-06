# TASK-083 — Detailansicht: Baum passt seine Breite dem Inhalt an, höchstens die Hälfte der Seite

## State

- Goal/Status: Baum soll sich automatisch dem Inhalt anpassen, höchstens 50 % der Seite; Task auf In progress, Plan wartet auf Freigabe (2026-11-06)
- Next step: Implementierungsplan vorlegen und freigeben lassen (2026-11-06)
- Open: Tooltip für am Limit abgeschnittene Zeilen, ggf. eigene Task (2026-11-06)
- Decided: Auto-Breite per CSS, Griff bleibt mit Doppelklick-Reset, Umschalter nicht Teil der Task (2026-11-06)
- References: src/plugins/process-manager/ProcessView.tsx, TreeResizeHandle.tsx, ProcessTreeView.tsx

State confirmed after entry 2026-11-06 — Baumbreite automatisch statt fest 50/50 (999d599e7ba7)

## 2026-11-06 — Baumbreite automatisch statt fest 50/50

### Discussed

- Anlass: Der Baum wirkt abgeschnitten, solange man ihn nicht breit zieht (Start fest 320 px, ziehbar 240–720 px, Grenze 70 %, ProcessView.tsx).
- Option A: Breite per CSS aus dem Inhalt (max-content, min 240 px, max 50 %). Vorteil: kein Messcode, wächst beim Aufklappen mit. Nachteil: Breite springt beim Auf- und Zuklappen.
- Option B: Breite per JavaScript messen (ResizeObserver). Mehr Code ohne erkennbaren Gewinn.
- Ziehgriff: behalten als Übersteuerung (Doppelklick = zurück zu Auto) oder entfernen.

### Decided

- Option A gewählt, Griff bleibt als Übersteuerung mit Doppelklick-Reset (Owner: Ja, so planen).
- Ziel der Task von festem 50/50 auf Auto-Breite bis höchstens 50 % geändert; Umschalter Baum/Formular nicht Teil dieser Task.

### Open

- Tooltip für Zeilen, die am 50-%-Limit noch abgeschnitten sind: eigene Task, falls gewünscht.
- Implementierungsplan steht noch zur Freigabe aus.
