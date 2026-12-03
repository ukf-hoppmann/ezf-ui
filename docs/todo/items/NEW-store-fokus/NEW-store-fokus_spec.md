# NEW-store-fokus — Spec: Core: Store holt Daten beim Zurückkehren in den Tab neu

Übernommen aus der Spec von `STORY-026` (Stand 2026-12-03); dort stehen Ziel,
Abgrenzung, die gemeinsamen Regeln und die Abnahme der Story. Ab jetzt wird
hier weiterbesprochen. Architektur-Scope:
`docs/development/architecture/plugins/molecular-data.md`.

## Ziel

Der Store des Core erneuert abgefragte Daten, wenn der Browser-Tab wieder in
den Vordergrund kommt (`setupListeners` für RTK Query). Das ist eine
Erweiterung von `core`, keine Lösung im Plugin. Gebraucht wird es zuerst von
`molecular-data` (Stand des Backends in allen Tabs gleich).

## Vorgaben aus der Story

- Die UI holt den aktuellen Stand beim Start und wenn der Tab wieder in den
  Vordergrund kommt (`refetchOnFocus` von RTK Query). Dafür braucht der Core
  `setupListeners` für den Store; das ist eine Erweiterung von `core`
  (`createAppStore`, Interface-Doku `store.md`), keine eigene Lösung im Plugin
  (Regel 2.1 von `core.md`).

## Offen für den Entwurf

- Ob jede Abfrage bei Fokus neu lädt oder nur die, die es einschalten
  (`refetchOnFocus` je Endpunkt oder Abfrage); Vorgabe der Story: bestehende
  Abfragen verhalten sich unverändert, solange sie es nicht einschalten.

## Doku

- Interface-Doku `docs/development/interfaces/core/store.md` (Zeile
  „Store“ der Verantwortlichkeiten in `core.md` nennt `refetchOnFocus` schon)
  und Techdocs nach den Regeln von `techdocs`.

## Tests

- Unit: Neuladen bei Fokus für eine Abfrage, die es einschaltet; unverändertes
  Verhalten ohne Einschalten.

