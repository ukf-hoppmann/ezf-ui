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

## 2026-10-09 — Zerlegung

### Decided

- Zerlegung in TASK-036 (Konzept und Specs), TASK-037 (Store mit Plugin-Slices), TASK-038 (Basis-API und Endpunkte der Plugins), TASK-039 (Login, Logout und Routenschutz); alle hängen von TASK-036 ab.
- TASK-040 (zentrale Behandlung von Verbindungsverlust) ist nicht nötig für die Story; sie hängt am Test-Endpunkt aus STORY-010.
- TASK-020 (Avatar-Menü) und TASK-012 bleiben unverändert unter der Story.

## 2026-10-09 — Startreihenfolge geändert

### Decided

- Korrektur der Entscheidung vom 2026-09-29: Die App-Config (`config.json`, Backend-Adresse und Logging) wird immer zuerst geladen; erst die Plugin-Auswahl (`plugins.json`) kommt nach dem Login. Details und Gründe in den Notizen von TASK-036.

## 2026-10-14 — Ziel an Variante 2 angepasst

### Decided

- Ziel neu formuliert: Plugins bringen eine eigene API auf der gemeinsamen Verbindung des Cores mit (Entscheidung in TASK-038, 2026-10-14); Login über Keycloak statt „LDAP-Login“. Abschlusskriterien unverändert.

## 2026-10-16 — Zerlegung ergänzt: Banner-Hook (TASK-042)

### Discussed

- Bei der Planung von TASK-040 zeigte sich, dass die Warnung bei Verbindungsverlust kein Dialog sein kann: Dialoge lassen sich nicht per Code schließen und blockieren die Seite.

### Decided

- Projektverantwortlicher (2026-10-16): Neuer Task TASK-042 „Banner als Hook im Core“ unter dieser Story (Required for parent: Yes); TASK-040 hängt davon ab. Die Story schließt damit erst, wenn auch TASK-042 erledigt ist.

## 2026-10-16 — Zerlegung ergänzt: gemeinsamer Kopfbereich (TASK-043)

### Discussed

- Der Banner-Host (TASK-042) und das Avatar-Menü (TASK-020) brauchen einen Kopfbereich, der auch ohne Anmeldung sichtbar ist; heute bauen `AppFrame` und `LoginPage` ihre Leiste getrennt.

### Decided

- Projektverantwortlicher (2026-10-16): Neuer Task TASK-043 „Gemeinsamer Kopfbereich für App-Rahmen und Login-Seite“ unter dieser Story (Required for parent: Yes). TASK-042 und TASK-020 hängen davon ab. Reihenfolge der offenen Tasks: TASK-043, TASK-042, TASK-040, TASK-020.

## 2026-10-19 — Alle Pflicht-Kinder abgeschlossen

### Discussed

- Mit TASK-020 (2026-10-19 bestätigt) sind alle Pflicht-Kinder abgeschlossen: TASK-020, TASK-036 bis TASK-040, TASK-042, TASK-043.
- Abschlusskriterien geprüft: Das Beispiel-Plugin nutzt eigenen State und einen eigenen Endpunkt (TASK-037, TASK-038); ein abgeschaltetes Plugin hat kein Fach im Store (Test in `startApp.test.tsx`); 401/407 führen zur Login-Seite (Tests in `startApp.test.tsx` und `createAppRouter.auth.test.tsx`); Login und Logout laufen wie in `src_old` (TASK-039).

### Decided

- Die Story steht auf Awaiting confirmation.

### Open

- TASK-012 (nicht Pflicht) ist noch offen; vor dem Abschluss der Story muss es abgeschlossen, abgelehnt oder umgehängt werden.

## 2026-10-19 — TASK-012 verworfen: kein Backend-Log vor dem Login

### Decided

- Projektverantwortlicher (2026-10-19): Vor dem Login wird nichts ans Backend geloggt. TASK-012 (Log-Fälle vor dem Login prüfen, nicht Pflicht) ist verworfen; eine Backend-Änderung für Meldungen ohne Token ist nicht vorgesehen.
- Die technische Doku beschreibt das schon so (Backend-Ausgabe sendet vor dem Login nichts, `canSend` verwirft die Einträge, die Konsole zeigt sie weiter); keine Änderung nötig.
