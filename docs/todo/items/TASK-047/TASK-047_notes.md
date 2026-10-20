# TASK-047 — Kern des Patienten-Plugins

## 2026-10-20 — Umsetzung

### Discussed

- Umsetzung in sieben Sektionen im Worktree TASK-047-patient-plugin: Gerüst, API, useCurrentPatient, usePatientActions, RequirePatient, Test mit abhängigem Plugin, Doku und Altlasten.

### Decided

- Aktionen heißen selectPatient, linkToPatient und clearPatient (Owner, 2026-10-20).
- Der Endpunkt liefert PatientLookup (found, notFound, ambiguous); useCurrentPatient macht ambiguous zu error und schreibt den Log-Eintrag (Herkunft patient, action load-patient).
- usePatientActions bleibt über Renderings und Adresswechsel dieselbe Instanz; jeder Aufruf liest die Adresse des Augenblicks über eine Referenz.
- Texte in de und en vorgeschlagen, fr sinngemäß aus en ergänzt.

### Open

- Der Chunk des Plugins ist rund 1,1 MB groß, weil der Import von createStandardAdapter über src/shared/index.ts ag-grid mitzieht. Abhilfe liegt in src/shared (z. B. Adapter getrennt von der Tabelle ausliefern) und wäre eine eigene Entscheidung.

## 2026-10-20 — Chunk-Größe von patient

### Discussed

- Der Chunk von patient ist rund 1,16 MB groß, weil der Adapter über src/shared/index.ts importiert wird und ag-grid mitkommt.

### Decided

- Keine Maßnahme: Die Tabelle (TASK-048) braucht ag-grid in patient ohnehin. Erst wenn patient ohne Tabelle genutzt wird, ist die Größe zu klären (Owner, 2026-10-20).
