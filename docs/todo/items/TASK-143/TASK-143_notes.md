# TASK-143 — Core-Dialog: konfigurierbare Knöpfe und Höhe

## State

- Goal/Status: 2026-12-09 Spezifiziert, nicht begonnen.
- Next step: 2026-12-09 Umsetzung in einer neuen Sitzung nach `docs/development/plans/TASK-143_plan.md`.
- Open:
  - Keine (2026-12-09)
- Decided:
  - Kein neuer Dialogtyp: `confirm` und `confirmWithBody` bekommen optional konfigurierbare Knöpfe (`actions`) und eine Höhe (`height`); ohne Angabe das heutige Verhalten (2026-12-09)
  - Je Knopf: Text, Aussehen, Seite, ob er schließt, mit welchem Ergebnis, optionaler Handler mit den aktuellen Daten des Inhalts (2026-12-09)
  - Das Ergebnis von `confirmWithBody` nennt zusätzlich den Knopf, der geschlossen hat; `confirm` liefert weiter nur `boolean` (2026-12-09)
  - `alert` bleibt unverändert (2026-12-09)
  - Escape und Klick daneben schließen Bestätigungen weiterhin nicht (2026-12-09)
- References: Plan `docs/development/plans/TASK-143_plan.md`; Spec TASK-143_spec.md; Notizen von STORY-034 (Eintrag „Erweiterung des Core-Modals“); `docs/development/architecture/core.md` (Dialoge); `docs/development/interfaces/core/modals.md`

State confirmed after entry 2026-12-09 — Umsetzungsplan (0b74737213b5)

## 2026-12-09 — Übernahme aus STORY-034

### Discussed

- Die Story brauchte für die JSON-Ansicht einen Dialog nur mit „Schließen“ und „Kopieren“ und mit voller Höhe; `confirmWithBody` hatte feste Knöpfe „Abbrechen“/„Bestätigen“. Wege: Core erweitern, Knöpfe umbenennen, eigener Dialog im Plugin. Der Owner wählte die Erweiterung (Begründung und Alternativen in den Notizen von STORY-034).
- Der Owner schlug vor, statt eines neuen Dialogs die Knöpfe und die Größe konfigurierbar zu machen, mit Standard gleich heutigem Verhalten; so sind auch mehrere Knöpfe mit eigener Funktion möglich. Die Architektur sieht die Erweiterung von `modals` vor.

### Decided

- Entwurf wie im Head; vom Owner bestätigt, als eigener Task vor der Ansicht.

## 2026-12-09 — Umsetzungsplan

### Discussed

- Der Owner ließ den Plan jetzt schreiben; die Umsetzung folgt in einer neuen Sitzung. Der Plan liegt wie die früheren unter `docs/development/plans/`.
- Im Plan festgelegt, wo die Spec Spielraum ließ: reine Funktionen `checkActions`/`resolveActions` in `modals/actions.ts`; ungültige Knopflisten lehnen das `Promise` beim Einreihen ab; ein Fehler im Handler wird als unbehandelte Ablehnung an die globale Erfassung weitergegeben; Demo-Beispiel kommt dazu.

### Decided

- Plan geschrieben (Owner-Auftrag); Freigabe durch den Owner steht aus.
