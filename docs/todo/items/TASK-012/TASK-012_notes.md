# TASK-012 — Prüfen, ob Log-Fälle vor dem Login fürs Backend relevant sind

## 2026-10-01 — Stand aus TASK-010

### Discussed

- Mit TASK-010 ist die Backend-Ausgabe fest eingehängt, sendet aber erst nach dem Login (bis STORY-005: nach erfolgreich geladener Config).

### Decided

- Vor dem Login wird nicht ins Backend geloggt; Einträge aus dieser Zeit stehen nur in der Konsole.

### Open

- Der Projektverantwortliche klärt, ob Meldungen vor dem Login (z. B. ungültige Config, Login-Fehler) doch ins Backend sollen; dann muss das Backend sie ohne Anmeldung annehmen und die Sperre `canSend` der Ausgabe angepasst werden.

## 2026-10-01 — Unter STORY-005 verschoben

### Discussed

- STORY-007 ist bis auf diesen optionalen Task fertig; der Task passt inhaltlich zum Login in STORY-005.

### Decided

- Auf Wunsch des Projektverantwortlichen von STORY-007 nach STORY-005 verschoben, weiterhin nicht Pflicht für die Story.
