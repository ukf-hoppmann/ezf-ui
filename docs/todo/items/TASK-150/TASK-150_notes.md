# TASK-150 — Plugins auf den neuen Fehlervertrag umstellen: Speichern ohne 200-Ablehnung, Warnungen mit Anzeigeart

## State

- Goal/Status: Angelegt; Spec steht, Umsetzungsplan noch nicht erstellt (2026-12-10)
- Next step: Umsetzungsplan nach der Spec erstellen und dem Owner vorlegen (2026-12-10)
- Open:
  - Keine (2026-12-10)
- Decided:
  - Ein Task für alle UI-Änderungen der Plugins (2026-12-10)
  - Keine Backend-Änderung: Warnungen mit `display_handling` werden danach angezeigt, ohne bleibt der Weg nach Code (2026-12-10)
  - `TEMPORARY_ANALYSIS_AUTO_SELECTION` bleibt wie es ist; fällt mit dem nächsten Umbau weg (2026-12-10)
- References: Spec TASK-150_spec.md; `STORY-029`, `TASK-149`

State confirmed after entry 2026-12-10 — Anlage (c440bbcbdeca)

## 2026-12-10 — Anlage

### Discussed

- Befund: process-manager (`persistForm`) und process-builder (`persistProcessTemplate`) lesen eine Ablehnung noch als 200 mit Body. Das Backend (ProcessTracker, `persistence.rs`) antwortet bei Erfolg mit 204 und bei Ablehnung mit `PluginEndpointError`; der Zweig ist tot, Ablehnungen laufen schon über `reportRequestError`.
- `molecular-data`: Fehler des Ladens laufen schon über `reportRequestError`. Warnungen kommen in der erfolgreichen Antwort (`warnings: [{ code, patient_id, analysis_id, message }]`) ohne `display_handling` und werden nach Code behandelt.
- Vorschlag waren drei Punkte: Task für Speichern, Backend-Wunsch für Warnungen mit Anzeigeart, Task für Warnungen nach Backend-Wunsch.

### Decided

- Alles, was die UI betrifft, in einem Task (Owner, 2026-12-10).
- Kein Backend-Wunsch: Das Backend liefert die Zusatzinfo oder nicht; ob es Warnungen nutzt, ist seine Sache. Die UI kann beides (Owner, 2026-12-10).
- Die temporäre Warnung zur Analyseauswahl bleibt unverändert; sie fällt mit dem nächsten Umbau weg (Owner, 2026-12-10).
