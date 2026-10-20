# TASK-048 — Übersicht und Patiententabelle

## 2026-10-20 — Planung

### Discussed

- TASK-021 (Selenium) ist noch nicht umsetzbar, weil ein Systemtest ohne Anmeldung nicht möglich ist; die Anmeldung im Systemtest ist dort offen.
- Die gewählte Zeile soll auch nach dem Neuladen markiert sein; Table markiert bisher nur die angeklickte Zeile.
- Die Spalte Geschlecht zeigte im Altcode m/f/u roh.

### Decided

- TASK-048 wird vor TASK-021 umgesetzt; der Selenium-Test (Kriterium 3) folgt nach TASK-021, bis dahin bleibt TASK-048 auf In progress (Owner, 2026-10-20).
- Die gewählte Zeile bleibt markiert, wenn der Aufwand klein ist: Table bekommt getRowId und selectedRowId (Owner, 2026-10-20).
- Geschlecht wird übersetzt angezeigt (männlich, weiblich, unbekannt) und als Auswahlfilter angeboten (Owner, 2026-10-20).

### Open

- Selenium-Ablauf Klick, Neuladen, Patient gewählt: nach TASK-021.
