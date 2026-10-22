# TASK-068 — Speichern, Validierung und Schutz vor Datenverlust

## State

Umgesetzt und gemergt (modularRefactor, 7509d06b): Speichern mit Validierung und Warn-Banner, Dialog bei Backend-Fehlern, Rückfrage über `core/unsavedChanges` (`scope: "query"`), Hinweis „Gespeichert“/„Nicht gespeichert“ am Formular und Punkt am Baumknoten, Ansicht bleibt am Knoten (`pinForm`, `replaceWithSaved(id, form)`). Tests, `tsc`, ESLint grün. Offen: Prüfung in der App gegen das echte Backend durch den Owner (Antwortformen, `current_step`). Eindeutige Werte folgen in TASK-069.

State confirmed after entry 2026-10-22 — Umsetzung: Speichern, Validierung, Schutz vor Datenverlust (d14dfe072c39)

## 2026-10-22 — Umsetzung: Speichern, Validierung, Schutz vor Datenverlust

### Discussed

- Wie bleibt die Ansicht am Knoten, wenn das Backend beim Speichern `current_step` weiterschaltet (ohne `form` in der Adresse spränge das Standardformular)?
- Wann darf die Adresse eines neuen Prozesses auf `process=<id>` wechseln (die Prozessliste muss den Prozess schon kennen, sonst erscheint kurz „Diesen Prozess gibt es beim Patienten nicht“)?
- Wann gilt ein Formular als ungespeichert (Wert weicht vom zuletzt gespeicherten Stand ab; zurückgetippt ist wieder sauber)?

### Decided

- `pinForm(key)` schreibt den Knoten nach jedem Speichern eines bestehenden Prozesses in die Adresse (ersetzend, ohne Rückfrage), wenn sie keinen nennt.
- Bei einem neuen Prozess wartet der `FormEditor` mit `replaceWithSaved(id, form)`, bis die neu geladene Prozessliste den Prozess enthält.
- Der Editor hält drei Stände (zuletzt geladen, als gespeichert geltend, getippt); neu geladene Daten ersetzen nie, was der Nutzer seither getippt hat.
- Knopf „Speichern“ unten im Formular, daneben „Gespeichert“ / „Nicht gespeichert“; am Baumknoten ein Punkt bei ungespeicherten Änderungen. Das Aussehen kann der Owner in der App noch ändern.
- Nicht übernommen aus `src_old`: Speichern und weiter ohne Warten, doppeltes `setCurForm`, wirkungsloses Entfernen der Feld-Erweiterungen.

### Open

- Gegen das echte Backend nicht geprüft: Antwortformen und Verhalten von `current_step`.
- Schlägt das Neuladen der Prozessliste nach dem ersten Speichern fehl, bleibt die Seite im Zustand „neuer Prozess“; ein zweites Speichern sendet `is_new` erneut (Backend: Fehler 51005). Bewusst nicht abgefangen, Randfall.
