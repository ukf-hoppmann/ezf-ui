# TASK-095 — Builder: Baum der Vorlage und Hauptformulare

## State

- Goal/Status: Umgesetzt und geprüft (Unit- und Integrationstests, `tsc`, `eslint`, Doku); wartet auf Bestätigung durch den Owner (2026-11-04).
- Next step: Owner bestätigt; `TASK-096` hängt Feldliste und Eigenschaftsbereich in `FormEditorPanel`.
- Open:
  - Das letzte aktive Hauptformular lässt sich nicht entfernen; das ist meine Annahme, die Spec sagt dazu nichts (2026-11-04)
- Decided:
  - Eigener Baum `FormTree` auf `SimpleTreeView`; Knoten aus `buildFormTree` (aktive Hauptformulare, darunter die Unterformulare ihrer aktiven Subformular-Felder, benannt wie das Feld) (2026-11-04)
  - Auswahl über `form` in der Adresse (`useFormSelection`); ohne gültigen Wert das erste Hauptformular; Wechsel als neuer Verlaufseintrag über `useNavigateUnguarded`, ohne Rückfrage (2026-11-04)
  - Der Baum startet aufgeklappt; nur was der Nutzer zuklappt, bleibt zu, damit neue Formulare sichtbar sind (2026-11-04)
  - Nach abgelehntem Speichern markiert der Baum Formulare mit eigenem Problem, mit Problem im Subformular-Feld oder in einem Feld sowie deren Eltern (`markedForms`, `data-problem`) (2026-11-04)
  - Ein Unterformular hat kein Label-Feld, ein Hinweis erklärt es; „Formular entfernen“ gibt es nur für Hauptformulare (2026-11-04)
  - Ein neues Formular wird ans Ende gehängt und sofort gewählt (2026-11-04)
- References: Spec STORY-017 (Abschnitt 7); `src/plugins/process-builder/FormTree.tsx`, `FormEditorPanel.tsx`, `useFormSelection.ts`, `model/formTree.ts`; Tests `tests/implementation/unit/plugins/process-builder/model/formTree.test.ts`, `tests/implementation/integration/app/plugins/processBuilderTree.test.tsx`

State confirmed after entry 2026-11-04 — Umsetzung und Entscheidungen (f7fa2bffbd34)

## 2026-11-04 — Umsetzung und Entscheidungen

### Discussed

- Ob der Baum den Prozess-Baum des ProcessManagers mitbenutzt: nein, die Spec verlangt einen eigenen Baum, weil der Builder später Ablageziele braucht (`STORY-018`).
- Ob das letzte Hauptformular entfernt werden darf: Eine Vorlage ohne Formular ist nicht sinnvoll, die Spec schweigt. Ich habe den Knopf für das letzte aktive Hauptformular deaktiviert; das ist leicht zurückzunehmen.
- Welche Knoten bei einem Problem markiert werden: auch die Eltern, damit ein zugeklappter Zweig den Fehler zeigt.

### Decided

- Siehe Kopf.
- Tests: Baum, Auswahl und Markierungen (reine Funktionen) wurden vor dem Code geschrieben; die Integrationstests der Oberfläche sind vor den Komponenten entstanden, aber nicht einzeln rot gelaufen. Eine absichtliche Störung (Markierung aus) wurde von zwei Tests erkannt.

### Open

- Siehe Kopf.
