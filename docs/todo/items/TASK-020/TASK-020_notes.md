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

## 2026-10-19 — Zuschnitt: Core-Menü, Menü-Beiträge der Plugins, Nutzerdaten

### Discussed

- Plugins werden erst nach dem Login geladen (Registry); vor der Anmeldung kann das Menü also nur Einträge des Cores zeigen.
- Ein Menü-Beitrag der Plugins ist eine neue Art von Beitrag neben den Tabs (`core.main`) und den Seitenleisten (`<id>.<name>`); Typen und Prüfungen der Beiträge müssen ihn kennen.
- `/isAuthenticated` läuft bei jedem Seitenstart, auch nach der Rückkehr vom Login (`createAuth.check`). Liefert er bei 200 die Nutzerdaten mit, kennt der Core den Nutzer genau dann, wenn er angemeldet ist, ohne zusätzlichen Aufruf. `Auth` liegt außerhalb des Stores und ist vor den Plugins da.
- Der DNA-Ball sitzt links, an derselben Stelle wie das alte Avatar-Menü; heute ist er als Überschrift mit dem App-Titel ausgezeichnet und braucht als Knopf eine Beschriftung (z. B. „Menü öffnen“).

### Decided

- Projektverantwortlicher (2026-10-19): Das Menü ist ein Grundgerüst des Cores und zeigt nur Core-Funktionen: Anmelden/Abmelden, Version, Superset.
- Plugins bekommen ein neues Element, mit dem sie Einträge für das Menü registrieren können, wenn sie wollen.
- Vor der Anmeldung zeigt das Menü Anmelden und die Version (Frontend und Backend).
- Der Core fragt die Backend-Version vor dem Login selbst ab (`/version`). Wird es mehr, kann es als kleine Erweiterung in ein eigenes Plugin wandern.
- Nutzerdaten kommen über `/isAuthenticated`: Bei 200 ist die Anmeldung bestätigt; schickt der Endpunkt keine Infos mit, sind die Nutzerdaten `null`. Die Infos liefert das Backend später (EPIC-005); bis dahin enthält Account nur Abmelden.
- Superset vorerst als feste Adresse im Core (Config); wird wahrscheinlich später ausgelagert.
- Der DNA-Ball wird der Knopf des Menüs, wie in der alten App.

### Open

- Ziel und Abschlusskriterien an diese Entscheidungen anpassen; braucht die Zustimmung des Projektverantwortlichen.
- Backend-Anforderung (Nutzerdaten in der Antwort von `/isAuthenticated`) als Spec unter EPIC-005 festhalten.
- Diese Notiz wurde direkt über die neue API von todo-viewer-next geschrieben, weil `backlog_api.py` noch `/api/v2` anspricht.

## 2026-10-19 — Menü-Slot für Plugins verschoben (Migrationsregel 3.2)

### Discussed

- Ein Menü-Slot für Plugins wäre ein neuer Slot-Typ ohne ersten echten Verbraucher; Migrationsregel 3.2 baut solche Mechanismen erst mit dem ersten Plugin, das sie braucht.
- Vorbereitung im Menü: Einträge als Liste (Name, Titel, Icon, Aktion), Test-Ids mit Besitzer und Name; später kommen Beiträge aus der Registry dazu, Typen und Prüfungen der Beiträge lernen den Slot `core.menu`, die Reihenfolge läuft wie bei den anderen Slots über `navigation`.

### Decided

- Projektverantwortlicher (2026-10-19): Regel 3.2 wird befolgt. Der Plugin-Slot fürs Menü kommt mit dem ersten Plugin, das ihn braucht; Kriterium 5 ist entsprechend ersetzt (Menü aus einer Liste, Test-Ids mit Besitzer), Ziel angepasst.

### Open

- Wo der spätere Plugin-Slot im Backlog festgehalten wird (eigener Task oder Notiz).

## 2026-10-19 — Menü je Start-Zustand

### Discussed

- Beim gestoppten Start gibt es zwei Fälle: Config ungültig (noch kein Anmeldestand, Backend-Adresse unbekannt) oder angemeldet und danach gescheitert (z. B. ungültige Plugin-Auswahl).

### Decided

- Projektverantwortlicher (2026-10-19): Das Menü richtet sich nach dem tatsächlichen Anmeldestand. Angemeldet: Version und Abmelden (Superset nur in der laufenden App). Nicht angemeldet: Version und Anmelden. Noch kein Anmeldestand (Config ungültig): nur die Version. Die Backend-Version steht als „unbekannt“, wenn sie nicht abfragbar ist.
- Der spätere Plugin-Slot fürs Menü ist als Notiz festgehalten (NOTE-009).

## 2026-10-19 — Superset, Nutzerdaten, Versionsabfrage

### Decided

- Projektverantwortlicher (2026-10-19): Superset-Adresse vorerst in der App-Config (`links.superset`, optional; ohne Feld kein Eintrag). Sie wandert eventuell ins Backend, darum nur lose verdrahtet: Das Menü bekommt die Links von außen, nur `startApp` liest sie aus der Config.
- Nutzerdaten: Das Format kommt erst noch vom Backend und wird dann umgesetzt. In diesem Task liest der Core keine Nutzerdaten; Kriterium 4 und Ziel entsprechend angepasst (Account vorerst nur Abmelden).
- Backend-Version: abgefragt beim ersten Öffnen des Menüs, gemerkt bis zum Neuladen; nicht erreichbar → „unbekannt“, beim nächsten Öffnen neuer Versuch. Frontend-Version beim Build aus `package.json`.

## 2026-10-19 — Umsetzung abgeschlossen

### Discussed

- Abweichung vom Plan: `AppLogo` bleibt bestehen und enthält jetzt den Menü-Knopf und den App-Titel als unsichtbare Überschrift (`h1`). So behält die Seite ihre Überschrift für Screenreader, und die bestehenden Tests zum Logo blieben unverändert.
- `StartResult.menu` ist in allen Varianten optional (wie im Plan); `startApp` setzt es, sobald die App-Config geladen ist.
- Nicht im Browser geprüft: `node_modules` ist für den Dev-Container (Linux) installiert, ein Dev-Server aus dem Worktree hätte einen zusätzlichen Server im Container gebraucht. Alle Zustände sind durch Tests abgedeckt.

### Decided

- Alle sieben Abschnitte des Plans (`docs/development/plans/TASK-020_plan.md`) sind umgesetzt. Nachweis: Gesamtsuite 93 Dateien, 1164 Tests grün; `npm run build` (tsc, ESLint, Vite) fehlerfrei; das Bundle enthält aus `package.json` nur die Version.
- Doku angepasst: `architecture`, `interfaces` (App-Menü, Anmeldung, RootLayout, Startablauf), `configuration` (Abschnitt `links`); Vorlage `configs/config.example.json` mit `links.superset`.
- Der Task steht auf Awaiting confirmation; die Abnahme liegt beim Projektverantwortlichen.

### Open

- Im Browser ansehen: Menü vor dem Login, angemeldet (mit und ohne `links.superset` in `public/config.json`) und beim gestoppten Start.
- Nutzerdaten im Menü folgen mit der Backend-Änderung (EPIC-005); späterer Menü-Slot für Plugins: NOTE-009.
