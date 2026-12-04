# STORY-009 — Log-Einträge an den bestehenden Log-Endpunkt anpassen

## State

- Goal/Status: Frontend sendet im bestehenden Format `LogFromUx`, Backend bleibt unverändert; Spec aktuell. (2026-12-04)
- Next step: Task NEW-log-format-logfromux umsetzen (eigene Sitzung). (2026-12-04)
- Open:
  - Ob das Backend-Team den optionalen Wunsch (Klarname, Farbcodes, Aufbewahrung) umsetzt. (2026-12-04)
- Decided:
  - Bestehendes Format `LogFromUx` statt neuem Format; neue Angaben in `logObject`. (2026-12-04)
  - Gesendet werden nur `logLevel`, `element`, `action`, `message` und in `logObject` `id`, `error`, optional `data`. (2026-12-04)
  - Nicht gesendet: Zeit, Herkunft, Route, Nutzermeldung, App-Version; Sitzungs-ID entfällt im Frontend ganz. (2026-12-04)
  - Ohne Element steht die Herkunft in `element`. (2026-12-04)
  - Mock entfällt, die Ausgabe sendet ans echte Backend. (2026-12-04)
- References: Spec STORY-009_spec.md; NEW-log-format-logfromux; EZF-Backend `UserApi/src/RestApi/handlers.rs`

State confirmed after entry 2026-12-04 — Schlankes Log-Format über das bestehende `LogFromUx` (e5d891f61177)

## 2026-12-04 — Schlankes Log-Format über das bestehende `LogFromUx`

### Discussed

- Kernfrage: Welche Angaben braucht der Support wirklich, um Fehler zu
  verstehen, und wie viel davon ist mit Datensparsamkeit vereinbar?
- Ausgangspunkt war die bisherige Spec: neues Format mit `id`, `time`,
  `level`, `origin`, `sessionId`, `route`, `element`, `action`, `message`,
  `userMessage`, `error`, `data` und durchsuchbaren Spalten im Backend.
- Prüfung des EZF-Backends: `persistLogFromUi` nimmt `LogFromUx`
  (`logLevel` Pflicht, `element`, `action`, `message`, `logObject` als
  beliebiges JSON). Es schreibt je Feld eine Zeile in `userinterface.log`
  (log4rs, rotiert nach Größe) mit Zeitstempel und Klarnamen des Nutzers;
  keine Datenbank. Ohne `logLevel` antwortet Rocket mit 422, das neue Format
  wäre also verworfen worden.
- Optionen:
  - A) Backend auf neues Format mit Spalten umbauen: durchsuchbar, aber
    großer Umbau im Backend.
  - B) Backend schreibt neues Format als eine JSON-Zeile: kleiner Umbau, aber
    weiterhin Backend-Arbeit.
  - C) Bestehendes Format, neue Angaben in `logObject`: kein Umbau im
    Backend; Suche per `grep -B3 <id>`, Zeilen bei gleichzeitigen Anfragen
    evtl. verschränkt.
- Einzelne Felder:
  - `time`: setzt das Backend ohnehin (Log-Muster von log4rs).
  - `origin`: steckt im Präfix von `element` (`<owner-id>.<element>`).
  - `route`: über `element` und Stack abgedeckt; enthält zudem die
    Patienten-ID.
  - `userMessage`: folgt aus dem Fehler im Code.
  - `sessionId`: Benutzername und Zeitstempel jeder Zeile reichen.
  - `appVersion`: Updates sind selten.
  - `data`: meist leer, wurde aber in einzelnen Fällen zur Fehlersuche
    gebraucht.

### Decided

- Option C: bestehendes Format, Backend unverändert. Grund: kein Umbau im
  Backend nötig, das Format ist gleich das alte.
- Gesendet werden `logLevel`, `element`, `action`, `message`; in `logObject`
  nur `id`, `error` und optional `data`. Grund: so umfangreich wie nötig, so
  knapp wie möglich.
- Ohne Element steht die Herkunft (`core` oder Plugin-ID) in `element`.
- `time`, `origin`, `route`, `userMessage`, `appVersion` werden nicht
  gesendet (Gründe oben). Die Sitzungs-ID entfällt im Frontend ganz, auch im
  Fehlerdialog.
- `data` bleibt als Option, gezielt gefüllt, mit den bestehenden Grenzen.
- Der Mock entfällt; die Ausgabe sendet ans echte Backend.
- Optionaler Wunsch ans Backend-Team aus Gründen der Datensparsamkeit:
  Klarname aus den Logzeilen, keine Farbcodes in der Datei, ggf.
  Aufbewahrungsfrist.
- Abgelehnt: Option A (zu großer Umbau für den Nutzen), Option B (Backend-Arbeit
  ohne zwingenden Grund).
- Die Umsetzung im Frontend läuft als Task NEW-log-format-logfromux in einer
  eigenen Sitzung.

### Open

- Ob das Backend-Team den optionalen Wunsch umsetzt.
