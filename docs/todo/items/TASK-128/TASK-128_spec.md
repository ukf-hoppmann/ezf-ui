# TASK-128 — Spec: molecular-data: API zum Laden und für den geladenen Stand

Übernommen aus der Spec von `STORY-026` (Stand 2026-12-03); dort stehen Ziel,
Abgrenzung, die gemeinsamen Regeln und die Abnahme der Story. Ab jetzt wird
hier weiterbesprochen. Architektur-Scope:
`docs/development/architecture/plugins/molecular-data.md`.

## Ziel

Die eigene API des Plugins und die öffentliche Schnittstelle `useLoadedState()`.
Der Stand kommt nur aus dem Backend (Regel 4 des Scopes; gemeinsame Regeln in
der Story-Spec, Abschnitt „Zustand und Tabs“).

Endpunkte relativ zu `api.url` (wie `getPatientList`), auf
`createPluginApi("molecular-data", …)`:

| Zweck | Endpunkt | Anfrage | Antwort |
|---|---|---|---|
| Laden | `POST loadSnvData` | `{ "patient_ids": [<uuid>, …] }`, nicht leer, ohne Doppelte | `SnvLoadResponse`: `status` (`loaded`/`not_loaded`), `load_id`, `generation`, `patients` (`{patient_id, analysis_id}`), `variant_count`, `annotation_names`, `duration_ms`, `warnings` (`{code, patient_id, analysis_id, message}`) |
| Aktueller Stand | `GET getSnvState` | — | immer `200` (außer `403`): `status` (`none`/`loaded`), `loading` (immer vorhanden); bei `loaded` zusätzlich `load_id`, `generation`, `patients` (`{patient_id, analysis_id}`), `variant_count`, `annotation_names`, `loaded_at`, `warnings` (wie beim Laden), `filter` (`null` oder `{settings, kept_variant_count, applied_at}`) |

- Typen der Antworten in `types.ts`; die Feldnamen folgen dem Backend.
  `patient_id` und `analysis_id` einer Warnung sind optional (`null`), wenn
  die Warnung zum ganzen Ladevorgang gehört.
- **Aktueller Stand:** Query `getSnvState` auf den echten Endpunkt, ohne
  Mock. `status: none` heißt „nichts geladen“ oder abgelaufen; ein erstes
  Laden, das noch läuft, ist `none` mit `loading: true`. Bei einem Nachladen
  bleibt der alte Stand `loaded` mit `loading: true`. Das Lesen erneuert die
  Zeitgeber des Backends (Sitzung, `raw`, `state`); die UI fragt deshalb nur,
  solange eine Seite des Bereichs „Genetics“ den Stand anzeigt (eine
  Komponente `useLoadedState()` eingebunden hat). Es gibt kein eigenes
  Polling. Verlässt man den Bereich, endet die Abfrage, und der Speicher des
  Backends kann ablaufen; beim Zurückkehren wird frisch gefragt.
- `filter` im Stand gehört `STORY-025` (die Filtermaske füllt sich daraus);
  `STORY-026` reicht es nur über die API durch.
- Nach einem erfolgreichen `loadSnvData` wird `getSnvState` neu geholt
  (Tag-Invalidierung).
- Öffentliche API für Features und abhängige Plugins: `useLoadedState()`
  (geladene Patienten, Generation, Annotationsnamen, `variant_count`,
  `loading`, angewendeter Filter). Wie `process-manager` seine Bausteine anbietet; Zusatz, nicht
  Zweck des Plugins.
- **Rückgabe von `useLoadedState()`:** vier Zustände über `status`:
  `pending` (die Abfrage läuft zum ersten Mal), `error` (die Abfrage ist
  fehlgeschlagen, z. B. `403` oder kein Netz; mit dem abgefangenen Fehler
  `error` und einer Funktion `retry`, damit die Seite ihn nach Regel 4.3 von
  `core.md` melden und neu laden lassen kann; der Text des Backends wird nicht
  gedeutet, Regel 2.4 des Scopes), `none` (nichts geladen oder abgelaufen,
  mit `loading`) und `loaded` (mit `patients`, `generation`,
  `annotation_names`, `variant_count`, `loading`, `warnings` und `filter`; die
  Feldnamen folgen dem Backend wie bei `Patient`). Ein Fehler wird nie als
  „nichts geladen“ gezeigt, auch nicht, wenn schon ein Stand bekannt war: ein
  fehlgeschlagenes Neuholen ergibt `error`. Solange ein Neuholen nur läuft
  (Nachladen, Fokus), bleibt der letzte Stand sichtbar, es geht nicht zurück
  auf `pending`. Der Hook schaltet `refetchOnFocus` für `getSnvState` ein
  (`TASK-125`).
- Nach einer beliebigen erfolgreichen Antwort von `loadSnvData` (auch
  `not_loaded`) wird `getSnvState` neu geholt, weil auch dann `loading` und
  Warnungen anders sein können. Die Liste der Patienten (nicht leer, ohne
  Doppelte) stellt der Aufrufer sicher (`TASK-129`); die API reicht sie
  unverändert weiter.

## Spätere Änderung

- Heute blockiert `loadSnvData`, bis das Backend fertig ist. Die geplante
  Story „Laden asynchron mit Meldung an die UI“ ändert Antwort und Auslöser
  des Neuholens; die Abfrage `getSnvState` und `useLoadedState` bleiben, die
  Typen werden dann angepasst.

## Tests

- Unit: Abbildung der Antworten (auch `status: none`, `loading`, Warnungen
  ohne Patient).

