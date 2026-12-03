# TASK-125 — Core: Store holt Daten beim Zurückkehren in den Tab neu

## State

- Goal/Status: Abgeschlossen; vom Besitzer bestätigt (2026-12-03)
- Next step: Keiner; die Verankerung in den Docs läuft in `NEW-refetch-docs` (2026-12-03)
- Open:
  - Keine offenen Fragen (2026-12-03)
- Decided:
  - Der Core braucht `setupListeners` für den Store; das ist eine Erweiterung von `core` (`createAppStore`, Interface-Doku `store.md`), keine Lösung im Plugin (Regel 2.1 von `core.md`) (2026-11-30)
  - Fokus-Neuladen wird je Abfrage eingeschaltet (`refetchOnFocus` je Endpunkt oder Abfrage), nicht global (2026-12-03)
  - `createAppStore` ruft `setupListeners` auf und gibt die Abmelde-Funktion nicht heraus; es hört nur der zuletzt gebaute Store, weil RTK Query nur einen Store je Modul zulässt (2026-12-03)
  - Bestehende Abfragen verhalten sich unverändert, solange sie das nicht einschalten (2026-12-03)
  - Der fachliche Zustand von `molecular-data` kommt nur aus dem Backend; die UI holt ihn beim Start und beim Zurückkehren in den Tab (2026-11-24)
- References: Spec `TASK-125_spec.md`; Story `STORY-026`; Scope `core.md` (Zeile „Store“)

State confirmed after entry 2026-12-03 — Bestätigung und Verankerung in den Entwicklungs-Docs (3eb6681fc4f4)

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

## 2026-12-03 — Umsetzung

### Discussed

- Test zuerst: Eine Abfrage mit `subscriptionOptions: { refetchOnFocus: true }` lädt nach einem `focus`-Ereignis neu, eine ohne die Option nicht. Der erste Test schlug aus dem erwarteten Grund fehl.
- Beim Umsetzen zeigte sich: RTK Query hängt die Listener nur einmal je Modul an (`initialized`); ein zweiter Store bekäme keine. Im Betrieb wird nur ein Store gebaut, in Tests mehrere.

### Decided

- `createAppStore` löst die Listener des vorigen Stores, bevor es die eigenen einrichtet; es hört nur der neueste Store. Die Abmelde-Funktion wird nicht herausgegeben.
- `createPluginApi` bleibt unverändert; es gibt je Endpunkt keine Option in RTK Query, je Abfrage genügt (Hook-Option oder `subscriptionOptions`).
- Doku angepasst: `store.md`, Techdocs `architecture.md` und `interfaces.md`.

### Open

- Keine.

## 2026-12-03 — Bestätigung und Verankerung in den Entwicklungs-Docs

### Discussed

- Der Besitzer hat den Task bestätigt (`Completed`).
- Frage des Besitzers: Ist `refetchOnFocus` so in den Entwicklungs-Docs verankert, dass es künftig angewandt wird? Stand: `store.md` beschreibt es (Behavior), die Zeile „Store“ in `core.md` nennt es. Es fehlt aber ein Eintrag unter „Required on use“ (`refetchOnFocus` → `store.md`), und `connection.md` (wo Plugins ihre Abfragen schreiben) erwähnt es nicht. Die Regel selbst, wann ein Plugin es einschalten soll, steht nirgends.

### Decided

- Besitzer bestätigt `TASK-125`.

### Open

- Verankerung in `core.md` (Architekturregel, braucht die Zustimmung des Besitzers) und `connection.md`; Vorschlag steht in der Antwort an den Besitzer.

Open from 2026-12-03 (Verankerung in den Entwicklungs-Docs) resolved: Der Besitzer hat vier Änderungen freigegeben; sie laufen als eigener Task `NEW-refetch-docs` unter `STORY-026`.
