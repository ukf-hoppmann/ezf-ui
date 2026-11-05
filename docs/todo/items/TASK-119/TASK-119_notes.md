# TASK-119 — Navigation umsortieren: Übersicht (core) und Prozesse (process-manager)

## State

- Goal/Status: 2026-11-05 §1–§4 umgesetzt und committed im Worktree; alle Tests, Typprüfung und Lint grün.
- Next step: 2026-11-05 Sichtprüfung durch den Owner oder direkt in `modularRefactor` zurückführen.
- Open:
  - 2026-11-05 Browserprüfung im eingebauten Browser scheitert am lokalen Zertifikat.
- Decided:
  - 2026-11-05 Plan mit fünf Abschnitten freigegeben.
- References: 2026-11-05 STORY-021 (Entscheidungen), Branch `worktree-TASK-119-navigation`.

State confirmed after entry 2026-11-05 — Umsetzung §1–§4 im Worktree (45022a912060)

## 2026-11-05 — Umsetzung §1–§4 im Worktree

### Discussed

- Plan freigegeben (2026-11-05): §1 core-Tab Übersicht, §2 Tab Prozesse von process-manager, §3 Builder als Eintrag unter Prozesse, §4 Patienten in die Übersicht, §5 Gesamtprüfung. Umgesetzt im Worktree `worktree-TASK-119-navigation`, je Abschnitt ein Commit, Tests zuerst umgestellt und rot gesehen.
- Tests: App-Integrationstests, in denen `patient` aktiv ist, übergeben jetzt die echten `coreContributions` an `startPlugins` und `createAppRouter`; ohne sie gälte `patient` als fehlerhaft, weil sein Eintrag in `core.overview` hängt. Beispiel- und Layout-Tests bleiben ohne.
- Ergebnis: 2486 Tests grün, `tsc -b` und `eslint` ohne Befund. Doku nachgezogen: Schnittstellen navigation, patient, process-manager, process-builder; Zuständigkeitstabelle im Scope plugins (Einhängepunkte von patient entfallen, `process-manager.processes` neu); techdocs architecture, interfaces, configuration.
- Browserprüfung im eingebauten Browser nicht möglich: Er vertraut dem lokalen Zertifikat von `backend.et.localhost` nicht (ERR_CERT_AUTHORITY_INVALID), die App bleibt bei „Keine Verbindung zum Server“.

### Open

- Owner: Sichtprüfung im eigenen Browser vor dem Zurückführen, oder direkt zurückführen.
