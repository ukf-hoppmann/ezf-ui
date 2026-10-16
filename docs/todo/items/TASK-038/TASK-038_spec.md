# TASK-038 — Spec: Basis-API und Endpunkte der Plugins

Grundlage sind die Entscheidungen in den Notizen von TASK-036 (Block 3) und
TASK-038 (2026-10-14: ein Cache je Besitzer, Variante 2) sowie die
Architekturregeln 3.1, 5.1 und 5.3. Baut auf TASK-039 (Abschnitt `api` der
App-Config, Anmeldestelle) und TASK-037 (Store, `createAppStore`) auf.

## Ziel

Der Core stellt eine gemeinsame Verbindung zum Backend bereit: Adresse aus
`config.json`, Cookies, Behandlung von 401/407 und Erkennen von Fehlschlägen.
Jeder Besitzer (Core oder Plugin) baut darauf seine eigene API mit eigenem
Cache. Der Core trägt Cache und Middleware jedes aktiven Plugins unter dessen
ID in den einen Store ein. Das Beispiel-Plugin ruft den Endpunkt `version` des
Backends über seine eigene API auf.

## Neue Abhängigkeiten

Keine. RTK Query ist Teil von `@reduxjs/toolkit` (freigegeben und installiert
mit TASK-037).

## Gemeinsame Verbindung

Ein Objekt des Cores (Arbeitsname `connection`), erzeugt in `src/app` nach dem
Laden von `config.json` und der Anmeldestelle (Dependency Injection wie bei
Registry und Anmeldestelle). Es liegt außerhalb des Stores.

| Teil | Bedeutung |
|---|---|
| Adresse | `api.url` aus `config.json`; die Adresse eines Endpunkts ist `<url>/<endpunkt>` |
| Cookies | jede Anfrage mit `credentials: "include"` |
| 401 oder 407 | ruft `auth.unauthorized()` auf (Anmeldestelle aus TASK-039); die Anfrage endet mit einem Fehler der Art `unauthorized` |
| Keine Antwort (Netzwerkfehler) oder Status ab 500 | meldet `unreachable` an die Stelle für Fehlschläge; die Anfrage endet mit einem Fehler der Art `unreachable` |
| Andere Fehlerstatus (400, 404 …) | normaler Fehler der Anfrage; der Aufrufer behandelt ihn selbst, keine Meldung |
| Stelle für Fehlschläge | Parameter `onFailure(kind)` mit dem bestehenden Typ `BackendFailureKind` (`"unauthorized" \| "unreachable"`) der Log-Ausgabe. `src/app` reicht `unauthorized` an `auth.unauthorized()` weiter; `unreachable` bleibt bis TASK-040 ohne Reaktion. |

Die Einteilung entspricht der der Log-Ausgabe (`BackendSink`), damit TASK-040
beide Quellen gleich behandeln kann.

Die Verbindung kommt zur Laufzeit an die APIs, nicht beim Import:
`createAppStore` gibt sie dem Store als Zusatzargument der Thunk-Middleware
(`extraArgument`) mit, und die Basisabfrage jeder API liest sie bei jeder
Anfrage von dort. Es gibt keine globale Variable und keine Anmeldung beim
Import (Regel 3.2).

## Eigene API je Besitzer

Der Core exportiert die Bauhilfe `createPluginApi(ownerId, endpoints, options?)`.
Sie meldet nichts an; sie baut mit `createApi` von RTK Query ein API-Objekt
und gibt es zurück:

- `reducerPath` ist immer `<ownerId>.api` (z. B. `example.api`).
- Die Basisabfrage ist die der gemeinsamen Verbindung (siehe oben).
- `endpoints` ist die Funktion `(build) => ({ … })` von RTK Query; die Namen
  der Endpunkte wählt der Besitzer frei, die Hooks entstehen daraus wie
  gewohnt (`getVersion` → `useGetVersionQuery`).
- `options.tagTypes` (optional) sind die Tags für das Ungültigmachen des
  Caches der eigenen API.

Beispiel:

```ts
// src/plugins/example/api.ts
export const exampleApi = createPluginApi("example", (build) => ({
	getVersion: build.query<string, void>({
		query: () => ({ url: "version", responseHandler: "text" }),
	}),
}));
export const { useGetVersionQuery } = exampleApi;
```

Der Core selbst hat vorerst keine Endpunkte über RTK Query (die Anmeldestelle
ruft ihre Endpunkte direkt auf, TASK-039). Der Schlüssel `core.api` ist für
ihn vorgesehen.

## Feld in der Plugin-Definition

`PluginDefinition` bekommt das optionale Feld `api`: das von
`createPluginApi` gebaute Objekt.

- Ein Plugin hat höchstens eine API.
- `checkDefinition` bekommt die Plugin-ID als zweiten Parameter und prüft: Ist
  `api` angegeben, muss es ein Objekt mit `reducerPath` (String), `reducer`
  (Funktion) und `middleware` (Funktion) sein, und `reducerPath` muss genau
  `<plugin-id>.api` sein. Sonst ist das Plugin `failed` mit
  `definition-invalid` und einer englischen Meldung, z. B.
  `the definition is invalid: api.reducerPath is 'api', expected 'example.api'`.
- Wie jeder Ausfall einer Definition: Eintrag `error` im Log (Aktion
  `activate-plugin`), Sammelhinweis für den Nutzer nach dem Start
  (`PluginErrorNotice`), abhängige Plugins `blocked`, alle anderen laufen
  weiter.
- Die Prüfung fängt Plugins ab, die die Bauhilfe umgehen oder den Schlüssel
  von Hand falsch setzen; mit der Bauhilfe kann der Fehler nicht entstehen.

## Store

`createAppStore` (TASK-037) nimmt zusätzlich auf:

- je aktivem Plugin mit `api` den Cache unter `state["<plugin-id>.api"]` und
  die Middleware der API;
- die Verbindung als `extraArgument` der Thunk-Middleware;
- APIs des Cores als Liste (heute leer), nach demselben Muster unter
  `core.api`.

Abgeschaltete, blockierte und ausgefallene Plugins haben weder Cache noch
Middleware; ihre `index.ts` wird nicht geladen (Regel 3.5).

Der Cache lebt so lange wie die geladene Seite. Login und Logout laden die
Seite neu (TASK-039), deshalb gibt es kein eigenes Leeren des Caches
(Legacy-Fund `CleanCache` im Scope `migration`).

## Zugriff aus React und aus anderen Plugins

- Ein Plugin nutzt die Hooks seiner eigenen API direkt.
- Andere Plugins nutzen sie nur über die öffentliche API des Besitzers
  (`index.ts`) und nur, wenn sie ihn in `requires` haben (Regeln 5.1, 5.3).
  Die ESLint-Regel `architecture/boundaries` erzwingt das schon.

## Beispiel-Plugin

- `example` bekommt die API aus dem Beispiel oben mit dem Endpunkt `version`
  (Backend: `GET /version`, prüft kein Token, antwortet mit Text).
- Seine Seite `overview` zeigt die Version des Backends an: während des Ladens
  einen Hinweis, bei Erfolg die Version, bei einem Fehler einen kurzen Text.
  Test-ID nach Regel 7 als Konstante des Plugins: `example.backend-version`.
  Texte in de, en, fr.
- In den Tests antwortet ein Mock (Fake-`fetch`), im Dev-Server das echte
  Backend unter `https://backend.et.localhost`.
- Das Plugin bleibt Vorlage ohne Fachlogik.

## Fehlerfälle

| Fall | Ergebnis |
|---|---|
| `api` ist kein gültiges API-Objekt | Plugin `failed` (`definition-invalid`), Log `error`, Sammelhinweis, abhängige Plugins `blocked` |
| `api.reducerPath` ist nicht `<plugin-id>.api` | wie oben, die Meldung nennt den erwarteten Schlüssel |
| Anfrage bekommt 401 oder 407 | `auth.unauthorized()`, Login-Seite statt App-Rahmen (TASK-039); die Anfrage endet mit Fehler |
| Keine Antwort oder Status ab 500 | Fehler der Anfrage, Meldung `unreachable` an die Stelle für Fehlschläge; Reaktion folgt mit TASK-040 |
| Anderer Fehlerstatus | Fehler der Anfrage, Behandlung durch den Aufrufer |
| Plugin abgeschaltet oder blockiert | kein Cache, keine Middleware, kein Fehler |

## Tests

Vitest, ohne echtes Backend (Fake-`fetch`):

- Verbindung: Adresse `<url>/<endpunkt>`, Cookies mitgesendet; 401 und 407 →
  `auth.unauthorized()` und Fehler; Netzwerkfehler und 500 → `unreachable` an
  `onFailure`; 404 → Fehler ohne Meldung.
- `createPluginApi`: `reducerPath` ist `<ownerId>.api`; Anfragen laufen über
  die Verbindung aus dem Store.
- `checkDefinition`: `api` fehlt (gültig), gültig, kein API-Objekt,
  falscher `reducerPath` (`definition-invalid` mit erwartetem Schlüssel).
- `createAppStore`: Cache je aktivem Plugin unter `<plugin-id>.api`, keiner
  für abgeschaltete, blockierte, ausgefallene Plugins und Plugins ohne `api`;
  zwei Plugins mit gleichnamigen Endpunkten stören sich nicht.
- Integration mit `example`: eingeschaltet zeigt die Seite die Version aus dem
  Mock; Fehler des Mocks → Fehlertext; abgeschaltet gibt es `example.api` im
  Store nicht.

## Dokumentation

- `interfaces`: Feld `api` in der Tabelle der Plugin-Definition,
  `createPluginApi` und gemeinsame Verbindung (Core-API), Zugriff auf APIs
  anderer Plugins, Test-ID `example.backend-version`.
- `architecture`: Komponente Backend-Verbindung, eine API mit Cache je
  Besitzer, Datenfluss einer Anfrage (Verbindung, 401/407, Fehlschläge).

## Nicht Teil dieses Tasks

- Reaktion auf Verbindungsverlust (TASK-040).
- Endpunkte des Cores über RTK Query; die Anmeldestelle bleibt bei ihren
  direkten Aufrufen (TASK-039).
- Erstes echtes gemeinsames Plugin und die Übersicht „Module und
  Abhängigkeiten“ (mit dem ersten echten Fall, TASK-036 Block 3).
