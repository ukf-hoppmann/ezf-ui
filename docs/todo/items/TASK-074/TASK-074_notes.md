# TASK-074 — Schutz vor Datenverlust auch bei reinen Query-Wechseln

## State

- Entschieden (in STORY-013, 2026-10-22): Core-Schutz erweitern; Option `scope: "path" | "query"` (Standard `"path"`); Core-Hilfe `useNavigateUnguarded` überspringt den Schutz für genau eine Navigation; `patient` nutzt die Option (TASK-075).
- Umgesetzt und geprüft (Tests, Lint); Kriterien 1 bis 6 erfüllt. Offen: nichts in diesem Task; `npm run build` scheitert an bereits vorhandenen Typfehlern in Testdateien.

State confirmed after entry 2026-10-22 — Umsetzung (8e8568ae2157)

## 2026-10-22 — Übernahme der Entscheidungen aus STORY-013

### Discussed

- Der Core-Schutz (TASK-054) hält nur Wechsel des Pfads an; reine Query-Wechsel nicht, der Zurück-Knopf innerhalb einer Seite war als Lücke in Kauf genommen.
- Auf der Seite „Prozesse“ ändern alle wichtigen Wechsel nur die Query: Formular (`form`), Prozess (`process`), Patient über das Patientenfeld (`piz`, das Feld gehört `patient` und kennt das Formular nicht), Browser-Zurück. Durch „Zurück = vorheriges Formular“ wird die Lücke zum Normalfall.
- Option a) Umgehen im Plugin (Patientenfeld sperren, Formularwechsel ersetzen den Verlaufseintrag): ohne Core-Änderung, nimmt aber die Zurück-Entscheidung teilweise zurück.
- Option b) Core-Schutz erweitern: eine Meldung kann auch reine Query-Wechsel anhalten; deckt alle Fälle an einer Stelle; erster echter Nutzer ist der ProcessManager (Migrationsregel 3.2).
- Option c) Einzeln verdrahten (eigene Klicks, Haken am Patientenfeld): verteilt, Zurück bleibt offen.
- Empfehlung: b. Quelle: Notizen von STORY-013, Eintrag „Ungespeicherte Änderungen bei Patienten-, Prozess- und Formularwechsel“ (2026-10-22).

### Decided

- 2026-10-22 (Owner, in STORY-013): Option b. Der Core-Schutz hält auf Wunsch der meldenden Seite auch reine Query-Wechsel an, z. B. `useUnsavedChanges(isDirty, { scope: "query" })`; der ProcessManager meldet ungespeicherte Formulare so.
- 2026-10-22: Navigiert der ProcessManager nach einer bestätigten eigenen Rückfrage selbst weiter, nimmt er seine Meldung vorher zurück, damit nicht doppelt gefragt wird.
- 2026-10-22: Die Core-Erweiterung muss vor TASK-068 fertig sein.

### Open

- Gibt es in `patient` (Stammdaten) dieselbe Lücke, und soll `patient` die Option nutzen? Wird geprüft.
- Endgültige Form der Option (Name, Werte) und Verhalten beim Zurücknehmen.

## 2026-10-22 — Prüfung: Lücke in patient (Stammdaten)

### Discussed

- Geprüft im Code (nicht im Browser ausprobiert): `useCoreDataEditing` fragt selbst nur bei eigenen Aktionen (Zeilenklick, Bearbeiten, Neu, Schließen). Den Pfadwechsel hält der Core über `useUnsavedChanges` an.
- Lücke 1, Patientenfeld: `PatientField` steht in der Kopfzeile der Seite und ruft `selectPatient` direkt auf. `useViewLink` verwirft Ansichts-Parameter, `?edit=` fällt weg, das Formular schließt und getippte Änderungen sind ohne Rückfrage weg.
- Lücke 2, Zurück-Knopf: `?edit=1` und `?edit=new` werden per push geöffnet; Zurück ändert nur die Query, der Core-Schutz greift nicht, das Formular schließt ohne Rückfrage.
- Eigene Rückfrage in `go()` und Core-Meldung wären bei `scope: "query"` doppelt; `patient` müsste die eigene Rückfrage dann zurücknehmen oder entfernen.
- Zeitpunkt des Zurücknehmens: `saved()` setzt den Zustand (`setDirtyIn`) und navigiert sofort; die Meldung wird erst nach dem nächsten Render zurückgenommen. Mit `scope: "query"` würde der Core diese eigene Navigation anhalten. Ein Zurücknehmen über den Zustand reicht also nicht, es braucht einen sofort wirksamen Weg.

### Open

- Soll `patient` die Option nutzen (beide Lücken schließen, eigene Rückfrage in `go()` entfällt) oder bleibt es bei den eigenen Rückfragen? Empfehlung: nutzen, in einem eigenen Task unter STORY-013 oder EPIC-001.
- Wie nimmt eine Seite die Meldung sofort zurück, bevor sie selbst navigiert (z. B. Rückgabe-Handle mit `release()` am Hook, oder eine `navigate`-Hilfe des Core, die den Schutz einmal überspringt)? Entscheidung steht aus.
- Name und Werte der Option (`scope: "path" | "query"`).

## 2026-10-22 — patient nutzt die Option

### Discussed

- Soll patient die Option nutzen (beide Lücken schließen, eigene Rückfrage in go() entfällt) oder bei den eigenen Rückfragen bleiben? Empfehlung: nutzen, in eigenem Task.

### Decided

- 2026-10-22 (Owner): patient nutzt die Option. Umsetzung in TASK-075 (unter EPIC-001, nicht erforderlich für das Epic, hängt von TASK-074 ab). TASK-074 liefert nur den Core-Teil.

### Open

- Sofort wirksames Zurücknehmen (Handle mit release() oder Core-Hilfe).
- Name und Werte der Option.

## 2026-10-22 — Zurücknehmen und Form der Option

### Discussed

- Zurücknehmen: a) Handle mit release() am Hook: entfernt sofort, lässt das Formular aber ungeschützt, wenn die Navigation danach nicht stattfindet; der Hook meldet erst bei geändertem dirty wieder. b) Core-Hilfe navigateUnguarded(link, options): überspringt den Schutz für genau eine Navigation, die Meldung bleibt bestehen, keine Schutzlücke. Empfehlung b; Überspringen gilt einmal und wird auch ohne Navigation zurückgesetzt.
- Option: scope: "path" | "query", Standard "path" (wie heute); "query" hält Wechsel von Pfad oder Query an, Hash bleibt ungeschützt. Alternative Boolean includeQuery: weniger eindeutig, schwerer erweiterbar. Eine Rückfrage für alle Meldungen, Texte aller aktiven Meldungen. Ersetzende Navigation zählt wie jede Adressänderung.

### Decided

- 2026-10-22 (Owner): Core-Hilfe zum einmaligen Überspringen des Schutzes statt release(). Seiten nutzen sie nur bei bewusstem Wegnavigieren (nach Speichern, Setzen von process nach dem ersten Speichern); alle anderen Wechsel fragt der Core einmal, eigene Rückfragen der Seiten entfallen.
- 2026-10-22 (Owner): Option scope: "path" | "query", Standard "path".

## 2026-10-22 — Umsetzung

### Discussed

- Umgesetzt im Branch worktree-task-074-query-schutz: Register um scope, holdsQuery, bypassOnce und isBypassed erweitert; useUnsavedChanges nimmt scope an; UnsavedChangesGuard hält Query-Wechsel (auch Zurück) für Meldungen mit scope query an, Hash nie, und lässt Navigationen innerhalb von bypassOnce durch; neuer Hook useNavigateUnguarded; Techdocs (interfaces.md, architecture.md) nachgezogen, die Lücke ist entfernt.
- Prüfung: npm test 1586 grün, npm run lint ohne Befund. npm run build bricht an 26 bereits vorhandenen Typfehlern in Testdateien ab (fehlendes features in ActivePlugin und PluginRegistry); keiner betrifft die geänderten Dateien. Nicht ausprobiert: Selenium und der Ablauf im Browser.
- Ein Test (useNavigateUnguarded) wurde zusammen mit dem Code geschrieben, nicht vorher; die Tests für Register, Hook und Guard wurden zuerst geschrieben und schlugen aus dem erwarteten Grund fehl.

### Open

- Die 26 Typfehler in den Testdateien (features) sind ein eigener Befund und blockieren npm run build.
