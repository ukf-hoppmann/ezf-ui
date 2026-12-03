# NEW-store-fokus — Core: Store holt Daten beim Zurückkehren in den Tab neu

## State

- Goal/Status: Geplant, Spec übernommen aus `STORY-026`; noch nicht begonnen (2026-12-03)
- Next step: Entwurf: ob Fokus-Neuladen je Abfrage eingeschaltet wird (2026-12-03)
- Open:
  - Ob jede Abfrage bei Fokus neu lädt oder nur die, die es einschalten (2026-12-03)
- Decided:
  - Der Core braucht `setupListeners` für den Store; das ist eine Erweiterung von `core` (`createAppStore`, Interface-Doku `store.md`), keine Lösung im Plugin (Regel 2.1 von `core.md`) (2026-11-30)
  - Bestehende Abfragen verhalten sich unverändert, solange sie das nicht einschalten (2026-12-03)
  - Der fachliche Zustand von `molecular-data` kommt nur aus dem Backend; die UI holt ihn beim Start und beim Zurückkehren in den Tab (2026-11-24)
- References: Spec `NEW-store-fokus_spec.md`; Story `STORY-026`; Scope `core.md` (Zeile „Store“)

State confirmed after entry 2026-12-03 — Übernahme aus STORY-026 (db1945a4b3bf)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Grund: Der Stand des Backends soll in allen Tabs gleich sein; ein Tab, der wieder in den Vordergrund kommt, holt den Stand neu.

### Decided

- Aus `STORY-026` übernommen: Erweiterung im Core, nicht im Plugin.

### Open

- Siehe Kopf (Einschalten je Abfrage).
