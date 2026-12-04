# TASK-126 — Spec: Patient: Suchfeld als Baustein `PatientSearch` herauslösen

Übernommen aus der Spec von `STORY-026` (Stand 2026-12-03); dort stehen Ziel,
Abgrenzung, die gemeinsamen Regeln und die Abnahme der Story. Ab jetzt wird
hier weiterbesprochen. Architektur-Scope:
`docs/development/architecture/plugins/molecular-data.md`.

## Ziel

Das Suchfeld samt Trefferliste und Hinweisen wird aus `PatientField` (Kopfzeile)
herausgelöst und öffentlich angeboten. Was bei einer Auswahl passiert,
bestimmt der Aufrufer. Gebraucht wird es zuerst von `molecular-data` für die
Patientenauswahl.

- Neuer Baustein `PatientSearch` in `patient`, öffentlich über `index.ts`:
  das Suchfeld (Autocomplete mit Verzögerung, Treffer, Hinweise „sucht“,
  „fehlgeschlagen“, „keine Treffer“) als eigene Komponente mit
  `onPick(patient: Patient)` und optional `label`, `disabled`, `testId`,
  `idleText` (Text ohne Eingabe; `PatientField` übergibt den aktuellen Patienten).
  Sie setzt keinen aktuellen Patienten.
- `PatientField` (Kopfzeile) nutzt danach `PatientSearch` und behält sein
  Verhalten (zeigt den aktuellen Patienten, Auswahl setzt ihn). Kein Kopieren
  der Suche (Regel 12.2).
- Der Typ `Patient` ist bereits öffentlich; `id` (UUID) ist der Schlüssel für
  das Laden.
- Die Verantwortlichkeiten in `docs/development/architecture/plugins.md` und
  der Katalog `docs/development/interfaces/plugins/patient.md` bekommen
  `PatientSearch` (Regel 12.4).

## Architektur

- Scope `plugins/patient`, Regel 1.4: `PatientSearch` meldet nur den gewählten
  Patienten (`onPick`), setzt nie `piz`; `PatientField` nutzt ihn.

## Tests

- `PatientSearch` und das unveränderte Verhalten von `PatientField`.

