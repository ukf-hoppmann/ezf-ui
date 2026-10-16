# TASK-020 — Avatar-Menü mit Account, About und Superset

## 2026-10-09 — Entscheidungen aus TASK-036

### Decided

- TASK-039 setzt die Knöpfe „Anmelden“/„Abmelden“ zunächst in die App-Leiste; dieser Task verschiebt das Abmelden ins Avatar-Menü.
- Einen Endpunkt mit Nutzerdaten gibt es im Backend nicht (Vor- und Nachname werden nur beim Login gelesen). Für die Anzeige des Nutzers braucht es eine Backend-Änderung (EPIC-005), ggf. zusammen mit dem Endpunkt der Plugin-Auswahl (NOTE-004).

## 2026-10-16 — Baut auf dem gemeinsamen Kopfbereich (TASK-043) auf

### Discussed

- Die alte Anwendung zeigte das Avatar-Menü auch ohne Anmeldung: Info mit Frontend- und Backend-Version, dazu Anmelden; mit Anmeldung zusätzlich Account und Superset.
- Ohne Anmeldung gibt es im neuen Core weder Router noch Registry und keinen Backend-Verkehr über die gemeinsame Verbindung; die Version des Backends müsste über einen Aufruf kommen, der vor dem Login geht. Laut den Notizen von TASK-036 prüft `/version` kein Token.

### Decided

- Projektverantwortlicher (2026-10-16): Dieser Task baut auf dem gemeinsamen Kopfbereich auf (TASK-043); die Abhängigkeit ist eingetragen. Das Avatar-Menü gehört in den Kopfbereich und soll dort auch ohne Anmeldung erreichbar sein.

### Open

- Ziel und Abschlusskriterien nennen das Menü bisher nur mit Anmeldung (Account, Abmelden, About, Superset); sie sind anzupassen, falls das Menü ohne Anmeldung Info (Version) und Anmelden zeigen soll. Das entscheidet der Projektverantwortliche.
- Woher die Backend-Version vor dem Login kommt (z. B. `/version`) und wie das mit der Regel zusammenpasst, dass vor dem Login keine Plugin-Aufrufe laufen.
