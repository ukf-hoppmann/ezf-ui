# TASK-152 — molecular-data: Paper je Patient und Laden mit gewählter Analyse

## State

- Goal/Status: Umgesetzt und geprüft (Paper, Spaltenliste, Laden mit `selections`, Entfernen der alten Ansicht, Doku); wartet auf Bestätigung (2026-12-10)
- Next step: Bestätigung durch den Owner; Ansicht im Browser gegen das echte Backend ansehen (2026-12-10)
- Open:
  - Die Namen `analysis_not_of_patient` und `analysis_without_snv_data` sind ein Vorschlag aus Backend `TASK-050` (Konstante `analysisErrorCodes`) (2026-12-10)
  - Auslegungen, wo die Spec schweigt (siehe Eintrag), warten auf Gefallen des Owners (2026-12-10)
- Decided:
  - Umsetzung nach dem freigegebenen Plan in vier Abschnitten (2026-12-10)
  - `requestErrorCode` im Core als öffentliche Funktion; Plugins prüfen den Code nur damit (2026-12-10)
  - `PatientPapers` ist rein darstellend, `usePatientPapersView` verbindet Stand, Entwurf, Analysen und Laden (2026-12-10)
- References: Spec STORY-035_spec.md; `STORY-035`, `TASK-151`, `TASK-150`

State confirmed after entry 2026-12-10 — Umsetzung (cee27de2cde1)

## 2026-12-10 — Umsetzung

### Discussed

Auslegungen, wo die Spec schweigt:

- Spaltenliste: je Spalte `id`, `headerKey`, `group` (`identity`, `details`, `actions`), `width`, `render`. Fragt ein Paper noch oder ist die Abfrage fehlgeschlagen, ersetzt `LoadingState` nur die `details`-Spalten; Patient, Status und Entfernen bleiben.
- „Nicht ladbar“ steht, sobald die Analysen bekannt sind und die gewählte nicht ladbar ist (nicht nur bei neuen Patienten); „Wird entfernt“ geht vor. „Wird geladen“ geht allen vor.
- Wählt man in einem geladenen Paper die geladene Analyse wieder, wird die Wahl aus dem Entwurf genommen (Reset), damit er nur Abweichungen hält.
- `AnalysesEntry` „failed“ trägt jetzt den Fehler (`error`), damit die Ansicht ihn einmal je Fehler über den Core melden kann; ein erneuter Fehlschlag nach „Erneut versuchen“ gibt eine neue Meldung.
- `usePatientAnalyses` fragt beim Anlegen eines Abos immer neu ab (`forceRefetch`), damit „beim Hinzufügen neu abfragen“ auch gegen den Cache gilt.
- Fehler von `getSnvState`: ein Banner je Fehler (wie zuvor im `LoadedStatePanel`), Platzhalter mit „Erneut versuchen“ (`loadedStateRetry`).
- Die Texte `select.*`, `outcome.*`, `warning.analysis` und die Zustandstexte des alten Panels sind entfernt; `analyses.failed` (Text für den Banner bei Abfragefehlern ohne Meldung des Backends) und `papers.*` sind neu.
- Überschneidung mit `TASK-150`: Die temporäre Warnung ist weg, `warningBanners` kennt nur noch `GENERAL_ANNOTATION_MISMATCH` und `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`. Die Spec von `TASK-150` ist entsprechend angepasst; sonst bleibt dort nichts offen (Teil B ändert nur die Auswertung von `display_handling`).

### Decided

- Wie oben beschrieben.

### Open

- Ob die Auslegungen gewünscht sind (Owner).
- Endgültige Namen der beiden Analyse-Fehlercodes (Backend `TASK-050`).
