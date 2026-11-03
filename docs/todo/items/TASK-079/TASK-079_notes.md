# TASK-079 — Baum: lange Namen lesbar machen

## State

- Goal/Status: Umgesetzt und abgeschlossen: abgeschnittene Namen klappen beim Überfahren auf, Breite des Baums ziehbar (2026-11-03)
- Next step: keiner (2026-11-03)
- Open: keine (2026-11-03)
- Decided: Aufklappen statt Tooltip; Ziel und Kriterien an diesen Stand angepasst (2026-11-03)
- References: STORY-014 (2026-11-03)

State confirmed after entry 2026-11-03 — Ziel und Kriterien an die Entscheidung angepasst, Abschluss (10cf150a0335)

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

## 2026-10-23 — Entscheidung nach dem Vergleich: Aufklappen bleibt, Tooltip entfällt

### Discussed

- Der Owner hat beide Varianten in der App gesehen.

### Decided

- Aufklappen bleibt (Owner, 2026-10-23), die Tooltip-Variante samt Schalter „Lange Namen“, Speicherung im Browser, Texten und Test-IDs ist entfernt. Der volle Name legt sich nur dann über die Zeile, wenn er abgeschnitten ist.
- Die Breite des Baums ist weiter über die Leiste ziehbar.

### Open

- Ziel und Kriterien dieser Aufgabe nennen noch den Vergleich der beiden Varianten; vor dem Abschluss an den Stand anpassen (Zustimmung des Owners nötig).
- Aussehen in der App nicht von der KI geprüft.

## 2026-11-03 — Ziel und Kriterien an die Entscheidung angepasst, Abschluss

### Discussed

- Ziel und Kriterien nannten noch den Vergleich zweier umschaltbarer Varianten (Tooltip und Aufklappen); entschieden und umgesetzt ist das Aufklappen, Tooltip und Schalter sind entfernt.
- Der Owner hat den Baum in der App gesehen (Seite „Prozesse“ mit Prozess-Karten, 2026-11-03).

### Decided

- Owner (2026-11-03): Ziel und Kriterien an den umgesetzten Stand anpassen und die Aufgabe abschließen.
