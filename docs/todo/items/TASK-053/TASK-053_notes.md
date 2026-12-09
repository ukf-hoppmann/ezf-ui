# TASK-053 — Selenium-Gesamtablauf der Stammdaten nachziehen

## State

- Goal/Status: Abgeschlossen; vom Projektverantwortlichen bestätigt (2026-12-09): Szenarien `patientLink` und `patientMasterData` laufen im Replay grün (Chrome); Replay-Server mit Zustand und Rücksetzen.
- Next step: keiner.
- Open:
  - keine
- Decided:
  - Schritt 5 („`patient` abschalten“) ist nicht Teil des Systemtests; Vitest prüft ihn (Projektverantwortlicher, 2026-12-09)
  - Der Replay-Server ist nur für Cloud-Sitzungen; lokal läuft derselbe Test gegen das echte Backend (2026-12-09)
  - Zustandsbehafteter Replay-Server nur im Speicher, wird vor jedem Test zurückgesetzt, wächst nicht (2026-12-09)
  - Der Test legt immer den Patienten `98765432` an; lokal setzt der Projektverantwortliche die Datenbank zurück (2026-12-09)
- References: STORY-012, TASK-050 (Spec, Gesamtablauf), TASK-142 (Replay-Server), Mitschnitt `07-new_patient.har` (nicht im Repo)

State confirmed after entry 2026-12-09 — Abschluss bestätigt (9cb63b1aae89)

## 2026-12-09 — Zuschnitt und Entscheidungen

### Discussed

- Mitschnitt `07-new_patient.har` geprüft: Suchen „Sham“, „james“, „bond“, Anlegen von Hannelore LoreHan (PIZ `98765432`, `persistPatient` mit `is_new: true`, Antwort 204 ohne Body), Neuabfragen. Er würde, in den Ordner gelegt, die ungefilterte Liste und die Zeilenzahl von `01-start` (25) durch 26 Einträge überschreiben; Sham Phoo hat im echten System ein anderes Geschlecht als in `03-suche`; die Position neuer Patienten in der Liste ist nicht ableitbar.
- Schritt 5 des Gesamtablaufs meint das Abschalten des Plugins `patient` in `plugins.json` und wirkt beim Start der App; ein Browser-Test kann das nicht.

### Decided

- Schritt 5 entfällt im Systemtest; Ziel und Kriterium 2 sind angepasst (vier Schritte). Der Wortlaut von TASK-050 bleibt unverändert.
- Replay-Server: `persistPatient` fügt den Patienten aus dem Body in einen Speicher ein oder ersetzt ihn; die Patientenabfragen werden daraus abgeleitet; ein Aufruf setzt den Zustand zurück, den der Läufer vor jedem Test in der Cloud ausführt. Aus `07` kommt nur die Antwort auf `persistPatient` in die Mitschnitte.
- Feste PIZ `98765432` für den neuen Patienten (nicht in den Testdaten); gegen das echte System setzt der Projektverantwortliche die Datenbank vor dem Lauf zurück.

### Open

- keine

## 2026-12-09 — Umsetzung

### Discussed

- Das Formular braucht Datum und Auswahl: das Datumsfeld nimmt die Ziffern in der Reihenfolge der Browsersprache; `01.01.1110` ist in jeder Sprache gleich. AG Grid zeichnet nur sichtbare Zeilen, und der neue Patient steht im echten Backend mitten in der Liste: die Tabelle wird bis zur Zeile gescrollt (`showRow`).

### Decided

- Zwei Szenarien: `patientLink` (Schritte 1 bis 3, nur lesend, mit James Bond) und `patientMasterData` (Schritt 4: Patient anlegen, ändern, speichern).
- Aus `07-new_patient.har` kommt nur die Antwort auf `persistPatient` in `tests/fixtures/backend/07-new_patient.json`; die übrigen Aufrufe leitet der Replay-Server aus dem Zustand ab.
- `/__replay/reset` setzt den Zustand zurück; `runSystemTests` ruft es vor jedem Test im Replay auf.
- Lauf gegen das echte System steht aus (Datenbank vorher zurücksetzen); Firefox nicht ausgeführt.

### Open

- keine

## 2026-12-09 — Abschluss bestätigt

### Discussed

- Der Projektverantwortliche bestätigt den Abschluss.

### Decided

- Status Completed, ins Archiv verschoben (Projektverantwortlicher, 2026-12-09).

### Open

- keine
