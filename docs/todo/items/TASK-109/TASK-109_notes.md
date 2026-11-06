# TASK-109 — Ungespeicherte Eingaben bei Abmeldung während der Arbeit nicht still verlieren

## State

- Goal/Status: Abgelehnt (Owner, 2026-11-06): Verlust ungespeicherter Eingaben nach Abmeldung ist akzeptiert.
- Next step: Keiner.
- Open: Nichts.
- Decided:
  - Als eigene Aufgabe unter EPIC-001 aufnehmen (2026-11-05)
  - Task ablehnen, ungespeicherte Eingaben dürfen nach der Abmeldung verloren gehen (2026-11-06)
- References: `src/core/auth/AuthGuard.tsx`, `src/core/navigation/UnsavedChangesGuard.tsx`, `src/core/backend/createConnectionMonitor.ts`; TASK-054, TASK-074, TASK-039, TASK-040

State confirmed after entry 2026-11-06 — Entscheidung: Task abgelehnt (119567dfcc4c)

## 2026-11-05 — Befund

### Discussed

- Nebenbefund bei der Prüfung der Fehlerbehandlung beim Speichern
  (Architektur-Umbau Core/Plugins): Bekommt eine Anfrage 401 oder 407,
  meldet die Verbindung `unauthorized`, der `ConnectionMonitor` ruft
  `auth.unauthorized()`, und der `AuthGuard` um den `AppFrame` zeigt sofort
  die Login-Seite statt des App-Rahmens. Die Seite mit dem Formular wird
  dabei abgebaut; die Eingaben im lokalen Zustand (z. B. `FormEditor`,
  Stammdaten-Formular) sind weg. Die Anmeldung über Keycloak lädt die Seite
  danach neu; nur die Adresse wird über `returnTo` gemerkt.
- Gleiches gilt für die lokale Abmeldung nach `api.connection.logoutAfterSeconds`
  bei anhaltendem Verbindungsverlust.
- `UnsavedChangesGuard` greift nicht, weil sich die Adresse nicht ändert
  (er hängt an `useBlocker` und `beforeunload`); beim Neuladen nach der
  Anmeldung ist die Meldung der Seite schon weg.
- Mögliche Richtungen (noch nicht bewertet): Hinweis vor dem Ersetzen;
  Eingaben über die Anmeldung hinweg erhalten (z. B. `sessionStorage`,
  Fachdaten im Browser beachten); Anmeldung in einem eigenen Fenster ohne
  Neuladen der App; bewusst verwerfen, aber mit klarer Meldung.

### Decided

- Als Aufgabe unter EPIC-001 aufnehmen, nicht für den Abschluss nötig
  (Owner, 2026-11-05).

### Open

- Welche Variante gewählt wird.

## 2026-11-06 — Entscheidung: Task abgelehnt

### Discussed

- Ungespeicherte Eingaben bei Abmeldung (401/407, lokale Abmeldung nach logoutAfterSeconds).

### Decided

- Owner (2026-11-06): Nach der Abmeldung dürfen nicht gespeicherte Eingaben verloren gehen. Kein Schutz, keine Warnung, kein Erhalt über die Anmeldung hinweg nötig. Task wird abgelehnt.
