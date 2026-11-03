# STORY-016 — Eingabemuster für Felder ohne sichtbare Regex

Stand: 2026-11-03. Entscheidungen: Notizen von `TASK-081` (Thema 4.3).
Baut auf `NEW-builder-vorlagen` auf (Eigenschaftsbereich, Spec dort
Abschnitt 8).

## 1. Ziel

Der Nutzer legt Eingabemuster fest, ohne eine Regex zu sehen oder zu
schreiben. Die Teile sind lose gekoppelt, damit der Owner sie ausprobieren und
einzeln verwerfen kann.

## 2. Grundlagen

- Die Daten halten das Muster als Text; die Engine des ProcessManagers baut
  den `RegExp`.
- Je Feld wählbar: Sperre (`field_regex_restriction`, falsche Eingaben werden
  nicht angenommen) oder Prüfung (`field_regex_validation`, gemeldet beim
  Speichern; nur bei gefülltem Wert).
- Die Teile hängen über eine schmale Schnittstelle am Eigenschaftsbereich
  (z. B. ein eigener Abschnitt der Box) und lassen sich einzeln entfernen.
- Heute werden diese Werte direkt in der Datenbank gesetzt.

## 3. Teile

| Task | Inhalt |
|---|---|
| `TASK-087` | Liste benannter Muster in den Einstellungen des Builders (vom Betreiber gepflegt, gegen das Schema geprüft); Auswahl je Feld per Name; vorhandene Muster werden erkannt, unbekannte gekennzeichnet |
| `TASK-088` | Beispielwerte gegen das gewählte Muster prüfen, sofort „passt“ / „passt nicht“ |
| `TASK-089` (optional) | erlaubte Zeichen, Länge von/bis, fester Anfang ergeben die Regex |
| `TASK-090` (optional) | Regex direkt eintragen, Syntaxprüfung, Testfeld |
