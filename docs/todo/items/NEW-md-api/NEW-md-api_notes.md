# NEW-md-api — molecular-data: API zum Laden und für den geladenen Stand

## State

- Goal/Status: Geplant, Spec übernommen aus `STORY-026`; baut gegen den echten Endpunkt `getSnvState` des Backends 0.13.1 (2026-12-03)
- Next step: Umsetzung planen; abhängig von `NEW-md-rahmen` und `NEW-store-fokus` (2026-12-03)
- Open:
  - Das blockierende Laden wird durch eine geplante Story „Laden asynchron mit Meldung an die UI“ eventuell ersetzt (2026-12-03)
- Decided:
  - Endpunkte relativ zu `api.url`: `loadSnvData` und `getSnvState`; `filterSnvData` und `getSnvTable` gehören zu `STORY-025` (2026-11-24)
  - Der Stand kommt nur aus dem Backend, keine Kopie im Store, kein Browser-Speicher (2026-11-24)
  - `getSnvState` ersetzt den früheren Mock; `useLoadedState` liefert auch `loading` und den angewendeten Filter (2026-11-30)
  - Nach einem erfolgreichen `loadSnvData` wird der Stand neu geholt (Tag-Invalidierung) (2026-11-30)
  - Das Lesen des Stands erneuert die Zeitgeber des Backends; die UI fragt deshalb nur, solange der Daten-Tab aktiv ist (2026-11-30)
- References: Spec `NEW-md-api_spec.md`; Story `STORY-026`; `STORY-027`; Backend-Interface `snv-load.md`

State confirmed after entry 2026-12-03 — Übernahme aus STORY-026 (d5c1a4a51bde)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Wichtig für später: Heute blockiert `loadSnvData` bis zum Ende. Ein Tab, der mitten im Laden neu lädt, sieht `loading: true` und erfährt das Ende erst beim nächsten Abruf. Der Owner möchte das Laden asynchron mit einer Meldung an die UI; das ist als eigene Story vorgesehen.

### Decided

- Diese Task baut zunächst mit dem blockierenden Laden; der Umbau ändert nur den Auslöser des Neuholens.

### Open

- Siehe Kopf.
