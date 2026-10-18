# TASK-038 — Basis-API und Endpunkte der Plugins

## 2026-10-09 — Entscheidungen aus TASK-036

### Decided

- Ein gemeinsamer Zugang zum Backend im Core (RTK Query); Core und Plugins melden dort ihre Endpunkte an. Der Cache liegt im Store.
- Jeder Endpunkt gehört dem, der ihn braucht, und liegt unter dessen ID (Architekturregel 5.1); Kollisionen gleichnamiger Endpunkte verschiedener Plugins sind technisch ausgeschlossen.
- Gemeinsam genutzte Endpunkte eng verwandter Plugins liegen in einem gemeinsamen Plugin, das beide in `requires` haben (Regel 5.3, Beispiel `processes` für ProcessManager und ProcessBuilder); wer keine Abhängigkeit will, bringt eigene Endpunkte mit.
- Backend-Adresse: eine vollständige URL im Abschnitt `api` von `config.json` (TASK-039 legt den Abschnitt an); die Log-Ausgabe nutzt dieselbe Adresse.
- Jede 401 oder 407 einer Anfrage geht an die Anmeldestelle des Cores (TASK-039), die zur Login-Seite führt. Fehlschläge ohne Antwort sind für TASK-040 erkennbar.
- Beispiel-Plugin: in den Tests antwortet ein Mock, im Dev-Server der echte Endpunkt `version` des Backends (prüft kein Token).
- Legacy-Fund: drei API-Objekte und zentrale Endpunktliste `ApiConstants` werden nicht übernommen.
- Details und Gründe: Notizen von TASK-036, Block 3.

## 2026-10-09 — Offene Frage vor der Spec: ein Cache für alle oder einer je Besitzer

### Discussed

- RTK Query leitet die Namen der Hooks aus den Namen der Endpunkte ab (`getVersion` → `useGetVersionQuery`). Ein vom Core vorangestelltes Präfix mit der Plugin-ID würde diese Namen zerstören.
- Ein Plugin kann Endpunkte nicht beim Import seiner `index.ts` an eine gemeinsame API anhängen (`injectEndpoints` verändert ein geteiltes Objekt), weil der Import keine Seiteneffekte haben darf (Regel 3.2); das gilt auch, wenn ein Plugin die öffentliche API eines gemeinsamen Plugins wie `processes` importiert.
- Variante 1, eine gemeinsame API mit einem Cache: Endpunkte werden beim Start vom Core angehängt; die Namen müssen über alle Plugins eindeutig sein und werden geprüft (gleicher Name → Plugin `failed`). Typisierte Hooks kommen nur über einen Umweg zum Plugin zurück.
- Variante 2, eine API je Besitzer mit gemeinsamer Verbindung: Der Core stellt die gemeinsame Verbindung bereit (Adresse aus `config.json`, Cookies, 401/407 an die Anmeldestelle, Fehlschläge für TASK-040); jedes Plugin erzeugt damit seine eigene API (`createApi` ohne Seiteneffekt) und nennt sie in seiner Definition. Der Core hängt Cache und Middleware je aktivem Plugin in den Store, unter dem Namensraum des Plugins. Namenskollisionen sind ausgeschlossen, die Hooks sind direkt typisiert. Gemeinsam genutzte Endpunkte liegen ohnehin in einem gemeinsamen Plugin (Regel 5.3), dort auch ihr Cache und ihre Tags.

### Open

- Variante 1 oder 2 (Empfehlung: 2). Mit Variante 2 bleibt „ein gemeinsamer Zugang“ die gemeinsame Verbindung im Core, die Caches liegen je Besitzer.
- Schlüssel des API-Caches im Store bei Variante 2, z. B. `<plugin-id>.api` neben dem Fach `<plugin-id>`.
- Vorschlag zu den Abhängigkeiten: TASK-037 und TASK-038 hängen von TASK-039 ab (Startablauf, `api.url`, Anmeldestelle), TASK-038 zusätzlich von TASK-037 (Store). Umsetzung in der Reihenfolge TASK-039, TASK-037, TASK-038.

## 2026-10-14 — Entscheidung: ein Cache je Besitzer (Variante 2)

### Discussed

- Variante 1 (eine gemeinsame API, ein Cache) entspricht dem Ansatz in src_old (BaseMolgenApi, Endpunkte per enhanceEndpoints angehängt).
- Abhängige Plugins nutzen Daten eines anderen Plugins über dessen öffentliche API (Hooks, Selektoren), nicht über dessen Endpunkte.

### Decided

- Variante 2: Der Core stellt die gemeinsame Verbindung (Adresse aus config.json, Cookies, 401/407 an die Anmeldestelle, Fehlschläge für TASK-040).
- Jeder Besitzer (Core oder Plugin) erzeugt seine eigene API ohne Seiteneffekt und nennt sie in seiner Definition; der Core trägt Cache und Middleware je aktivem Plugin unter dessen Namen in den einen Store ein. Ein Store, getrennte Fächer.

### Open

- Schlüssel des API-Caches im Store (Vorschlag <plugin-id>.api); wird in der Spec festgelegt.
- Wortlaut von Regel 3.1 ("API endpoint injection") an Variante 2 anpassen.

## 2026-10-14 — Regeln 3.1 und 5.3, Aktivierung gemeinsamer Plugins

### Discussed

- Zwei Mechanismen für geteilte Daten: (1) echte Abhängigkeit – das Kind hat den Elternteil in requires und nutzt dessen öffentliche API; (2) unabhängige Plugins mit gemeinsamer Datenbasis – die Daten liegen in einem eigenen Plugin, das beide in requires haben (z. B. processes für ProcessManager und ProcessBuilder).
- Automatisches Einschalten benötigter Plugins (Variante B) gegen ausdrückliche Freigabe in der Konfiguration (Variante A).

### Decided

- Regel 3.1: Die Plugin-Definition enthält die eigene API (Endpunkte und Cache auf der Verbindung des Cores) statt „API endpoint injection“.
- Regel 5.3 nennt beide Mechanismen ausdrücklich.
- Aktivierung bleibt ausdrücklich (Variante A): Jedes Plugin, auch ein reines Daten-Plugin, muss in der Konfiguration freigegeben sein. Sonst würden bewusst abgeschaltete Plugins versehentlich eingeschaltet; ein Kind ohne aktiven Elternteil bleibt aus (requires-disabled, Regel 3.4).

## 2026-10-14 — Schlüssel des API-Caches und Spec

### Discussed

- RTK Query legt den Schlüssel (reducerPath) beim Erzeugen der API im Plugin-Code fest; der Core kann ihn nicht wie beim Fach nachträglich bestimmen.

### Decided

- Schlüssel <plugin-id>.api, für den Core core.api.
- Bauhilfe createPluginApi(ownerId, …) des Cores setzt den Schlüssel und die gemeinsame Verbindung; sie meldet nichts an, die API kommt wie alles andere über das Feld api der Plugin-Definition.
- checkDefinition prüft den Schlüssel; falsch → Plugin failed (definition-invalid), Log error, Sammelhinweis.
- Die Verbindung kommt zur Laufzeit über das extraArgument des Stores an die APIs.
- Spec geschrieben; Spec von TASK-037 im Satz zu den Fächern des Cores angepasst.

## 2026-10-14 — Selbst ergänzte Punkte der Spec geprüft

### Discussed

- Ungültigmachen fremder Caches: Der Besitzer kann Mutationen oder Aktionen zum Ungültigmachen (api.util.invalidateTags) über seine index.ts freigeben; Vorgabe „nicht das ganze API-Objekt freigeben“ erwogen.

### Decided

- Freigegeben vom Projektverantwortlichen: Status ab 500 zählt als unreachable, andere Fehlerstatus behandelt der Aufrufer; Anmeldestelle bleibt bei direkten Aufrufen, core.api nur reserviert; kein eigenes Leeren des Caches; Beispiel-Plugin zeigt die Backend-Version (example.backend-version).
- Keine neue Vorgabe zum Freigeben von Tags in dieser Spec: für TASK-038 nicht relevant, die Regeln 2.1, 5.1, 5.3 decken es ab. Grundsatz: andere nutzen nur, was der Besitzer freigibt; wie fein ein Daten-Plugin freigibt, wird mit dem ersten echten gemeinsamen Plugin entschieden.

## 2026-10-14 — Umsetzung abgeschlossen (Abschnitte 1 bis 7 des Plans)

### Discussed

- RTK Query meldet Antworten ohne JSON (z. B. eine HTML-Seite eines Gateways bei 502) als PARSING_ERROR mit dem Status in originalStatus. Ohne Beachtung von originalStatus würden 401/407/5xx dann nicht erkannt.
- Ein vom Aufrufer abgebrochener Request endet bei fetch mit einem Fehler ohne Antwort und würde fälschlich als unreachable gemeldet.
- Der Typ AppStore (EnhancedStore<AppState>) nahm keine Thunks an, die Anfragen der APIs sind aber Thunks. Er trägt jetzt das ThunkDispatch mit StoreExtra; kein Cast nötig.
- Die Statuscodes 401/407 stehen nun an drei Stellen (createAuth, BackendSink, createConnection).

### Decided

- createConnection({ url, onFailure, fetch? }) baut auf fetchBaseQuery auf (Adresse <url>/<Endpunkt>, credentials include). Der Fehler der Anfrage trägt kind (unauthorized | unreachable); onFailure kommt einmal je gescheiterter Anfrage.
- Einordnung: 401/407 = unauthorized; Status ab 500, Netzwerkfehler und Zeitüberschreitung = unreachable; PARSING_ERROR zählt nach originalStatus; andere Fehlerstatus und abgebrochene Anfragen ohne kind und ohne onFailure.
- createPluginApi(ownerId, endpoints, options?) setzt reducerPath <ownerId>.api; die Basisabfrage liest die Verbindung bei jeder Anfrage aus dem extraArgument des Stores. Fehlt sie, endet die Anfrage mit einem klaren Fehler.
- createAppStore verlangt connection (Pflicht) und nimmt coreApis (Liste, heute leer) unter deren eigenem reducerPath auf; doppelte Schlüssel werfen.
- checkDefinition(module, pluginId) prüft das Feld api (Objekt mit reducerPath, reducer, middleware; reducerPath genau <Plugin-ID>.api), Meldung in englischer Form: `api.reducerPath` is 'x', expected '<id>.api'.
- startApp erzeugt die Verbindung nach dem Start der Plugins und leitet unauthorized an auth.unauthorized() weiter; unreachable bleibt bis TASK-040 ohne Reaktion. Testoption StartAppOptions.connection.fetch.
- Das Beispiel-Plugin exportiert den Hook der API nicht über index.ts (noch kein Nutzer, Scope migration 3.2).
- Die Doppelung der Statuscodes 401/407 wird in diesem Task nicht zusammengeführt; Vorschlag an den Projektverantwortlichen im Abschlussbericht.

### Open

- Optional: die Statuscodes 401/407 aus createAuth, BackendSink und createConnection an einer Stelle bündeln (eigener Task).
- Optische Prüfung der Seite example/overview im Browser mit echtem Backend steht aus, sie braucht eine Anmeldung über Keycloak. GET /version des Backends antwortet 200 text/plain.

## 2026-10-14 — Doppelung der Statuscodes 401/407: Entscheidung

### Discussed

- Die Einordnung Status zu Art (nicht angemeldet, nicht erreichbar) steht in createAuth, BackendSink und createConnection.

### Decided

- Projektverantwortlicher (2026-10-14): kein eigener Task; das Zusammenführen wird in TASK-040 mitgenommen (Details in den Notizen von TASK-040). Der offene Punkt aus dem Eintrag 'Umsetzung abgeschlossen' ist damit erledigt.
