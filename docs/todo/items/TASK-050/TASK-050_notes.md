# TASK-050 — Stammdaten anzeigen und bearbeiten

## 2026-10-20 — Offene Gestaltungsfrage vor Beginn

### Discussed

- Die Stammdaten-Maske in `src_old` nutzt Formular-Bausteine und `FieldTypes` des ProcessManagers (`EntryFields`, `IFormField`); `patient` darf den ProcessManager nicht nutzen.

### Decided

- Die Frage wird vor Beginn dieser Task mit dem Projektverantwortlichen geklärt, nicht erst im Umsetzungsplan (Vorgabe vom 2026-10-20).

### Open

- Bekommt die Maske eigene Felder in `patient`, oder entstehen allgemeine Formular-Bausteine in `src/shared`, die auch die Neuanlage (TASK-045) und später der ProcessManager nutzen?

## 2026-10-20 — Bausteine der Stammdaten-Maske (Vorschlag)

### Discussed

- Altcode: `PatientCoreDataView` baut die Maske über `EntryFields` → `FlexibleTypeField` des ProcessManagers. Die Feld-Bausteine (`TextField.tsx`, `DateField.tsx`, `EnumField.tsx` u. a.) sind dünne Hüllen um MUI (`TextField`, Datum als `TextField` mit Typ date, Auswahl als `TextField` mit `MenuItem`), aber fest an den ProcessManager gebunden: `IFormField`, `FieldOptionTypes`, Feld-Erweiterungen aus dem Backend (`useLazyGetFieldExtensionsQuery`, `setFieldExtensions` im Slice), `validateField` aus dessen Utils, Unterformulare (`useRecursiveFormApi`). Keine Bibliothek für Datumsfelder oder Formulare.
- Optionen: (a) eigene, einfache Felder in `patient` (fünf MUI-Felder, eigene Pflichtfeld-Prüfung), wiederverwendet von der Neuanlage (TASK-045); (b) allgemeine Feld-Bausteine in `src/shared` (Text, Datum, Auswahl mit Wert, Änderung, Pflicht und Fehleranzeige, ohne Backend-Wissen), die `patient` und später der ProcessManager nutzen; (c) eine allgemeine Formular-Maschine in `src/shared` nach dem Vorbild `FlexibleTypeField` (Felder aus einer Beschreibung erzeugen). (c) würde Begriffe des ProcessManagers (Feldtypen, Optionen, Erweiterungen aus dem Backend) nach `shared` ziehen.
- Empfehlung Claude: (a). Heute gibt es nur einen Nutzer (Stammdaten und Neuanlage sind dieselbe Maske); ein gemeinsamer Baustein lässt sich erst sinnvoll schneiden, wenn der ProcessManager als zweiter, andersartiger Nutzer neu gebaut wird (Scope `migration`, Regel 3.2: Mechanismen mit dem ersten echten Bedarf). Die Felder sind ohnehin dünne Hüllen um MUI, das schon als gemeinsame Grundlage dient. Die Maske wird so gebaut, dass Stammdaten und Neuanlage sie teilen; ob Teile nach `shared` wandern, wird beim Neubau des ProcessManagers entschieden.

### Open

- Entscheidung des Projektverantwortlichen zu (a), (b) oder (c).

## 2026-10-20 — Bausteine der Stammdaten-Maske: Entscheidung

### Decided

- Option (a): eigene, einfache Felder in `patient` auf MUI-Basis mit eigener Pflichtfeld-Prüfung; die Maske wird mit der Neuanlage (TASK-045) geteilt. Keine Bausteine des ProcessManagers, keine Formular-Bausteine in `src/shared`. Ob gemeinsame Bausteine nach `src/shared` wandern, wird beim Neubau des ProcessManagers neu bewertet (Entscheidung des Projektverantwortlichen am 2026-10-20). Die offene Frage vor Beginn ist damit erledigt.
