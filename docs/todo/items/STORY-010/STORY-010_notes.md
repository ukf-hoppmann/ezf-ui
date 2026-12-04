# STORY-010 — Endpunkt zur Prüfung der Verbindung

## State

- Goal/Status: Erledigt; der bestehende Endpunkt `/isAuthenticated` ist die Verbindungsprüfung, im Backend ist nichts zu ändern (2026-12-04)
- Next step: Keiner.
- Open: None
- Decided:
  - Kein neuer Endpunkt: `/isAuthenticated` liefert 200 (angemeldet) oder 401 (nicht angemeldet); keine Antwort heißt Verbindung weg (2026-12-04)
  - Das Frontend nutzt ihn seit `TASK-040` für den Verbindungstest (2026-12-04)
- References: `STORY-005`, `TASK-040`, `NOTE-004`

State confirmed after entry 2026-12-04 — Bestehender Endpunkt reicht (27a9ffc5d808)

## 2026-12-04 — Bestehender Endpunkt reicht

### Discussed

- Frage des Projektinhabers: Prüfen wir nicht schon über `/isAuthenticated`, und
  wollten wir mehr als die Prüfung? Abgleich: `TASK-040` ruft `check()` auf
  `/isAuthenticated` auf (Startfall und Verbindungsverlust); die Spec in
  `NOTE-004` hielt den Endpunkt dafür bewusst bereit.
- Backend `Development` hat zusätzlich `/healthz` und `/readyz`, die nicht
  gebraucht werden.

### Decided

- Die Story ist erledigt, ohne Backend-Änderung. Ziel und Summary sind
  entsprechend angepasst.
