# TASK-074 — Spec

Stand: 2026-10-22. Entscheidungsweg in den Notizen dieses Tasks und in denen von STORY-013.

## Entschieden

- Der Core-Schutz (`useUnsavedChanges`, `UnsavedChangesGuard`) hält auf Wunsch der meldenden Seite auch Wechsel an, bei denen sich nur die Query ändert: Patientenwechsel über `piz`, Ansichts-Parameter einer Seite (`process`, `form`) und der Zurück-Knopf innerhalb einer Seite.
- Der Hook bekommt dafür eine Option, z. B. `useUnsavedChanges(isDirty, { scope: "query" })`. Ohne sie bleibt das Verhalten wie bisher (nur Pfadwechsel).
- Mehrere Meldungen, mit und ohne Option, ergeben weiterhin eine einzige Rückfrage.
- Eine Seite kann ihre Meldung zurücknehmen, bevor sie selbst navigiert, damit nicht doppelt gefragt wird.
- Erster Nutzer ist der ProcessManager (TASK-068); die Erweiterung muss davor fertig sein.
- `patient` nutzt die Option ebenfalls und lässt seine eigene Rückfrage dort entfallen, wo der Core sie übernimmt; die Umsetzung ist TASK-075 (dieser Task liefert nur den Core-Teil).

## Befund in `patient` (Code geprüft, nicht im Browser)

- Das Patientenfeld (`PatientField`, Kopfzeile von `PatientsPage`) ruft `selectPatient` direkt auf; `useViewLink` verwirft Ansichts-Parameter, `?edit=` fällt weg, das Formular schließt ohne Rückfrage.
- Der Zurück-Knopf wechselt von `?edit=1` / `?edit=new` zur Seite ohne Query, ohne Rückfrage.
- `patient` fragt in `useCoreDataEditing.go()` bei eigenen Aktionen selbst.

## Offen

- Sofort wirksames Zurücknehmen (die bisherige Meldung wird erst nach dem nächsten Render entfernt, `patient.saved()` und der ProcessManager navigieren aber sofort).
- Name und Werte der Option.
