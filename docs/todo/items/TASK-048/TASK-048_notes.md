# TASK-048 — Übersicht und Patiententabelle

## 2026-10-20 — Planung

### Discussed

- TASK-021 (Selenium) ist noch nicht umsetzbar, weil ein Systemtest ohne Anmeldung nicht möglich ist; die Anmeldung im Systemtest ist dort offen.
- Die gewählte Zeile soll auch nach dem Neuladen markiert sein; Table markiert bisher nur die angeklickte Zeile.
- Die Spalte Geschlecht zeigte im Altcode m/f/u roh.

### Decided

- TASK-048 wird vor TASK-021 umgesetzt; der Selenium-Test (Kriterium 3) folgt nach TASK-021, bis dahin bleibt TASK-048 auf In progress (Owner, 2026-10-20).
- Die gewählte Zeile bleibt markiert, wenn der Aufwand klein ist: Table bekommt getRowId und selectedRowId (Owner, 2026-10-20).
- Geschlecht wird übersetzt angezeigt (männlich, weiblich, unbekannt) und als Auswahlfilter angeboten (Owner, 2026-10-20).

### Open

- Selenium-Ablauf Klick, Neuladen, Patient gewählt: nach TASK-021.

## 2026-10-20 — Umsetzung

### Discussed

- Umsetzung in fünf Sektionen im Worktree TASK-048-patient-overview: API und Ladefunktion, markierte Zeile in src/shared, PatientTable, Tab und Eintrag, Techdocs. Alle Tests (1309) und der Build sind grün.
- Die Sichtprüfung im Browser entfällt, solange eine Anmeldung ohne Selenium-Lösung nicht möglich ist (TASK-021).
- Der Auswahlfilter für das Geschlecht ist in der geteilten Tabelle ein Textfilter mit Operatoren equals, notEqual, blank, notBlank; ein echter Auswahlfilter (Set-Filter) ist Enterprise-only.

### Decided

- Endpunkte getPatientPage (getPatientList) und getPatientCount (getTableRowCount) in der API von patient, Tag PatientList.
- Table und DataTable haben getRowId und selectedRowId; die Markierung folgt dem Wert, auch nach dem Neuladen.
- Geschlecht wird als Wort angezeigt (männlich, weiblich, unbekannt), gefiltert wird mit dem Backend-Wert m, f oder u.

### Open

- Kriterium 3 (Selenium-Ablauf: Klick, Neuladen, Patient weiter gewählt) fehlt bis TASK-021 umsetzbar ist; TASK-048 bleibt bis dahin In progress.
- public/plugins.json ist ignoriert und lag ohne patient vor; im Worktree ergänzt, in der lokalen Datei im Hauptverzeichnis steht patient noch nicht.

## 2026-10-20 — Abnahme

### Discussed

- Der Projektverantwortliche hat die Tabelle im Browser geprüft (Dev-Server neu gestartet): sie sieht gut aus.

### Decided

- TASK-048 geht auf Awaiting confirmation. Der Selenium-Ablauf aus Kriterium 3 wird mit dem Selenium-Anschluss nachgeholt und steht dafür in den Notizen von TASK-021 (Owner, 2026-10-20).

### Open

- Selenium-Test Klick, Neuladen, Patient weiter gewählt: in TASK-021 vermerkt.

## 2026-10-20 — Selenium-Teil in eigener Task

### Discussed

- TASK-021 ist jetzt STORY-012. Der Systemtest aus Kriterium 3 steht nicht mehr in deren Notizen.

### Decided

- Der Selenium-Ablauf (Klick, Neuladen, Patient weiter gewählt) hat einen eigenen Task unter STORY-012: TASK-052 (Owner, 2026-10-20).
