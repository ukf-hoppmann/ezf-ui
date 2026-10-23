# TASK-079 — Baum: lange Namen lesbar machen

## State

Umgesetzt und gemergt (modularRefactor): Abgeschnittene Namen im Baum zeigen sich beim Überfahren voll, wahlweise als Tooltip oder aufgeklappt über den Rand (Schalter über dem Baum, Wahl bleibt im Browser). Die Breite des Baums ist über eine Leiste ziehbar (240 bis 720 Pixel). Tests, `tsc`, ESLint grün. Offen: Der Owner vergleicht im Browser und entscheidet, welche Variante bleibt.

State confirmed after entry 2026-10-23 — Umsetzung: lange Namen im Baum, Breite verstellbar (b56cbdcc5719)

## 2026-10-23 — Umsetzung: lange Namen im Baum, Breite verstellbar

### Discussed

- Namen von Einträgen sind im schmalen Baum abgeschnitten (Beispiel „Aliquots : 2026-10-23…“).
- Alternativen zum Tooltip: Aufklappen der Zeile über den Rand hinaus (wie VS Code), Laufschrift (Ticker), Umbrechen, Leiste verbreitern, Label kürzen. Ticker: bewegter Text, schwer lesbar und ein Zugänglichkeitsproblem, abgeraten.
- Aufklappen muss über den Rand des scrollenden Panels hinausgehen: gelöst mit `Popper` (Portal), das die Zeile überlagert.

### Decided

- Owner (2026-10-23): Tooltip und Aufklappen werden beide gebaut und sind zum Vergleich über einen Schalter über dem Baum umschaltbar; die Wahl bleibt im Browser (`localStorage`, mit try/catch). Danach bleibt eine Variante, die andere wird entfernt.
- Die Breite des Baums lässt sich über eine Leiste zwischen Baum und Formular ziehen oder mit den Pfeiltasten ändern (240 bis 720 Pixel, Start 320); sie gilt bis zum Neuladen.
- Tooltip und Aufklappen erscheinen nur, wenn der Text wirklich abgeschnitten ist.

### Open

- Welche Variante bleibt (Owner nach dem Vergleich im Browser).
- Ob die Breite des Baums auch nach dem Neuladen gelten soll.
- Das Aussehen ist nur in Tests, nicht im Browser geprüft.
