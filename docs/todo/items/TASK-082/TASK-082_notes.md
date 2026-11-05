# TASK-082 — Patiententabelle: Auswahl springt zum Patienten

## State

- Goal/Status: Verworfen am 2026-11-05. Tabelle sollte nach Patientenauswahl zum Patienten springen.
- Next step: Keiner.
- Open: Keine.
- Decided: Verworfen, Aufwand (Backend-Position oder Workaround) im Verhältnis zum Nutzen zu hoch (2026-11-05).
- References: Optionen A, B, C im Log dieses Eintrags; Backend-Änderungen laufen unter EPIC-005.

State confirmed after entry 2026-11-05 — Task verworfen (5060eac01307)

## 2026-11-05 — Was der Task wirklich will

### Discussed

- Der Task-Text sprach von einem Sprung der Ansicht zum Patienten. Gemeint ist etwas anderes, laut Owner mit zwei Screenshots belegt.
- Ist: Wird in der Übersicht ein Patient über das Feld Patient ausgewählt, wird er nur als aktueller Patient gesetzt. Steht er in der Tabelle auf einer anderen Seite oder weiter unten, muss man ihn selbst suchen.
- Soll: Die Patiententabelle springt zur Seite und zur Zeile des gewählten Patienten, sodass er in der Tabelle sichtbar (und markiert) ist.

### Decided

- Das Verhalten ist: Tabelle scrollt/blättert zum gewählten Patienten (Owner, 2026-11-05).

### Open

- Goal und Completion criteria des Tasks nennen noch den Sprung der Ansicht und müssen auf das Tabellenverhalten angepasst werden (Owner fragen, ändert die Bedeutung).
- Fälle klären: Patient durch Filter ausgeblendet, Sortierung aktiv, Wechsel der Seitengröße.

## 2026-11-05 — Task verworfen

### Discussed

- Ziel und Kriterien wurden auf das Tabellenverhalten angepasst (Titel: Patiententabelle: Auswahl springt zum Patienten).
- Die Tabelle (ag-grid, serverseitiges Blättern) kann nicht zu einer Zeile springen und kennt die Position des Patienten nicht. Optionen: A Backend liefert die Zeilenposition (Backend-Änderung, EPIC-005); B Position über getTableRowCount zählen (bei Gleichstand ungenau, nur eine Sortierspalte); C Sortierung und Filter zurücksetzen und zählen (setzt stabile Standardreihenfolge voraus). Empfehlung war A, hilfsweise C.

### Decided

- Task wird verworfen: Nutzen steht in keinem Verhältnis zum Aufwand (Owner, 2026-11-05).
