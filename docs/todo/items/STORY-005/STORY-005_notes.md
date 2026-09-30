# STORY-005 — Store, API und Auth im Core

## 2026-09-29 — Abmeldung bei 401 und 407

### Decided

- Die Statuscodes für die Abmeldung werden unverändert aus `src_old/Redux/Middleware/AuthorizationMiddleware.ts` übernommen (401 und 407); 407 kam von einem Browser. Eingetragen als Legacy-Fund im Scope `migration`.
- Abmeldung führt zur Login-Seite und damit zum Neuladen; erst nach gültigem Token wird die Config geladen und die Plugin-Registry erzeugt (siehe STORY-003-Notizen).
