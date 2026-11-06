# TASK-083 — Detailansicht: Baum passt seine Breite dem Inhalt an, höchstens die Hälfte der Seite

## State

- Goal/Status: Auto-Breite des Baums umgesetzt und gemergt; Sichtprüfung im Browser durch den Owner offen, Task bleibt In progress (2026-11-06)
- Next step: Owner prüft Breite und Springen im Browser, danach Awaiting confirmation (2026-11-06)
- Open: Springen der Breite beim Auf- und Zuklappen; ggf. nur-wachsen-Variante (2026-11-06)
- Decided: Auto-Breite per CSS, Griff mit Doppelklick-Reset, vorhandener Tooltip bleibt, Umschalter nicht Teil der Task (2026-11-06)
- References: src/plugins/process-manager/ProcessView.tsx, TreeResizeHandle.tsx, docs/techdocs/interfaces.md

State confirmed after entry 2026-11-06 — Umsetzung: Auto-Breite des Baums (26e6d706a2f7)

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

## 2026-11-06 — Umsetzung: Auto-Breite des Baums

### Discussed

- Tooltip für abgeschnittene Zeilen: der vorhandene Mechanismus (Tooltip an der Zeile) bleibt unverändert, keine eigene Task nötig.
- Springen der Breite beim Auf- und Zuklappen: Owner schaut es sich an, ob es stört; Alternative wäre, nur zu wachsen.

### Decided

- Umgesetzt im Branch worktree-TASK-083-baum-auto-breite: width max-content, min 240 px, max 50 %; Griff nimmt die gemessene Breite als Start, begrenzt auf 50 %, Doppelklick stellt Auto wieder her. Tests (Griff, Seite) grün, tsc und eslint sauber, Techdocs angepasst.
- Nicht im echten Browser geprüft (jsdom hat kein Layout): echte Breite und Springen stehen zur Sicht des Owners aus.

### Open

- Springt die Breite beim Auf- und Zuklappen störend? Dann nur-wachsen-Variante prüfen.
