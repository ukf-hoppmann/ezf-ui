# EPIC-002 — Notizen

## 2026-09-28 — Zuordnung der Formular-Engine

### Discussed

- Die Formular-Engine (Feldtypen, Feldkomponenten, Validierung, rekursive
  Unterformulare) wird heute auch vom ProcessBuilder genutzt, vor allem für
  die Vorschau.
- Alternative war eine eigene fachliche Bibliothek, von der ProcessManager
  und ProcessBuilder abhängen.

### Decided

- Die Feldtypen gehören zum ProcessManager. Andere Plugins bringen eigene
  Felder mit; dass ein anderes Plugin die Feldtypen des ProcessManagers
  erweitert, ist unwahrscheinlich.
- Der ProcessBuilder nutzt die Formular-Engine über die öffentliche API des
  ProcessManagers.

### Open

- Die Formular-Engine gilt als kritisch und wird vor der Umsetzung gesondert
  und genauer geplant (Schnittstelle nach außen, Feldtyp-Register,
  Zusammenspiel mit der Builder-Vorschau).

## 2026-10-02 — Dialog-Demo entfernen

### Discussed

- Die Dialog-Demo (`src/app/dev/DialogDemo.tsx`, aus TASK-014) dient nur dem Projektverantwortlichen, um das Aussehen der Dialoge zu sehen, solange es keine echten Ansichten gibt. Mit STORY-004 wird sie zur Entwicklungsroute `/core/dev/dialogs` (nur im Entwicklungsmodus).

### Open

- Sobald echte Ansichten (z. B. des ProcessManagers) Dialoge zeigen, muss die Demo ganz aus dem Produktionscode heraus: löschen oder, falls sie noch gebraucht wird, abseits des eigentlichen Codes bei den Tests ablegen.

## 2026-10-20 — Vormerkung aus STORY-006: Formular-Bausteine und Anbindung an `patient`

### Discussed

- Die Stammdaten-Maske von `patient` (TASK-050) hat eigene, einfache Felder auf MUI-Basis bekommen, weil die alten Feld-Bausteine (`FlexibleTypeField`, `TextField.tsx`, `DateField.tsx`, `EnumField.tsx`) fest am ProcessManager hängen (`IFormField`, Feld-Erweiterungen aus dem Backend, `validateField`, Unterformulare).

### Open

- Beim Neubau des ProcessManagers bewerten, ob gemeinsame Formular-Bausteine nach `src/shared` wandern, die auch die Felder von `patient` ersetzen (Entscheidung des Projektverantwortlichen vom 2026-10-20, Notizen von TASK-050).
- Der ProcessManager baut auf `patient` auf: Regeln für abhängige Plugins in der Spec von STORY-006 (u. a. `requires: ["patient"]`, `useCurrentPatient()`, keine Kopie im eigenen Store, Wechsel ohne Ereignis, `RequirePatient`, Einträge in `patient.overview`).

## 2026-10-20 — Zusatzparameter der Prozesstabelle (aus TASK-044)

### Discussed

- Die alte Tabelle (`BaseTable`) bekam über `searchPrefix` einen festen Zusatzparameter an die Anfrage, in `ProcessOverviewMainView` als `pid=<process_id>`, damit nur die Zeilen eines Prozesses erscheinen. Dazu gab es Spalten mit `queryType: "id"` und `queryTable` je Feldtyp statt der Patiententabelle.
- Die geteilte Tabelle aus TASK-044 hat noch keinen Nutzer dafür; die Patiententabelle braucht es nicht.

### Decided

- 2026-10-20: TASK-044 lässt die Zusatzparameter für jetzt weg (Migrationsregel 3.2: erst mit dem ersten echten Nutzer). Der Standard-Adapter kennt sie nicht.

### Open

- Wer die Prozessübersicht baut, muss den Standard-Adapter um feste Zusatzparameter (z. B. `pid=<process_id>`) erweitern, soweit das Backend sie weiter so erwartet, und prüfen, ob die Spalten mit `queryType: "id"` über das Überschreiben je Spalte reichen. Vorbild: `src_old/Views/PatientManager/Overview/ProcessOverview/ProcessOverviewMainView.tsx` und `src_old/Views/Basics/BasicElements/BaseTable/Filter/AgGridFilterAdapter.ts`.
