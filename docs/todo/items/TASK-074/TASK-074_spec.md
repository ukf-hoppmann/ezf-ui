# TASK-074 — Spec

Stand: 2026-10-22. Entscheidungsweg in den Notizen dieses Tasks und in denen von STORY-013.

## Entschieden

- Der Core-Schutz (`useUnsavedChanges`, `UnsavedChangesGuard`) hält auf Wunsch der meldenden Seite auch Wechsel an, bei denen sich nur die Query ändert: Patientenwechsel über `piz`, Ansichts-Parameter einer Seite (`process`, `form`) und der Zurück-Knopf innerhalb einer Seite.
- Der Hook bekommt dafür die Option `scope: "path" | "query"`, z. B. `useUnsavedChanges(isDirty, { scope: "query" })`. Standard ist `"path"` (Verhalten wie bisher). `"query"` hält jeden Wechsel von Pfad oder Query an; ein Wechsel nur des Hash bleibt ungeschützt. Ersetzende Navigation zählt wie jede Adressänderung.
- Mehrere Meldungen, mit und ohne Option, ergeben weiterhin eine einzige Rückfrage.
- Navigiert eine Seite bewusst selbst weg (nach dem Speichern, Setzen von `process` nach dem ersten Speichern), nutzt sie eine Core-Hilfe (z. B. `navigateUnguarded(link, options)`), die den Schutz für genau diese eine Navigation überspringt. Die Meldung der Seite bleibt bestehen, es gibt keine Schutzlücke; das Überspringen wird auch zurückgesetzt, wenn die Navigation nicht stattfindet. Alle anderen Wechsel fragt der Core einmal; eigene Rückfragen der Seiten entfallen.
- Erster Nutzer ist der ProcessManager (TASK-068); die Erweiterung muss davor fertig sein.
- `patient` nutzt die Option ebenfalls und lässt seine eigene Rückfrage dort entfallen, wo der Core sie übernimmt; die Umsetzung ist TASK-075 (dieser Task liefert nur den Core-Teil).

## Befund in `patient` (Code geprüft, nicht im Browser)

- Das Patientenfeld (`PatientField`, Kopfzeile von `PatientsPage`) ruft `selectPatient` direkt auf; `useViewLink` verwirft Ansichts-Parameter, `?edit=` fällt weg, das Formular schließt ohne Rückfrage.
- Der Zurück-Knopf wechselt von `?edit=1` / `?edit=new` zur Seite ohne Query, ohne Rückfrage.
- `patient` fragt in `useCoreDataEditing.go()` bei eigenen Aktionen selbst.

## Offen

Nichts.
