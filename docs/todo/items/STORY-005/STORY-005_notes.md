# STORY-005 — Store, API und Auth im Core

## 2026-09-29 — Abmeldung bei 401 und 407

### Decided

- Die Statuscodes für die Abmeldung werden unverändert aus `src_old/Redux/Middleware/AuthorizationMiddleware.ts` übernommen (401 und 407); 407 kam von einem Browser. Eingetragen als Legacy-Fund im Scope `migration`.
- Abmeldung führt zur Login-Seite und damit zum Neuladen; erst nach gültigem Token wird die Config geladen und die Plugin-Registry erzeugt (siehe STORY-003-Notizen).

## 2026-09-30 — Verhalten bei Verbindungsverlust

### Discussed

- Aus der Planung von TASK-010 (Log-Ausgabe ans Backend): Scheitern Anfragen dauerhaft (Internet weg, abgemeldet, Token ungültig), betrifft das jede Anfrage ans Backend, nicht nur das Logging. Ohne Backend funktioniert das Tool nicht.

### Decided

- Eine zentrale Stelle im Core sammelt die Fehlschläge aller Anfragen (API-Aufrufe und Log-Ausgabe) als „nicht erreichbar“ oder „nicht angemeldet“ und entscheidet über die Reaktion. Einzelne Stellen warnen oder melden nicht selbst ab.
- Ablauf nach Vorstellung des Projektverantwortlichen: erneut versuchen; nach mehreren Fehlschlägen warnen; auf Abmeldung hinweisen; über einen Test-Endpunkt (STORY-010) prüfen, ob die Verbindung wieder besteht; wenn dauerhaft keine Verbindung, abmelden.
- Die Log-Ausgabe ans Backend (TASK-010) wird nach erfolgreichem Login eingehängt und beim Abmelden entfernt; ihre endgültigen Fehlschläge meldet sie über einen Callback an die zentrale Stelle.

### Open

- Schwellen (wie viele Fehlschläge bis zur Warnung, bis zum Abmelden) und Abstände der Prüfungen.
