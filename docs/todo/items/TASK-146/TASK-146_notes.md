# TASK-146 — Selenium-Ablauf für die JSON-Ansicht der Vorlage im Builder

## State

- Goal/Status: Umgesetzt und im Replay (Chrome) grün; wartet auf die Bestätigung des Projektverantwortlichen (2026-12-09).
- Next step: Bestätigung; Lauf gegen das echte System und Firefox stehen aus.
- Open:
  - Lauf gegen das echte System (`npm run test:system`) und in Firefox nicht ausgeführt (2026-12-09)
  - Papierkorb (Entfernen, Wiederherstellen) und Feld-Einstellungen (Höchstdatum, Voreinstellung Bool, Auswahlen) sind noch nicht im Systemtest; sie brauchen keinen neuen Mitschnitt, weil sie bis zum Speichern nur im Frontend liegen (2026-12-09)
- Decided:
  - Mitschnitt `08-process-builder` enthält nur den Stand der Vorlage „Organoids“ vor dem Speichern und die Antwort auf `persistProcessTemplate` (204); der Stand nach dem Speichern wurde bewusst weggelassen, weil der Replay-Server bei gleicher Anfrage die letzte Antwort nimmt (Variante A, Projektverantwortlicher, 2026-12-09)
  - Tests laden nach dem Speichern nicht neu (2026-12-09)
  - Zwei Szenarien: `builderJsonView` (Kriterien dieses Tasks, ohne Änderung der Vorlage) und `builderCreateAll` (jeden Feldtyp und ein Unterformular anlegen, JSON des Entwurfs, speichern; Wunsch des Projektverantwortlichen) (2026-12-09)
  - Ein Unterformular entsteht im Test durch Ziehen des Bausteins „Formular“ auf das Ende der Feldliste, ein Klick legt ein Hauptformular an (2026-12-09)
- References: Spec STORY-012; Mitschnitt tests/fixtures/backend/08-process-builder.json; TASK-141, TASK-142, TASK-145

State confirmed after entry 2026-12-09 — Umsetzung und Mitschnitt (1850bfab391f)

## 2026-12-09 — Umsetzung und Mitschnitt

### Discussed

- HAR-Datei des Projektverantwortlichen mit der Vorlage „Organoids“ ausgewertet: alle Feldtypen, `required`/`unique`, Aufzählung mit zwei Auswahlen und ein neues Unterformular sind im Speichern-Body enthalten; Die zweite HAR-Datei (Papierkorb) enthielt keine Einträge, weil das Entfernen und Wiederherstellen bis zum Speichern nur im Frontend geschieht (Projektverantwortlicher); ein Mitschnitt dafür ist nicht nötig.
- `getTreeByProcessId` kommt zweimal mit unterschiedlicher Antwort vor (vor und nach dem Speichern); der Replay-Server nähme die letzte.
- Zwei Möglichkeiten: nur den Stand vor dem Speichern übernehmen (A) oder den Replay-Server die Vorlage im Speicher halten lassen (B).

### Decided

- Variante A (Projektverantwortlicher).
- Umsetzung: `scenarios/builderJsonView.ts`, `scenarios/builderCreateAll.ts`, `steps/builder.ts`, `organoidsTemplate` in `testData.ts`; Test-IDs nur über `processBuilderTestIds`, `coreTestIds` und `processManagerTestIds`, die markierte Zeile im Reiter „JSON“ über `data-anchor`/`data-active` unterhalb von `jsonOnly` (Regel 7.4).
- Alle neun Systemtests laufen im Replay (Chrome, headless) grün; `eslint` ohne Meldung.

### Open

- Lauf gegen das echte System und Firefox.
- Weitere Szenarien für Papierkorb und Feld-Einstellungen (kein neuer Mitschnitt nötig).
