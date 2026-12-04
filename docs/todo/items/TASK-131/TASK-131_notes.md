# TASK-131 — Docs: Neuladen beim Zurückkehren in den Tab bei der Planung bedenken

## State

- Goal/Status: Umgesetzt in den Docs; vom Besitzer bestätigt, abgeschlossen (2026-12-04)
- Next step: Keiner (2026-12-04)
- Open:
  - Keine offenen Fragen (2026-12-03)
- Decided:
  - Die Option soll bei der Planung auffallen und vorgeschlagen werden; eine feste Regel, wann man sie einschaltet, gibt es nicht (2026-12-03)
  - Umsetzung in `core.md` (Zeile „Store“ und „Required on use“), `connection.md` und `store.md`; der Besitzer hat die Änderung an `core.md` freigegeben (2026-12-03)
  - „Required on use“ nennt `refetchOnFocus` und `visibilitychange`, nicht `addEventListener`, weil das fast jeden Listener träfe (2026-12-03)
- References: Task `TASK-125`; Story `STORY-026`; `core.md`, `connection.md`, `store.md`

State confirmed after entry 2026-12-04 — Bestätigung (116f0112e942)

## 2026-12-03 — Verankerung in den Entwicklungs-Docs

### Discussed

- Aus der Bestätigung von `TASK-125`: Wie wird die Option beim Entwickeln bewusst? „Required on use“ greift erst beim Schreiben von Code, der den Bezeichner schon enthält; bei der Planung wirkt der Text von `core.md`, weil der Scope `core` für `src/**` gilt.
- Eine feste Regel, wann man es einschaltet, wäre zu starr; es genügt, dass die Planung die Frage stellt und dem Besitzer vorschlägt.

### Decided

- Vier Änderungen: Zeile „Store“ in `core.md` (Plan nennt `refetchOnFocus` und schlägt es vor), Eintrag in „Required on use“, je ein Satz in `connection.md` und `store.md`.

### Open

- Keine.

## 2026-12-04 — Bestätigung

### Decided

- Der Besitzer hat `TASK-131` als abgeschlossen bestätigt.

### Open

- Keine.
