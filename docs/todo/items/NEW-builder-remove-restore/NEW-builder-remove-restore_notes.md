# NEW-builder-remove-restore — Selenium-Ablauf für Entfernen, Wiederherstellen und Feld-Einstellungen im Builder

## State

- Goal/Status: Abgeschlossen; vom Projektverantwortlichen bestätigt (2026-12-09).
- Next step: keiner.
- Open:
  - Lauf gegen das echte System (`npm run test:system`) und in Firefox nicht ausgeführt (2026-12-09)
  - Das Höchstdatum ist in der App abgeschaltet; der Test prüft nur die gesperrten Schalter und den Hinweis, nicht das Setzen eines Datums (2026-12-09)
- Decided:
  - Eigener Task unter `STORY-012`, weil er über die JSON-Ansicht von `TASK-146` hinausgeht (Projektverantwortlicher, 2026-12-09)
  - Kein neuer Mitschnitt: Entfernen, Wiederherstellen und Einstellungen liegen bis zum Speichern im Frontend; die Antwort auf das Speichern kommt aus `08-process-builder` (Projektverantwortlicher, 2026-12-09)
  - Die Auswahlen der Aufzählung werden über die Rohdaten der JSON-Karte geprüft, nicht über deren zufällige IDs (2026-12-09)
- References: TASK-146, TASK-141, TASK-142; tests/implementation/system/scenarios/builderRemoveRestore.ts

State confirmed after entry 2026-12-09 — Abschluss bestätigt (cbc594573054)

## 2026-12-09 — Anlage und Umsetzung

### Discussed

- Der Projektverantwortliche stellt klar: der Papierkorb macht bis zum Speichern nichts im Backend, ein Mitschnitt dafür ist nicht nötig; dasselbe gilt für Feld-Einstellungen.
- Das Szenario `builderRemoveRestore` entfernt „Freeze Date“ und das Unterformular „Aliquots“, stellt „Freeze Date“ wieder her, legt Aufzählung, Bool und Datum neu an, prüft die JSON-Ansicht mit „Entfernte anzeigen“ und speichert.
- Beim Datumsfeld ist das Höchstdatum in der App derzeit abgeschaltet (`available = false` in `MaxDateSetting.tsx`); getestet wird der gesperrte Zustand.
- „Entfernte anzeigen“ ist in der JSON-Ansicht standardmäßig an; entfernte Karten tragen `data-removed="true"`.

### Decided

- Umsetzung wie beschrieben; alle zehn Systemtests laufen im Replay (Chrome, headless) grün, `tsc` und `eslint` ohne Meldung.

### Open

- Lauf gegen das echte System und Firefox.
- Test des Höchstdatums, sobald die Einstellung in der App eingeschaltet ist.

## 2026-12-09 — Abschluss bestätigt

### Discussed

- Der Projektverantwortliche bestätigt den Abschluss.

### Decided

- Status Completed, ins Archiv verschoben (Projektverantwortlicher, 2026-12-09).

### Open

- Lauf gegen das echte System und in Firefox (nicht Teil der Bestätigung).
