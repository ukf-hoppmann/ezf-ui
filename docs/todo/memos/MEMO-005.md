# MEMO-005
Uid: 8a896cf5-aae8-4768-870f-d0521c91d96a
Summary: Montag: offene Fragen zu STORY-005 klären (TASK-038 Cache, Abhängigkeiten, Spec-Punkte), dann TASK-039 umsetzen
Status: done
Topic: TOPIC-001
Review: 2026-11-08T13:40:17.903242Z
Mode: any
Created: 2026-10-09T13:40:17.905099Z
Updated: 2026-10-09T13:40:17.905099Z
Archived: true
Deleted:
Links:
- reference memo:MEMO-004
- reference ezf-ui:STORY-004
- reference ezf-ui:TASK-036
- reference ezf-ui:TASK-038
- reference ezf-ui:TASK-039

Weitermachen mit STORY-005 (Store, API und Auth). Stand vom Freitag, 2026-10-09.

## Was erledigt ist

- TASK-036 (Konzept): alle fünf Blöcke besprochen und entschieden, Details in den Notizen von TASK-036.
- Entscheidungen auf die umsetzenden Tasks verteilt: TASK-037, TASK-038, TASK-039, TASK-040, TASK-020 haben je einen Notizeintrag.
- Specs geschrieben: TASK-039 (Login, Logout, Routenschutz) und TASK-037 (Store).
- Architekturregeln 5.1 und 5.3 geändert, Legacy-Funde im Scope `migration`.
- STORY-004 wartet auf deine Bestätigung (Awaiting confirmation).

## Noch zu klären (vom Projektverantwortlichen)

1. **TASK-038: ein Cache für alle oder einer je Besitzer?** Der Plan „Core setzt die Plugin-ID vor jeden Endpunktnamen“ verträgt sich schlecht mit RTK Query: Aus den Namen entstehen die Hook-Namen, und ein Plugin darf Endpunkte nicht beim Import an ein gemeinsames Objekt hängen (Regel 3.2). Empfehlung: Der Core stellt die gemeinsame Verbindung (Adresse, Cookies, 401, Fehlschläge), jedes Plugin bekommt einen eigenen Cache unter seinem Namen. Beide Varianten stehen in den Notizen von TASK-038.
2. **Abhängigkeiten freigeben:** TASK-037 und TASK-038 hängen von TASK-039 ab, TASK-038 zusätzlich von TASK-037. Umsetzung in der Reihenfolge TASK-039, TASK-037, TASK-038.
3. **Punkte in den Specs, die nicht ausdrücklich besprochen waren, bitte prüfen:**
   - Backend beim Start nicht erreichbar → Hinweis „Server nicht erreichbar“, App startet nicht (feiner mit TASK-040).
   - Gemerkte Rücksprungadresse gilt höchstens 10 Minuten (wie das Status-Cookie des Backend-Logins).
   - Dev-Server und Login: Das Backend leitet nach dem Login auf `https://et.localhost`; unter welcher Adresse der Dev-Server laufen muss, ist offen.
4. STORY-004 bestätigen.

## Was Claude dann tut

1. Antworten zu 1 bis 4 in die Notizen von TASK-036/TASK-038 bzw. die Specs eintragen; Abhängigkeiten setzen.
2. Spec für TASK-038 schreiben; dann TASK-036 prüfen (alle Kriterien erfüllt?) und auf Awaiting confirmation setzen.
3. Umsetzung von TASK-039 beginnen (Plan nach der Spec, eigener Worktree), dabei `@reduxjs/toolkit` und `react-redux` erst mit TASK-037 installieren.

Verwandt: MEMO-004 (Endpunkt der Plugin-Auswahl, Sprint 15.10.).
