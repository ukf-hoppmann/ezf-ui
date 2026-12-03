# TASK-125 — Core: Store holt Daten beim Zurückkehren in den Tab neu

## State

- Goal/Status: Geplant, Spec aktuell; Entwurf entschieden, noch nicht begonnen (2026-12-03)
- Next step: Umsetzung planen: `setupListeners` in `createAppStore`, Doku `store.md`, Unit-Tests (2026-12-03)
- Open:
  - Keine offenen Fragen (2026-12-03)
- Decided:
  - Der Core braucht `setupListeners` für den Store; das ist eine Erweiterung von `core` (`createAppStore`, Interface-Doku `store.md`), keine Lösung im Plugin (Regel 2.1 von `core.md`) (2026-11-30)
  - Fokus-Neuladen wird je Abfrage eingeschaltet (`refetchOnFocus` je Endpunkt oder Abfrage), nicht global (2026-12-03)
  - Bestehende Abfragen verhalten sich unverändert, solange sie das nicht einschalten (2026-12-03)
  - Der fachliche Zustand von `molecular-data` kommt nur aus dem Backend; die UI holt ihn beim Start und beim Zurückkehren in den Tab (2026-11-24)
- References: Spec `TASK-125_spec.md`; Story `STORY-026`; Scope `core.md` (Zeile „Store“)

State confirmed after entry 2026-12-03 — Fokus-Neuladen je Abfrage (c817f1c34672)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Grund: Der Stand des Backends soll in allen Tabs gleich sein; ein Tab, der wieder in den Vordergrund kommt, holt den Stand neu.

### Decided

- Aus `STORY-026` übernommen: Erweiterung im Core, nicht im Plugin.

### Open

- Siehe Kopf (Einschalten je Abfrage).

## 2026-12-03 — Fokus-Neuladen je Abfrage

### Discussed

- Frage: Lädt jede Abfrage bei Fokus neu (globales `refetchOnFocus`) oder nur die, die es einschalten?
- Global: einfacher, ändert aber das Verhalten bestehender Abfragen; widerspricht der Vorgabe der Story.
- Je Abfrage: bestehende Abfragen bleiben unverändert; `molecular-data` schaltet es für seine Abfragen ein.

### Decided

- Je Abfrage einschalten (Entscheidung des Besitzers). Der Core ruft `setupListeners` auf, schaltet aber kein globales `refetchOnFocus` ein.

### Open

- Open from 2026-12-03 (Übernahme aus STORY-026: Einschalten je Abfrage oder global) resolved: je Abfrage.
- Keine offenen Fragen.
