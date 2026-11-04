# STORY-017 — Builder: Vorlagen anlegen, öffnen, bearbeiten und speichern

## State

- Goal/Status: `TASK-091` bis `TASK-094` sind abgeschlossen, `TASK-095` wartet auf Bestätigung, `TASK-096` (Feldliste und Eigenschaften) steht aus (2026-11-04).
- Next step: `TASK-096` in `FormEditorPanel`; danach Techdocs prüfen (Abnahme 3) und die Abnahme der Spec durchgehen.
- Open:
  - Abgleich der Formen von Antworten und Körper mit dem echten Backend (2026-11-04)
  - Ein Duplikat zweier entfernter Elemente blockiert das Speichern unsichtbar bis `STORY-020` (2026-11-04)
- Decided:
  - Jede geöffnete Vorlage ist eine Sitzung mit eigenem Entwurf (`TemplateDraftProvider`); die Seite arbeitet ohne Effekte, weil die Lint-Regel `set-state-in-effect` sie verbietet (2026-11-04)
  - Der Entwurf bietet alle Funktionen aus `model/edit.ts` als Aktionen gleichen Namens an; neue Änderungen des Modells stehen damit automatisch bereit (2026-11-04)
  - `FormLabelField` und `LabelTextField` sind die Eingabefelder für Labels mit gesperrtem Trenner; `TASK-096` nutzt `LabelTextField` für Feld-Labels (2026-11-04)
  - Gemeinsamer Testhelfer `tests/helpers/processBuilderHost.tsx` startet die App mit dem Builder auf einem Fake-Backend, das die Vorlage `t1` kennt (2026-11-04)
- References: Specs `STORY-017_spec.md`; Notizen `TASK-091` bis `TASK-095`

State confirmed after entry 2026-11-04 — Gemeinsame Entscheidungen der ersten Tasks (09c07a65583d)

## 2026-11-04 — Gemeinsame Entscheidungen der ersten Tasks

### Discussed

- Wie der Entwurf und die Seite zusammenspielen, ohne Effekte: eine Komponente je geöffneter Vorlage mit eigenem `key`; nach dem ersten Speichern bleibt der Schlüssel der neuen Sitzung, nur die Adresse wechselt.
- Wiederverwendung: Name und Labels brauchen dieselbe Eingabe mit gesperrtem Trenner.

### Decided

- Siehe Kopf.

### Open

- Siehe Kopf.
