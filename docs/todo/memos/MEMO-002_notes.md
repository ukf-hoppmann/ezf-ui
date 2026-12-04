# TASK-018 — Patientendaten in URLs und Zugriffslogs mit dem Team klären

## 2026-10-02 — Ausgangslage aus TASK-015

### Discussed

- Pfad und Query (`?`) einer Anfrage stehen standardmäßig im Zugriffslog von nginx; HTTPS schützt nur die Übertragung. Der Inhalt von Anfragen (z. B. JSON per POST über RTK) wird nicht geloggt. Der Teil hinter `#` wird nie an den Server geschickt.
- App-Links: Daten zum Vorausfüllen in Einstiegs-URLs stehen im Fragment (`#`, STORY-011). Kennungen wie die PIZ und Zustand einer Ansicht (Filter) stehen als Query (`?`) und landen damit beim Laden der Seite im Log des Frontend-nginx und des Proxys.
- Backend-Suche: `src_old/General/Queries/FetchPatient.ts` sucht Patienten über `getPatientListWithParameters`; der Filter wird in `src_old/Views/Basics/BasicElements/BaseTable/Filter/TableFilterJsonBuilder.ts` als `filter=<Base64(JSON)>` in die URL eines GET geschrieben. Base64 ist keine Verschlüsselung; jede Suche (PIZ, ggf. Namen) steht im Zugriffslog des Backend-nginx.
- Möglichkeiten: eigenes nginx-Log-Format mit `$uri` statt `$request` (wenige Zeilen, zentral, ohne Änderung an App oder Backend-Code, jederzeit nachrüstbar); Backend-Suche per POST mit Filter im Inhalt; prüfen, ob auch Backend (Application-Server) und Keycloak URLs loggen.
- Nicht gewählt: Alle App-Parameter ins Fragment verlegen. Das widerspricht der HTTP-Struktur, `?` hat im Router eine feste Bedeutung, und die Backend-Suche wäre davon nicht betroffen.

### Open

- Dürfen Patientendaten (PIZ, Namen) in Zugriffslogs stehen? Wenn nein: nginx-Log-Format, Backend-Suche per POST, Logs von Backend und Keycloak.
