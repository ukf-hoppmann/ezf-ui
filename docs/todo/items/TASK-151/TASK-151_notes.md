# TASK-151 — molecular-data: Analysen abfragen, Entwurf und Modell der Paper

## State

- Goal/Status: Alle Bausteine umgesetzt und geprüft (Query, Entwurf, Slice, Hook, Modell, Anzeige, Vorauswahl); Ansicht unverändert (2026-12-10)
- Next step: Bestätigung durch den Besitzer; danach `TASK-152` (Ansicht und Umstellung des Ladens) (2026-12-10)
- Open:
  - Eine Probe ohne jeden Wert und ein `null`-Typ sind in der Spec nicht geregelt; Umsetzung siehe Eintrag (2026-12-10)
- Decided:
  - Umsetzung nach dem freigegebenen Plan in sechs Abschnitten, Tests jeweils zuerst (2026-12-10)
  - Neue Abfrage ohne `refetchOnFocus` (2026-12-10)
- References: Spec STORY-035_spec.md; `STORY-035`, `TASK-152`

State confirmed after entry 2026-12-10 — Umsetzung (f11a86c66d35)

## 2026-12-10 — Umsetzung

### Discussed

Umsetzung des vom Besitzer freigegebenen Plans. Kleine Auslegungen, wo die Spec
schweigt:

- `analysisSamples`: Proben ohne jeden Wert werden übersprungen; bleibt keine,
  steht „–“. Fehlt nur `sample_type`, stehen Gewebe und Gehalt ohne Klammern
  („lung, 60 %“). Tumorzellgehalt wird mit `Math.round` ohne Nachkommastellen
  gezeigt.
- `PatientDisplay` für Entwurf-Patienten: eigene Funktion `draftPatientDisplay`
  mit gleicher Form.
- `usePatientAnalyses` hält je ID ein Abo; ein Fehler wird nur durch `retry`
  oder `refetchAll` erneut abgefragt, nicht durch erneutes Rendern. Ein Abo in
  Abfrage gilt als `pending`.
- `loadReadiness` sammelt alle zutreffenden Gründe (auch `loading` zusammen mit
  anderen).
- Die öffentliche API ändert sich nicht; im Interface-Katalog steht nur der
  neue Endpunkt in der Liste der plugin-internen Endpunkte.
- Der lokale Branch `development` der Sitzung hatte eine mit `origin/development`
  nicht verwandte Historie; gearbeitet wurde auf einem Branch auf Basis von
  `origin/development`.

### Decided

- Wie oben beschrieben.

### Open

- Ob die Auslegungen zu leeren Proben gewünscht sind (Besitzer).
