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

## 2026-10-16 — Gemeinsames RootLayout statt nur gemeinsamer Leiste

### Discussed

- Der erste Planentwurf teilte nur die Leiste (`AppHeader`) und ließ die äußeren Behälter getrennt, damit die vorhandenen Tests unverändert bleiben: Tests schließen aus dem Fehlen von `core.root-layout` auf „nicht angemeldet“.
- Der Projektverantwortliche stellte das Modell dagegen: ein RootLayout mit dem Header (Menü, Farbschema, Sprache, Routen, die wegfallen können) und dem Inhalt darunter; beim Login steht der Anmelden-Button im Inhalt, in der App eines der Unterlayouts.
- Der Login-Zustand hat keinen Router (Regel 3.5), der Inhalt kann dort also kein `<Outlet/>` sein. Ein RootLayout, das seinen Inhalt als `children` bekommt, löst das: in der App der `<Outlet/>`, beim Login der Anmelde-Inhalt.
- Bei der Prüfung der Tests zeigte sich: Nur drei Aussagen schließen aus dem Fehlen von `core.root-layout` auf „nicht angemeldet“ (`startApp.test.tsx`: Login ohne Router; `createAppRouter.auth.test.tsx`: Login-Seite je Pfad und nach 401/407 während der Arbeit). Die Aussage in `pluginStartup.test.tsx` (gestoppte App, nichts wird gerendert) bleibt richtig. Der erste Plan nannte vier Aussagen in drei Dateien; das war falsch gezählt.

### Decided

- Projektverantwortlicher (2026-10-16): Variante RootLayout mit `children`: äußerer Behälter (`core.root-layout`), App-Leiste (`core.app-bar`) mit Logo, Tabs (optional), Schaltern und Platz am rechten Ende (optional), Inhaltsbereich (`core.main`). `AppFrame` und `LoginPage` bauen darauf auf; der Banner-Host (TASK-042) und das Avatar-Menü (TASK-020) sitzen später im RootLayout und erscheinen damit in beiden Zuständen.
- Test-Aussagen werden zuerst umgestellt: „`core.root-layout` fehlt“ wird zu „`core.tab-bar` fehlt“ (drei Aussagen in zwei Dateien); sie laufen vor und nach dem Umbau grün. Damit bedeutet `core.root-layout` künftig „ein Layout ist da“, nicht mehr „die App ist da“.
- Abschlusskriterien 1, 2, 4 und 5 an das RootLayout angepasst (Kriterium 4: unveränderte Tests bis auf die genannten Aussagen).

### Open

- Der Inhaltsbereich der Login-Seite bekommt durch das gemeinsame Layout `core.main` und die Beschriftung „Hauptinhalt“, die er bisher nicht trug; die Anmelde-Seite soll sichtbar unverändert bleiben (zentrierter Satz und Button, jetzt in einem Behälter mit `core.login-page`).

## 2026-10-16 — RootLayout gilt für alle drei Start-Zustände

### Discussed

- Beim gestoppten Start (`stopped`, z. B. ungültige Config) zeigt `main.tsx` heute nur den Dialog, kein Layout; die Doku sagt „bleibt nur `ModalHost` sichtbar“. Die Aussage `rootLayout` fehlt in `pluginStartup.test.tsx:106` beschreibt diesen Zustand und galt im ersten Plan als „bleibt richtig“; nach dem Modell des Projektverantwortlichen („das RootLayout ist für alle gültig“) stimmt das nicht mehr.
- Ein einziges, nie neu eingehängtes Element ganz oben ist in der App nicht ohne großen Umbau möglich: Die Tabs brauchen den Router (`Link`, `useLocation`), und den gibt es erst nach dem Start. Gleiches Layout in allen Zuständen ist dagegen möglich: `stopped` und `login` rendert `main.tsx` (über `StartedView`) mit `RootLayout`, in `app` steht es als `AppFrame` im Router.
- Die Tests bilden `main.tsx` heute in zwei Dateien nach (`show()` in `startApp.test.tsx`, `start()` in `pluginStartup.test.tsx`); die echte `main.tsx` ist ungeprüft.

### Decided

- Projektverantwortlicher (2026-10-16): Das RootLayout gilt für alle drei Zustände (`stopped`, `login`, `app`). Eine Komponente `StartedView` in `src/app` rendert die drei Zustände; `main.tsx` und die Test-Helfer nutzen sie. Der Plan hat damit sechs Abschnitte.
- Abschlusskriterien 1 und 4 erneut angepasst (gestoppter Start zeigt das RootLayout; vier statt drei Test-Aussagen ändern sich, darunter die zum gestoppten Start). Der Task steht auf In progress; der Plan liegt unter `docs/development/plans/TASK-043_plan.md`.

### Open

- Was im Inhaltsbereich des gestoppten Zustands stehen soll: vorerst leer, der Dialog erscheint darüber. Ob dort später ein fester Hinweis (z. B. „Die Anwendung konnte nicht gestartet werden“) oder ein Banner steht, ist nicht entschieden und gehört nicht zu diesem Task.

## 2026-10-16 — Umsetzung abgeschlossen

### Discussed

- Beim gestoppten Start (Hinweis „Server nicht erreichbar“) wurde im Browser geprüft: Kopfleiste mit Logo, Sprachwähler und Farbschema-Knopf, leerer Inhaltsbereich („Hauptbereich“) und der Dialog darüber. Der Login-Zustand und die angemeldete App wurden nicht im Browser gesehen, weil der Browser des Werkzeugs das Backend nicht erreicht; beide sind durch Tests abgedeckt.

### Decided

- Alle sechs Abschnitte des Plans (`docs/development/plans/TASK-043_plan.md`) sind umgesetzt: drei Login-Aussagen auf `core.tab-bar` umgestellt, `RootLayout` mit eigenem Test, `AppFrame` und `LoginPage` darauf umgestellt, `StartedView` in `src/app` für `stopped`, `login` und `app`, Techdocs (`architecture`, `interfaces`) angepasst.
- Nachweis: `npm test` (83 Dateien, 975 Tests), `npm run lint` und `npm run build` laufen fehlerfrei. Die vorhandenen Tests von `AppFrame`, `LoginPage`, `AuthGuard` und Router blieben unverändert; geändert wurden nur die Aussagen zum Fehlen von `core.root-layout`, dazu kamen die Tests von `RootLayout` und `StartedView`.
- Der Task steht auf Awaiting confirmation, die Abnahme liegt beim Projektverantwortlichen.

### Open

- Der Inhaltsbereich des gestoppten Zustands ist leer; ob dort ein fester Hinweis oder ein Banner steht, ist offen (nicht Teil dieses Tasks).
- Der Inhaltsbereich der Login-Seite trägt jetzt `core.main` und die Beschriftung „Hauptbereich“; sichtbar soll sich nichts geändert haben, im Browser nicht geprüft.
