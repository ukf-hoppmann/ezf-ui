# TASK-094 — Builder: Vorlage laden, neu anlegen und speichern

## State

- Goal/Status: Umgesetzt und geprüft (Unit- und Integrationstests, `tsc`, `eslint`, Doku); wartet auf Bestätigung durch den Owner (2026-11-04).
- Next step: Owner bestätigt; `TASK-095` (Baum und Hauptformulare) und `TASK-096` (Feldliste) bauen auf Entwurf und Seite auf.
- Open:
  - Formen der Antworten und des Körpers sind aus dem Altcode abgeleitet und nicht gegen das echte Backend geprüft; insbesondere `child_form_id` bei neuen Subformular-Feldern (2026-11-04)
  - Ein Duplikat zweier entfernter Elemente blockiert das Speichern unsichtbar bis `STORY-020` (2026-11-04)
- Decided:
  - Eigene API `process-builder.api` mit `getTemplate` (setzt die Vorlage aus `getProcessById` und `getFormById` zusammen, Unterformulare über `child_form_id`) und `persistTemplate` (2026-11-04)
  - Beim Laden bleibt alles außer Werten und Datumsangaben erhalten, auch Unbekanntes (Regex-Muster, `child_form_id`), damit Speichern nichts verliert; `active: null` zählt als aktiv, gesendet wird ein Wahrheitswert (2026-11-04)
  - Jede geöffnete Vorlage ist eine Sitzung mit eigenem Entwurf (eigener `key`); nach dem ersten Speichern bleibt die Sitzung, nur die Adresse wechselt von `new` auf die ID. Die Seite arbeitet ohne Effekte, weil die Lint-Regel `set-state-in-effect` sie verbietet (2026-11-04)
  - `markSaved(gesendeterStand)` nimmt den gesendeten Stand als gespeichert; Änderungen während der Anfrage bleiben ungespeichert (2026-11-04)
  - „Neu“ auf einer schon neuen Vorlage ändert die Adresse nicht, der Core kann nicht fragen; die Seite fragt selbst (`modals.confirm`). Dieselbe Vorlage erneut zu öffnen ändert die Adresse nicht und fragt nicht (2026-11-04)
  - Die Seite zeigt vorerst Name der Vorlage und Label des ersten Hauptformulars (`FormLabelField`), damit eine neue Vorlage gespeichert werden kann; `TASK-095` hängt dieselbe Komponente an das gewählte Formular (2026-11-04)
  - `process-manager` bekommt `invalidateTemplateList()` in seiner öffentlichen API; das Neuladen seiner Vorlagenliste ist die kleine Erweiterung aus der Spec (2026-11-04)
  - Kommunikationsfehler laufen über `useReportError`, fachliche Ablehnung über `modals.alert`, Prüffehler über Warn-Banner und Markierung am Feld (Spec 6.1) (2026-11-04)
- References: Spec STORY-017 (Abschnitte 6 und 6.1); `src/plugins/process-builder/`; Tests `tests/implementation/unit/plugins/process-builder/`, `tests/implementation/integration/app/plugins/processBuilderEditor.test.tsx`

State confirmed after entry 2026-11-04 — Umsetzung und Entscheidungen (8e0389467699)

## 2026-11-04 — Umsetzung und Entscheidungen

### Discussed

- Wie die Seite eine Vorlage öffnet, ohne `setState` im Effekt: Zustand „geöffnete Vorlage“ per Effekt aus der Adresse ableiten (von der Lint-Regel verboten) oder jede Vorlage als eigene Komponente mit eigenem `key`. Gewählt: Sitzungskomponenten, mit einer Zuordnung `gespeicherte ID → Schlüssel der neuen Sitzung`, damit der Entwurf nach dem ersten Speichern bleibt.
- Wie eine neue Vorlage ohne Baum gespeichert werden kann: Ihr erstes Hauptformular hat ein leeres Label und ist damit ungültig. `FormLabelField` löst das ohne Wegwerf-Code.
- Was beim Speichern verloren gehen könnte: Felder, die der Editor noch nicht kennt (Regex, `child_form_id`).

### Decided

- Siehe Kopf.
- Tests: Wire-Format und Entwurf wurden vor dem Code geschrieben; die Integrationstests der Seite entstanden nach der Seite. Zwei absichtliche Störungen (Prüfung übergangen, Neuladen der Vorlagenliste entfernt) wurden von den Tests erkannt.

### Open

- Siehe Kopf.
