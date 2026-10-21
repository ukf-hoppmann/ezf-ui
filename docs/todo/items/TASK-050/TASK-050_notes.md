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

## 2026-10-20 — Umsetzung

### Discussed

- Bearbeiten getrennt vom Auswählen (Owner, 2026-10-20): Zeilenklick wählt nur aus, der Stift in der Zeile öffnet das Formular rechts neben der Tabelle (je etwa die Hälfte, wie im Altcode). Offen-Zustand als Ansichts-Parameter ?edit=1 (überlebt Neuladen, per Link öffenbar). Inline-Bearbeiten in der Tabelle ausdrücklich abgelehnt.
- Änderung an src/shared: Tabellenspalten können eigenen Zelleninhalt (renderCell) und feste Breite haben, ein Klick auf Button oder Link in der Zelle zählt nicht als Zeilenklick; reloadKey lädt die Zeilen neu (nach dem Speichern).
- Altlasten nicht übernommen: Geburtsdatum nicht ab heute, sondern nicht in der Zukunft; Abbrechen schließt nur das Formular; Geschlecht direkt als m/f/u; Namen werden getrimmt statt wegen Leerzeichen am Anfang abgelehnt.
- Das Formular PatientForm kennt weder Backend noch Seite und ist für die Neuanlage (TASK-045) mit leeren Startwerten wiederverwendbar.

### Decided

- Ungespeicherte Änderungen: Rückfrage vor Abbrechen, anderer Zeile und Stift einer anderen Zeile (Owner: Option A); beforeunload beim Neuladen oder Schließen. Ein Klick auf eine andere Zeile bei offenem Formular lässt es offen und zeigt den neuen Patienten.
- Der Selenium-Teil und der Gesamtablauf mit Selenium kommen mit TASK-053 (STORY-012); Kriterien 2 und 4 wurden angepasst. Vitest deckt den Gesamtablauf im App-Gerüst ab (patientStory.test.tsx); das Abschalten von patient prüft patientPlugin.test.ts.
- Build, alle Tests (1402) und Lint grün.

### Open

- Nicht abgefangen: Wechsel des Tabs oder des Sidebar-Eintrags schließt das Formular ohne Rückfrage (braucht einen Core-Mechanismus zum Blockieren der Navigation; Vorschlag: eigene Task).
- Das Backend ist nicht gegen persistPatient mit is_new false und geänderter PIZ geprüft.

## 2026-10-20 — Tab-Wechsel mit ungespeicherten Änderungen

### Discussed

- Der Wechsel von Tab oder Sidebar-Eintrag bei geändertem Formular schließt es ohne Rückfrage; dafür braucht der Core einen Weg, Navigation zu blockieren.

### Decided

- Eigene Task TASK-054 unter STORY-006 (nicht erforderlich für die Story), angelegt auf Wunsch des Owners am 2026-10-20.

## 2026-10-20 — Geänderte PIZ beim Speichern (Nachtrag aus TASK-045)

### Decided

- Laut Projektverantwortlichem lehnt das Backend eine schon vergebene PIZ beim Anlegen und beim Bearbeiten ab; die UI prüft das nicht selbst, die Meldung des Backends erscheint im Fehler-Dialog (2026-10-20, Klärung in TASK-045). Der offene Punkt, dass das Backend nicht gegen eine geänderte PIZ geprüft ist, ist damit fachlich beantwortet; ein Test gegen das echte Backend steht weiter aus.
