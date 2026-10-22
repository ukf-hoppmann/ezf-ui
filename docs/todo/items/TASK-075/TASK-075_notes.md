# TASK-075 — Stammdaten-Formular meldet ungespeicherte Änderungen mit Query-Schutz

## State

- Umgesetzt und geprüft (Tests, Lint, Typen); Kriterien 1 bis 5 erfüllt. `useCoreDataEditing` meldet mit `scope: "query"`, der Core fragt einmal; Wechsel ohne Verlust und Speichern laufen über `useNavigateUnguarded`.
- Offen: nichts im Code; im Browser nicht von Hand geprüft.

State confirmed after entry 2026-10-22 — Umsetzung (1cdadd350893)

## 2026-10-22 — Umsetzung

### Discussed

- Umsetzung nach dem freigegebenen Plan (fünf Abschnitte).

### Decided

- useCoreDataEditing meldet mit scope query; die eigene Rückfrage entfällt, der Core fragt einmal.
- Wechsel ohne Verlust (andere Zeile bei neuem Patienten, Stift am bearbeiteten Patienten) und Speichern gehen über useNavigateUnguarded.
- Seitentexte title/confirm/cancel entfernt, Techdocs angepasst. Tests (1592) und Lint grün; der Testhost patientHost hat die Option guard (Data-Router mit UnsavedChangesGuard).

### Open

- Im Browser nicht von Hand geprüft.
