# NEW-push-laden — Laden asynchron mit Meldung an die UI (Push)

## State

- Goal/Status: Angelegt, nicht begonnen; Ablauf und Ort im Backend noch zu klären (2026-12-03)
- Next step: Backend klären: Framework, Anmeldung, wo der Ereigniskanal liegt (2026-12-03)
- Open:
  - SSE oder WebSocket (2026-12-03)
  - Anmeldung: SSE im Browser sendet keine eigenen Header; geht die Anmeldung über Cookie? Ungeprüft (2026-12-03)
  - Ort im Backend: Backend-Core für den Kanal, `VariantFilter` für Ladejob und gemerktes Ergebnis (Annahme, ungeprüft) (2026-12-03)
  - Ein Übergang, in dem die UI beide Antworten von `loadSnvData` versteht, hält den Umbau klein (2026-12-03)
- Decided:
  - Das Laden ist asynchron, ein Ereignis sagt nur „Stand geändert“, die UI holt `getSnvState` neu; das Backend bleibt die einzige Quelle (2026-12-03)
- References: `STORY-026` (blockierendes Laden, Task `NEW-md-api`), `STORY-027` (Backend-Änderungen)

State confirmed after entry 2026-12-03 — Anlage der Story (68460d903650)

## 2026-12-03 — Anlage der Story

### Discussed

- Anlass: Heute blockiert `loadSnvData`, bis das Backend fertig ist. Ein Tab, der mitten im Laden neu lädt oder neu geöffnet wird, sieht nur `loading: true` und erfährt das Ende erst beim nächsten Abruf (Start oder Fokus).
- Ablauf nach dem Wunsch des Owners: UI sendet „bitte laden“, das Backend antwortet „angenommen“ und lädt; ein anderer Tab fragt den Stand und bekommt „lädt“; ist das Backend fertig, meldet es das an die UI.
- Der Umbau ist kein Entweder-oder zum blockierenden Laden: Die UI liest den Stand immer aus `getSnvState`, es ändert sich nur der Auslöser des Neuholens.

### Decided

- Eigene Story statt Teil von `STORY-026`; diese baut zuerst mit dem blockierenden Laden (2026-12-03).
- Unter `EPIC-005`, nicht erforderlich für das Elternteil (Vorschlag, vom Owner bestätigt; 2026-12-03).

### Open

- SSE oder WebSocket (2026-12-03)
- Anmeldung: SSE im Browser sendet keine eigenen Header; geht die Anmeldung über Cookie? Ungeprüft (2026-12-03)
- Ort im Backend: Backend-Core für den Kanal, `VariantFilter` für Ladejob und gemerktes Ergebnis (Annahme, ungeprüft) (2026-12-03)
- Ein Übergang, in dem die UI beide Antworten von `loadSnvData` versteht, hält den Umbau klein (2026-12-03)
