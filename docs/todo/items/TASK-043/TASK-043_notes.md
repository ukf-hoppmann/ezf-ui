# TASK-043 — Gemeinsamer Kopfbereich für App-Rahmen und Login-Seite

## 2026-10-16 — Anlass: Kopfbereich auch ohne Anmeldung

### Discussed

- Bei der Planung des Banner-Hooks (TASK-042) stellte sich die Frage, wo der Banner-Host steht. Heute bauen `AppFrame` (angemeldet) und `LoginPage` (nicht angemeldet) ihre App-Leiste getrennt; der Host unter der Leiste des `AppFrame` deckt die Login-Seite nicht ab.
- Die alte Anwendung ließ den Kopfbereich auch ohne Anmeldung stehen: Logo, Sprache, Farbschema, Tabs und ein Avatar-Menü mit Info (Frontend- und Backend-Version) und Anmelden; der Anmelde-Button stand im Inhalt.
- Ein einziges, dauerhaft eingehängtes Root-Layout ist nicht möglich: Router und Tabs entstehen erst nach dem Login, `startApp` liefert ohne Anmeldung weder Registry noch Router (Regel 3.5). Die Login-Seite erscheint auf zwei Wegen: direkt aus `main.tsx` beim Start ohne Anmeldung, und über den `AuthGuard` bei einer Abmeldung während der Arbeit.

### Decided

- Projektverantwortlicher (2026-10-16): Der Kopfbereich wird eine gemeinsame Komponente, die `AppFrame` und `LoginPage` beide benutzen; er bleibt auch ohne Anmeldung sichtbar. Ohne Anmeldung gibt es keine Tabs (keine Routen), die übrigen Elemente bleiben erreichbar.
- Eigener Task unter STORY-005 (Required for parent: Yes), damit der Umbau ohne neues Verhalten für sich nachweisbar ist (die vorhandenen Tests bleiben unverändert grün).
- Reihenfolge: dieser Task, dann TASK-042 (Banner-Host einmal im Kopfbereich, direkt unter der Leiste), dann TASK-040, dann TASK-020 (Avatar-Menü im Kopfbereich). TASK-042 und TASK-020 hängen von diesem Task ab.

### Open

- Aufbau der Komponente: Tabs und Abmelden-Knopf als Eigenschaften oder als Einhängestellen; Name der Komponente.
- Platz für das Avatar-Menü (TASK-020) und für den Banner-Host (TASK-042) im Kopfbereich vorsehen, ohne sie schon zu bauen.
