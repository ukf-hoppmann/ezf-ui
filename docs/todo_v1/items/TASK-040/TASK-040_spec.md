# Spec TASK-040 — Zentrale Behandlung von Verbindungsverlust

Grundlage: Ziel, Abschlusskriterien und Notizen von `TASK-040` (Einträge vom
2026-10-09 bis 2026-10-16), `TASK-042` (Banner) und `TASK-043` (`RootLayout`).
Die Spec beschreibt, was gebaut wird und warum. Die Reihenfolge der Schritte
steht im Umsetzungsplan `docs/development/plans/TASK-040_plan.md`.

## Warum

Fällt die Verbindung zum Backend aus, reagiert die App heute nicht: Die
gemeinsame Backend-Verbindung (`createConnection`) und die Log-Ausgabe
(`BackendSink`) melden `unreachable`, aber niemand wertet es aus. Beim Start
stoppt die App mit einem Dialog. Die Einordnung eines Antwortstatus steht
dreimal im Code (`createAuth`, `BackendSink`, `createConnection`).

## Verhalten

### Einordnung eines Status (eine Stelle im Core)

| Antwort | Art |
|---|---|
| 401, 407 | `unauthorized` (nicht angemeldet) |
| keine Antwort, Zeitüberschreitung, ab 500 | `unreachable` (nicht erreichbar) |
| alles andere | keine (Sache des Aufrufers) |

`check()`, `BackendSink` und `createConnection` nutzen dieselbe Funktion; die
Statuscodes 401 und 407 bleiben wie in `src_old`.

### Im Betrieb (nach dem Login)

- Auslöser: `report("unreachable")` von der Verbindung (je gescheiterter
  Anfrage) oder von der Log-Ausgabe (nach ihren eigenen Versuchen).
  `report("unauthorized")` geht an die Anmeldestelle (`auth.unauthorized()`).
- Anfragen werden nicht wiederholt. Die zentrale Stelle prüft die Verbindung:
  sofort nach dem ersten Fehlschlag, danach `retryIntervalSeconds` nach dem Ende
  des letzten Tests, nie zwei Tests gleichzeitig. Weitere Meldungen während
  eines laufenden Tests werden nicht einzeln gezählt.
- Der Test ist `auth.check({ timeoutMs: retryIntervalSeconds * 1000 })` auf
  `/isAuthenticated`. Ergebnis: Zustand `authenticated` heißt erreichbar
  (Erholung); `unauthenticated` (401 oder 407) beendet die Prüfung, die
  Login-Seite erscheint; ein `AuthCheckError` (`unreachable` oder `unexpected`,
  also auch 404, 502 oder keine Antwort) ist ein gescheiterter Test.
- Zähler `attempts`: gescheiterte Tests in Folge. Ab `failuresBeforeWarning`
  zeigt ein Banner die Warnung und zählt mit; klappt ein Test, schließt es, und
  Zähler und Uhr beginnen von vorn.
- Abmeldeuhr: Sie läuft ab dem ersten gescheiterten Test. Nach
  `logoutAfterSeconds` ohne Erfolg meldet die App lokal ab
  (`auth.unauthorized()`, kein Backend nötig), die Banner der Arbeit sind
  abgeräumt (Abonnement in `startApp`), und die Login-Seite zeigt den Hinweis.
- Zeitsprung: Beginnt ein Test mehr als das Doppelte des Abstands nach seinem
  geplanten Zeitpunkt (z. B. Ruhezustand), beginnt die Abmeldeuhr neu.

### Beim Start

- Scheitert der Login-Check beim Laden der Seite (`AuthCheckError`), zeigt die
  App das Layout mit dem Start-Banner statt eines Dialogs, wiederholt den Check
  im Abstand `retryIntervalSeconds` und startet von selbst, sobald das Backend
  antwortet (200, 401 oder 407). Es gibt kein Ende und keine Abmeldeuhr.
- `main.tsx` zeigt das Layout schon vor `startApp` (leerer Inhalt), damit beim
  Warten keine leere Seite steht.
- Eine fehlende oder ungültige `config.json` bleibt beim Dialog „falsch
  konfiguriert“.

## Schnittstellen

```ts
// core/backend/
type BackendFailureKind = "unauthorized" | "unreachable";           // zieht aus logging/BackendSink hierher
function failureKindOfStatus(status: number | "no-response"): BackendFailureKind | undefined;

interface ConnectionSettings { failuresBeforeWarning: number; retryIntervalSeconds: number; logoutAfterSeconds: number } // 1, 5, 300
interface ConnectionMonitor {
  report(kind: BackendFailureKind): void;     // Betrieb
  waitForBackend(): Promise<void>;            // Start
}
function createConnectionMonitor(options: {
  auth: Pick<Auth, "check" | "unauthorized">;
  banners: Banners;
  settings?: Partial<ConnectionSettings>;
  now?: () => number;                          // für Tests
  schedule?: (run: () => void, ms: number) => () => void;
}): ConnectionMonitor;

// core/auth/
Auth.check(options?: { timeoutMs?: number }): Promise<AuthState>;   // Abbruch, ohne Angabe wie bisher
```

- `src/app/logging/installBackendLogging.ts`: `BackendConnection.onUnauthorized`
  wird zu `onFailure(kind)`; die Log-Ausgabe meldet alles an dieselbe Stelle.
- `startApp` bekommt die Optionen `banners` (schon vorhanden) und, für Tests,
  Uhr und Timer der zentralen Stelle.

## Config

Abschnitt `api.connection` in `config.json`, alle Felder optional, ganze Zahlen
≥ 1: `failuresBeforeWarning` (Standard 1), `retryIntervalSeconds` (5),
`logoutAfterSeconds` (300). Schema, Typ, Doku und Beispiel-Config werden ergänzt.

## Banner und Texte

Texte in `core:connection.*` (de, en, fr) mit Mehrzahl (`_one`/`_other`); der
Zähler heißt `attempts`, die Zeit bis zur Abmeldung (Minuten ab zwei Minuten,
darunter Sekunden) steht in `count`.

| Banner | Art | Inhalt (de) |
|---|---|---|
| Verbindungswarnung im Betrieb | Warnung, ohne X, ohne Button | Titel „Keine Verbindung zum Server“; „Die Verbindung wird weiter geprüft. Fehlgeschlagene Versuche: {{attempts}}. Ohne Verbindung werden Sie nach {{count}} Minuten abgemeldet.“ |
| Verbindungswarnung beim Start | Warnung, ohne X, ohne Button | wie oben, letzter Satz: „Die Anwendung startet, sobald der Server antwortet.“ |
| Hinweis nach der Abmeldung | Info, mit X | „Sie wurden abgemeldet, weil die Verbindung zum Server verloren ging. Bitte melden Sie sich erneut an.“ |

Ein Banner „Verbindung wieder da“ ist nicht vorgesehen; das Verschwinden der
Warnung ist die Rückmeldung.

## Betroffene Dateien

- Neu: `src/core/backend/` (`failureKindOfStatus`, `createConnectionMonitor`),
  Tests unter `tests/implementation/unit/core/backend/`.
- Geändert: `src/core/auth/createAuth.ts` und `types.ts`,
  `src/core/logging/BackendSink.ts`, `src/core/api/createConnection.ts` und
  `types.ts`, `src/core/config/appConfig.schema.json` und `types.ts`,
  `src/core/i18n/locales/{de,en,fr}.json`, `src/core/index.ts`,
  `configs/config.example.json`, `src/app/startApp.ts`, `src/app/main.tsx`,
  `src/app/StartedView.tsx`, `src/app/logging/installBackendLogging.ts`,
  `tests/helpers/fakeAuth.ts` und die betroffenen Tests, Techdocs
  (`interfaces`, `configuration`, `architecture`).
- Vorübergehend (eigener Commit „temporär“, Rückbau per `git revert`):
  `src/app/dev/connectionSimulation/` mit Ersatz für `fetch` und Seite
  `/dev/core/connection`, ein Eintrag in `src/app/dev/devRoutes.ts` und ein
  Aufruf in `main.tsx`, jeweils nur im Dev-Modus. Der Core ändert sich dafür
  nicht; im Produktions-Build ist nichts davon enthalten.

## Einschränkungen und Entscheidungen

- Der Core importiert nichts aus `src/app` (Regel 1.3); Zugriff über
  `index.ts` (2.1); keine neue Abhängigkeit (9); Test-IDs der Dev-Seite beim
  Besitzer in `src/app/dev/` (7).
- Drei bestehende `startApp`-Tests („stoppt mit dem Hinweis, dass der Server
  nicht erreichbar ist“ nach Netzwerkfehler, 500 und 404) ändern bewusst ihre
  Aussage: Die App wartet, zeigt das Banner und startet, sobald das Backend
  antwortet.
- Entscheidungen und Gründe: Notizen von `TASK-040` (2026-10-09 bis
  2026-10-16), `TASK-042`, `TASK-043` und `STORY-005`.

## Nicht Teil dieser Spec

`STORY-010` (Test-Endpunkt im Backend; der Test nutzt `/isAuthenticated`), das
Avatar-Menü (`TASK-020`), ein Banner für die Erholung.
