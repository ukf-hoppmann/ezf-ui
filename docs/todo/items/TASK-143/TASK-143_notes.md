# TASK-143 — Core-Dialog: konfigurierbare Knöpfe und Höhe

## State

- Goal/Status: 2026-12-09 Umgesetzt (§1–§5 des Plans), Abnahme geprüft; wartet auf Bestätigung des Owners.
- Next step: 2026-12-09 Owner bestätigt den Task; danach `TASK-144` (Builder-Ansicht) auf dieser Grundlage.
- Open:
  - Keine (2026-12-09)
- Decided:
  - Kein neuer Dialogtyp: `confirm` und `confirmWithBody` bekommen optional konfigurierbare Knöpfe (`actions`) und eine Höhe (`height`); ohne Angabe das heutige Verhalten (2026-12-09)
  - Je Knopf: Text, Aussehen, Seite, ob er schließt, mit welchem Ergebnis, optionaler Handler mit den aktuellen Daten des Inhalts (2026-12-09)
  - Das Ergebnis von `confirmWithBody` nennt zusätzlich den Knopf, der geschlossen hat; `confirm` liefert weiter nur `boolean` (2026-12-09)
  - `alert` bleibt unverändert (2026-12-09)
  - Eine ungültige Knopfliste wird abgelehnt und geloggt, über die zentrale Erfassung unbehandelter Fehler (einmal je Fehlerobjekt); die Dialoge importieren kein Logging (2026-12-09)
  - Escape und Klick daneben schließen Bestätigungen weiterhin nicht (2026-12-09)
  - `confirmWithBody` ohne `actions` liefert `action: "confirm"` bzw. `"cancel"`; drei bestehende Tests wurden dafür um `action` ergänzt (Owner, Option 1, 2026-12-09)
- References: Plan `docs/development/plans/TASK-143_plan.md`; Spec TASK-143_spec.md; Notizen von STORY-034 (Eintrag „Erweiterung des Core-Modals“); `docs/development/architecture/core.md` (Dialoge); `docs/development/interfaces/core/modals.md`

State confirmed after entry 2026-12-09 — Umsetzung (348699871056)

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

## 2026-12-09 — Ungültige Knopfliste loggen

### Discussed

- Der Owner verlangt, dass eine ungültige Knopfliste geloggt wird; der Plan sah nur die Ablehnung des Aufrufs vor.
- Wege: (1) Logging direkt in `createModals` – widerspricht „Dialoge wissen nichts vom Logging“ und erzeugt einen Importzyklus (`errors` nutzt `modals`); (2) derselbe Fehler zusätzlich als unbehandelte Ablehnung an die globale Erfassung – loggt und zeigt einen Hinweis, `unhandledErrors.report` meldet ein Fehlerobjekt nur einmal; (3) nur ablehnen und dem Aufrufer das Loggen überlassen – nicht garantiert. Gewählt: (2), wie schon für Fehler im Knopf-Handler.

### Decided

- Ablehnen und über die zentrale Erfassung loggen (Owner verlangt Loggen; Weg 2 von Claude gewählt, entspricht dem Handler-Fall). Spec (Verhalten, Abnahme 5) und Plan (§2) angepasst; Plan vom Owner zur Umsetzung freigegeben.

## 2026-12-09 — Umsetzung

### Discussed

- Beim Bauen von §3 schlugen drei bestehende Tests in `ConfirmModal.test.tsx` fehl: Sie erwarten bei `confirmWithBody` ohne `actions` genau `{ confirmed, data }`, die Spec verlangt aber `action: "confirm"` bzw. `"cancel"`. Das ist der Stopp-Punkt „bestehender Test müsste geändert werden“ aus §3 des Plans. Wege: (1) Spec behalten und in den drei Tests nur `action` ergänzen (Empfehlung; Ergebnis immer gleich gebaut); (2) Spec ändern, `action` ohne `actions` weglassen (bestehende Tests bleiben, Ergebnis je Aufruf anders gebaut).
- Der Owner wählte Weg 1.
- Prüfung des Standes: `npm test` (230 Dateien, 2808 Tests, 16 übersprungen), `npm run lint` und `npm run build` sind grün. Zwei Integrationstests (`processBuilderFields`, `processManagerProcesses`) schlugen in einem Lauf mit zwei gleichzeitigen Testläufen durch Zeitüberschreitung fehl und sind einzeln und im Einzellauf grün.

### Decided

- Weg 1: Spec-Verhalten bleibt, drei bestehende Assertions um `action` ergänzt (Owner). Abnahme 1 der Spec lautet dadurch „bestehende Tests laufen, bis auf diese Ergänzung, unverändert“.
- Umsetzung nach Plan §1–§5; Doku (`interfaces/core/modals.md`, `techdocs/interfaces.md`) und Demo-Beispiel in `DialogDemo.tsx` nachgezogen. Der Katalog `core.md` zählt keine Felder auf und blieb unverändert.

