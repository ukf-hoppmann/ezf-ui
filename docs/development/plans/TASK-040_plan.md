# Umsetzungsplan TASK-040

Grundlage: die Spec `docs/todo/items/TASK-040/TASK-040_spec.md`, Ziel,
Abschlusskriterien und Notizen von `TASK-040` (Einträge bis 2026-10-16) sowie
`TASK-042` (Banner) und `TASK-043` (`RootLayout`). Bindende Regeln:
`docs/development/architecture.md` und `architecture/migration.md`. Der Plan ist
vom Projektverantwortlichen **noch nicht zur Umsetzung freigegeben** (Stand
2026-10-16); die Arbeit setzt später an, mit dem Go für diesen Plan.

Neuer Code liegt in `src/core/backend/`, kleine Änderungen in `src/core/auth/`,
`src/core/logging/`, `src/core/api/`, `src/core/config/`, `src/core/i18n/`,
`src/app/` und `configs/`; Tests unter `tests/implementation/` in gespiegelter
Struktur (Vitest). Nach jedem Abschnitt laufen die betroffenen Tests, am Ende
`npm test`, `npm run lint` und `npm run build`.

## Festgelegte Schnittstellen

Siehe die Spec (Abschnitt „Schnittstellen“). Kurz:

- `core/backend/`: `BackendFailureKind` (zieht aus `logging/BackendSink.ts`
  hierher), `failureKindOfStatus(status | "no-response")`,
  `createConnectionMonitor({ auth, banners, settings?, now?, schedule? })` mit
  `report(kind)` (Betrieb) und `waitForBackend()` (Start).
- `Auth.check(options?: { timeoutMs?: number })`.
- Config `api.connection`: `failuresBeforeWarning` (1), `retryIntervalSeconds`
  (5), `logoutAfterSeconds` (300).
- Texte `core:connection.*` mit Mehrzahl (`_one`/`_other`); Parameter
  `attempts` und `count` (Minuten oder Sekunden bis zur Abmeldung).
- `BackendConnection.onUnauthorized` (`src/app/logging/installBackendLogging.ts`)
  wird zu `onFailure(kind)`.
- `StartedView` nimmt ein Ergebnis oder keines (`undefined`: das Layout ohne
  Inhalt, solange `startApp` läuft).

## Entscheidungen im Plan

1. `BackendFailureKind` zieht nach `core/backend/`; `core/index.ts` exportiert
   es von dort.
2. Zeitsprung: Beginnt ein Test mehr als das Doppelte des Abstands nach seinem
   geplanten Zeitpunkt, beginnt die Abmeldeuhr neu; der Zähler bleibt.
3. Die Warnung schließt bei Erholung; es gibt keinen Erfolgs-Banner.
4. Die Log-Ausgabe meldet jeden endgültigen Fehlschlag an dieselbe Stelle wie
   die Verbindung.
5. Die Dev-Seite löst die Anfrage über die Verbindung des Stores aus (Thunk mit
   `StoreExtra.connection`); der Weg über `exampleApi` wäre ein verbotener
   Tiefenimport ins Plugin (Regel 2.1).
6. Drei bestehende `startApp`-Tests ändern bewusst ihre Aussage (Netzwerkfehler,
   500 und 404 beim Start: früher „stoppt mit Hinweis“, jetzt „wartet, zeigt das
   Banner und startet, sobald das Backend antwortet“).

## Abschnitte (TF = Test zuerst)

| § | Ziel | In einfachen Worten | Berührt | Test |
|---|---|---|---|---|
| 1 | `failureKindOfStatus` in `core/backend/`, genutzt von `createAuth`, `BackendSink`, `createConnection` | Die Regel „was heißt nicht angemeldet, was nicht erreichbar“ steht nur noch einmal im Code. | neu `core/backend/classifyFailure.ts`, `core/auth/createAuth.ts`, `core/logging/BackendSink.ts`, `core/api/createConnection.ts` und `types.ts`, `core/index.ts`, neu `tests/implementation/unit/core/backend/classifyFailure.test.ts` | TF für die Funktion (Statustabelle); danach Umbau, vorhandene Tests unverändert grün |
| 2 | `check({ timeoutMs? })` mit Abbruch | Ein Test ohne Antwort gilt nach der Zeit als gescheitert. | `core/auth/createAuth.ts`, `types.ts`, `tests/helpers/fakeAuth.ts`, `createAuth.state.test.ts` | TF: Abbruch gibt `unreachable`, ohne Angabe wie bisher, Signal wird übergeben |
| 3 | Config `api.connection`: Schema, Typ, Beispiel | Die drei Zahlen sind in `config.json` einstellbar. | `core/config/appConfig.schema.json`, `types.ts`, `configs/config.example.json`, `validateAppConfig.test.ts`, `exampleConfig.test.ts` | TF: gültig, 0 und Text ungültig, unbekanntes Feld ungültig, Beispiel passt |
| 4 | Prüfschleife: `report`, Test sofort, dann im Abstand, nie parallel, 200 erholt, 401/407 meldet ab | Die App prüft selbst, ob das Backend wirklich weg ist. | neu `core/backend/createConnectionMonitor.ts`, Test dazu | TF mit Fake-Timern und Fake-Auth: kein zweiter Test parallel, weitere Meldungen zählen nicht, Abstand nach Testende, `unexpected` zählt als gescheitert, 401 beendet die Prüfung |
| 5 | Warnung: Banner mit Zähler ab `failuresBeforeWarning`, schließt bei Erholung; Texte de/en/fr | Der Nutzer sieht die Warnung mit steigender Zahl. | `core/backend/createConnectionMonitor.ts`, `core/i18n/locales/{de,en,fr}.json` | TF: Schwelle, Zähler steigt per `update`, Verschwinden, Minuten oder Sekunden, Mehrzahl |
| 6 | Abmeldung nach `logoutAfterSeconds`, Zeitsprung, Hinweis auf der Login-Seite | Nach 5 Minuten ohne Verbindung geht es zurück zum Login, mit Erklärung. | `core/backend/createConnectionMonitor.ts`, Locales | TF: Uhr ab erstem Fehlschlag, Zeitsprung, `auth.unauthorized()`, Hinweis erscheint nach dem Abräumen und überlebt es |
| 7 | `waitForBackend()` für den Start | Beim Start wartet die App auf das Backend. | `core/backend/createConnectionMonitor.ts`, Locales | TF: Start-Banner ohne Abmeldesatz, kein Ende, Ende bei 200, 401 und 407, Banner weg |
| 8 | Verdrahtung im Betrieb: Verbindung und Log-Ausgabe melden an die Stelle | Die Platzhalter für `unreachable` bekommen ihre Reaktion. | `app/startApp.ts`, `app/logging/installBackendLogging.ts`, `startApp.test.tsx` | TF mit Fake-Backend: gescheiterte API-Anfrage löst Prüfung und Banner aus, Log-Ausgabe meldet `unreachable` und `unauthorized` |
| 9 | Startfall: `startApp` wartet statt Dialog, `StartedView` ohne Ergebnis zeigt das Layout, `main.tsx` rendert vor `startApp` | Auch beim Start gibt es keinen leeren Bildschirm und keinen Dialog. | `app/startApp.ts`, `app/StartedView.tsx`, `app/main.tsx`, `startApp.test.tsx`, `StartedView.test.tsx` | TF: Check scheitert zweimal, dann startet die App ohne Dialog; Layout vor dem Ergebnis; die drei Start-Tests ändern ihre Aussage |
| 10 | **Vorübergehend:** Dev-Seite `/dev/core/connection` mit Ersatz für `fetch` (eigener Commit „temporär“) | Zum Ausprobieren von Hand. | neu `app/dev/connectionSimulation/*`, `app/dev/devRoutes.ts`, `app/main.tsx` | TF für den Ersatz von `fetch` (aus: unberührt, Ausfall: `TypeError`, Fehler 500: Antwort 500, nur fremder Ursprung); die Seite ohne Test |
| 11 | Integration und Doku: `interfaces`, `configuration`, `architecture`, Hinweise in `startApp` und `installBackendLogging`, Browser- und Build-Prüfung | Alles prüfen, nachziehen, `dist` auf die Simulation prüfen. | `docs/techdocs/*`, Kommentare in `startApp.ts` und `installBackendLogging.ts` | `npm test`, `npm run lint`, `npm run build`, Suche im `dist` nach der Simulation |

Stopp und fragen, wenn:

- §1: eine Einordnung bestehende Tests ändern würde.
- §4: `check()` bei 401 den Zustand nicht sauber wechselt.
- §6: der Zeitsprung sich nicht mit Fake-Timern prüfen lässt.
- §9: sich `main.tsx` nicht ohne Änderung der Provider-Reihenfolge umbauen lässt.
- §10: der Ersatz für `fetch` Vite oder die Config stört.
- §11: Doku und Code sich nicht decken.

Dimensions: Fachlogik §1, §4–§7; Schnittstellen §2, §8; Konfiguration §3;
Oberfläche §5, §6, §9, §10; Fehlerbehandlung §4–§9; Tests je Abschnitt; Doku
§11; nicht berührt: Persistenz, Sicherheit.

## Arbeitsweise

- Stärke: `high` für §4–§7 (Zustandsmaschine mit Zeit), sonst `medium`.
- Die Notizen, die Spec und die Kriterien von `TASK-040` entscheiden; ergibt
  sich beim Bauen etwas, das sie nicht regeln, wird nicht geraten: fragen und
  als offenen Punkt notieren.
- Keine neuen Abhängigkeiten (Regel 9); `src_old` bleibt unverändert (Regel 0).
- Vor dem Worktree die Backlog-Dateien im Hauptcheckout committen. Im Worktree
  ein eigenes `node_modules` per `npm ci` anlegen (das gemeinsame hat nur die
  Linux-Bindung von rolldown).
- Die Simulation (§10) kommt als eigener Commit mit dem Zusatz „temporär“ und
  wird nach dem Test des Projektverantwortlichen mit `git revert` entfernt;
  der Tagesbericht des Merge-Tages nennt den Rückbau als offenen Punkt, bis er
  erledigt ist.
- Im Browser prüfbar ist der Startfall (Banner mit Zähler im leeren Layout, weil
  das Backend für den Browser des Werkzeugs nicht erreichbar ist). Den Betrieb
  (Warnung nach dem Login, Abmeldung) prüft der Projektverantwortliche mit der
  Simulation in seiner Umgebung; `logoutAfterSeconds` dafür in der eigenen
  `public/config.json` niedrig setzen (z. B. 20).
