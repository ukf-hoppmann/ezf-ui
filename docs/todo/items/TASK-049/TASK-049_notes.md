# TASK-049 — Felder für die Kopfzeile: aktueller Patient und Suche

## 2026-10-20 — Umsetzung

### Discussed

- Endpunkt searchPatients (PIZ, Vor- und Nachname, enthält, ODER, höchstens 100 Treffer); CurrentPatientField als schreibgeschütztes Feld; PatientSearchField als Autocomplete mit 300 ms Pause, ohne Anfrage bei leerem Text, Feld nach der Auswahl wieder leer. Beide in der Kopfzeile von PatientsPage und über index.ts exportiert.
- Das frühere Laden der kompletten Liste beim Öffnen der Suche entfällt.

### Decided

- Der Selenium-Ablauf kommt mit TASK-051 (STORY-012); hier deckt der Integrationstest PatientsPage den ganzen Ablauf ab (Suche, Auswahl, piz in der Adresse, Anzeige, markierte Tabellenzeile). Kriterium 2 wurde entsprechend angepasst.
- Build, alle Tests (1328) und Lint grün.
