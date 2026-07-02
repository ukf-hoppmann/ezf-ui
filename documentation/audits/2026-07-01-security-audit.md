# Security-Audit: Frontend-Code und Frontend-Konfiguration

Stand: 2026-07-01

Dieser Bericht bewertet Security-Risiken im aktuellen Worktree. Geprueft wurden Frontend-Code, Auth-/Route-Handling, API-Konfiguration, Logging, Redirects, Query-Building und sichtbare Rendering-Risiken. Nicht geprueft wurden Dependency-Advisories, `node_modules`, Docker/Deploy und Backend-Implementierung.

## Kurzfazit

Die groessten Risiken liegen nicht in direkter DOM-XSS-Verwendung, sondern in Auth-State, clientseitig ausgelieferter Konfiguration und Logging. Der Code setzt Nutzer im Frontend standardmaessig als eingeloggt, nutzt oeffentlich gebuendelte `VITE_*`-Werte als API-Konfiguration, postet Logs mit potenziell sensiblen Objekten und verwendet Cookie-basierte Requests ohne sichtbaren CSRF-Mechanismus im Frontend.

## Findings

### 1. Kritisch: Frontend startet standardmaessig als eingeloggt

Referenzen: `src/Redux/Auth/AuthSlice.ts:11`, `src/Redux/Auth/AuthSlice.ts:13`, `src/Views/Basics/LogIn/RequireAuth.tsx:12`, `src/Views/Basics/LogIn/RequireAuth.tsx:14`

`auth.isLoggedIn` startet mit `true`. `RequireAuth` schuetzt Views nur anhand dieses Redux-Flags. Dadurch gelten geschuetzte Routen nach App-Start zunaechst als freigeschaltet, bis ein API-Request eine 401/407-Antwort erzeugt und die Middleware den Zustand korrigiert.

Impact: Geschuetzte UI-Bereiche koennen ohne vorherige Auth-Validierung gerendert werden. Wenn irgendwo gecachte oder bereits im Client vorhandene Daten existieren, koennen sie sichtbar werden. Selbst wenn das Backend korrekt blockiert, ist das Frontend-Sicherheitsmodell irrefuehrend und fehleranfaellig.

### 2. Kritisch: Login-Callback markiert jede Route-Ausfuehrung als authentifiziert

Referenzen: `src/Views/Basics/LogIn/LoginCallback.tsx:8`, `src/Views/Basics/LogIn/LoginCallback.tsx:10`, `src/Views/Basics/LogIn/LoginCallback.tsx:17`, `src/Views/Basics/LogIn/LoginCallback.tsx:22`

`LoginCallback` dispatcht `setIsLoggedIn(true)` direkt beim Rendern. Es gibt in diesem Component keine sichtbare Pruefung eines Tokens, eines Server-Callbacks oder eines Session-Validierungsendpunkts.

Impact: Ein direkter Besuch von `/loginCallback` kann den Frontend-Auth-State auf eingeloggt setzen. Das ist besonders kritisch in Kombination mit Finding 1, weil der Client Authentifizierung als lokalen UI-Zustand behandelt.

### 3. Hoch: Login-Flow setzt Auth-State vor der externen Authentifizierung

Referenzen: `src/Views/Basics/LogIn/LoginMainView.tsx:30`, `src/Views/Basics/LogIn/LoginMainView.tsx:34`, `src/Views/Basics/LogIn/LoginMainView.tsx:35`, `src/Views/Basics/Navigation/MenuElements/LoginMenu.tsx:13`, `src/Views/Basics/Navigation/MenuElements/LoginMenu.tsx:15`, `src/Views/Basics/Navigation/MenuElements/LoginMenu.tsx:16`

Login-Button und Login-Menue setzen `isLoggedIn` auf `true`, sobald eine Login-URL geliefert wird, bevor der Nutzer die externe Authentifizierung abgeschlossen hat.

Impact: Abgebrochene oder fehlgeschlagene externe Logins koennen im Frontend trotzdem kurzzeitig oder dauerhaft als erfolgreich erscheinen. Die Korrektur haengt erst von spaeteren API-Fehlern ab.

### 4. Hoch: API-Key wird als `VITE_API_KEY` clientseitig ausgeliefert

Referenzen: `configs/envs/.env.dev:6`, `configs/envs/.env.test:6`, `configs/envs/.env.prod:6`, `src/General/Config/Config.ts:47`, `src/General/Config/Config.ts:51`, `src/Redux/Auth/AuthApi.ts:10`, `src/Redux/Auth/AuthApi.ts:11`, `src/Redux/Auth/AuthApi.ts:23`

Der API-Key liegt in `VITE_API_KEY`. Vite buendelt `VITE_*`-Variablen in den Browser-Code; der Wert ist daher oeffentlich. Zusaetzlich steht in allen Env-Dateien derselbe Beispielwert `1234`.

Impact: Falls dieser Header als Geheimnis oder Authentifizierungsfaktor gedacht ist, bietet er keinen Schutz. Jeder Nutzer kann den Key aus dem gebauten Frontend oder den Netzwerkrequests auslesen.

### 5. Hoch: Prod-Konfiguration nutzt Debug-Logging und unsichere API-Basis

Referenzen: `configs/envs/.env.prod:3`, `configs/envs/.env.prod:6`, `configs/envs/.env.prod:9`, `configs/envs/.env.prod:10`, `src/General/Config/Config.ts:62`, `src/General/Config/Config.ts:64`, `src/Redux/Api/ApiConstants.ts:80`

Die Prod-Env enthaelt `VITE_API_BASE_URL=http://someHoste`, `VITE_LOG_LEVEL=debug` und `VITE_DEBUG=true`. Die API-Basis wird daraus direkt zusammengesetzt.

Impact: Wenn diese Datei fuer produktive Builds verwendet wird, entstehen HTTP-Requests statt HTTPS-Requests und sehr umfangreiche Debug-Logs. Bei Cookie-basierter Authentifizierung ist HTTP besonders kritisch, weil Transport- und Cookie-Schutz dann vom Deployment abhaengen.

### 6. Hoch: Objekt-Logging postet standardmaessig potenziell sensible Daten

Referenzen: `src/General/Logging/logger.tsx:84`, `src/General/Logging/logger.tsx:91`, `src/General/Logging/logger.tsx:124`, `src/General/Logging/logger.tsx:131`, `src/General/Logging/logger.tsx:155`, `src/General/Logging/logger.tsx:157`, `src/Redux/LoggingAndUserinteractions/LoggingApi.ts:23`, `src/Redux/LoggingAndUserinteractions/LoggingApi.ts:28`

`objectLogger` hat `post = true` als Default. Der Basis-Logger postet Logs an `persistUiLog`. Es gibt keine sichtbare Redaction fuer Patientendaten, Prozessdaten, Formulardaten oder IDs.

Impact: Sobald Code ein Objekt loggt, kann dieses Objekt an das Logging-Backend uebertragen werden. Bei medizinischen oder patientenbezogenen Daten ist das ein hohes Datenschutz- und Security-Risiko.

### 7. Hoch: Konkrete Aufrufer loggen Patient-/Form-Kontext

Referenzen: `src/Views/PatientManager/Overview/PatientOverview/PatientCoreDataView/PatientCoreDataView.tsx:156`, `src/Views/PatientManager/Overview/PatientOverview/PatientCoreDataView/PatientCoreDataView.tsx:157`, `src/Views/PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormChildView.tsx:253`, `src/Views/PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormChildView.tsx:257`, `src/Views/PatientManager/Overview/PatientOverview/PatientTable.tsx:37`, `src/Views/PatientManager/Overview/PatientOverview/PatientTable.tsx:40`, `src/Views/PatientManager/Overview/ProcessOverview/ProcessOverviewMainView.tsx:51`, `src/Views/PatientManager/Overview/ProcessOverview/ProcessOverviewMainView.tsx:55`

Patienten- und Prozessflows loggen Response-Objekte, `postArgs` und PIZ-nahe Identifikatoren. Der Child-Form-Fehlerpfad loggt `postArgs`, die `patientId`, `processId`, `processValueId` und das `childForm`-Objekt enthalten.

Impact: Fehlerfaelle und Debug-Szenarien koennen besonders sensible Formularinhalte in Logs schreiben. Das Risiko steigt durch `VITE_LOG_LEVEL=debug` in allen Env-Dateien.

### 8. Hoch: Cookie-basierte API-Requests ohne sichtbaren CSRF-Mechanismus

Referenzen: `src/Redux/Api/BaseApis.ts:7`, `src/Redux/Api/BaseApis.ts:9`, `src/Redux/Auth/AuthApi.ts:7`, `src/Redux/Auth/AuthApi.ts:9`, `src/Redux/Api/PatientManager/PatientManagerApi.ts:145`, `src/Redux/Api/PatientManager/PatientManagerApi.ts:193`

Die API-Clients senden `credentials: 'include'`. Mutierende Endpunkte posten Patient-, Prozess- und Child-Form-Daten. Im Frontend ist kein CSRF-Token, XSRF-Header oder vergleichbarer Schutzmechanismus sichtbar.

Impact: Wenn das Backend ausschliesslich Cookie-Auth nutzt und nicht selbst SameSite/CSRF sauber erzwingt, koennen mutierende Requests CSRF-anfaellig sein. Dieser Befund muss mit dem Backend-Setup validiert werden.

### 9. Mittel: Redirect-URLs aus Backend-Antworten werden ungeprueft verwendet

Referenzen: `src/Views/Basics/LogIn/LoginMainView.tsx:33`, `src/Views/Basics/LogIn/LoginMainView.tsx:35`, `src/Views/Basics/LogIn/LoginMainView.tsx:57`, `src/Views/Basics/LogIn/LoginMainView.tsx:59`, `src/Views/Basics/Navigation/MenuElements/LoginMenu.tsx:13`, `src/Views/Basics/Navigation/MenuElements/LoginMenu.tsx:16`, `src/Views/Basics/Navigation/MenuElements/LoginMenu.tsx:35`, `src/Views/Basics/Navigation/MenuElements/LoginMenu.tsx:38`

Login- und Logout-URLs aus API-Antworten werden direkt per `window.location.replace(...)` verwendet. Im Client gibt es keine Allowlist fuer erwartete Origins oder Pfade.

Impact: Wenn die URL-Endpoints kompromittiert oder falsch konfiguriert sind, kann der Client Nutzer auf beliebige Ziele weiterleiten. Das ist primaer ein Backend-/Config-Vertrauensproblem, aber der Client verstaerkt es durch fehlende Validierung.

### 10. Mittel: Externer Superset-Link ohne URL-Validierung und ohne `noopener`

Referenzen: `configs/envs/.env.dev:14`, `configs/envs/.env.test:14`, `configs/envs/.env.prod:14`, `src/General/Config/Config.ts:75`, `src/General/Config/Config.ts:76`, `src/Views/Basics/Navigation/MenuElements/SupersetMenuEntry.tsx:11`, `src/Views/Basics/Navigation/MenuElements/SupersetMenuEntry.tsx:18`

Die Superset-URL kommt aus clientseitiger Config und wird direkt mit `window.open(supersetUrl)` geoeffnet. Der Aufruf setzt keine `noopener`-/`noreferrer`-Option und validiert die URL nicht.

Impact: Bei fehlerhafter oder manipulierter Config kann eine externe Seite Zugriff auf `window.opener` bekommen und die Ursprungsseite navigieren. Das ist ein klassisches Reverse-Tabnabbing-Risiko.

### 11. Mittel: Filter-Ausdruecke enthalten ungeescapte Nutzerwerte in eigener Query-DSL

Referenzen: `src/Views/Basics/BasicElements/BaseTable/JsonFilterBuilder.ts:83`, `src/Views/Basics/BasicElements/BaseTable/JsonFilterBuilder.ts:87`, `src/Views/Basics/BasicElements/BaseTable/JsonFilterBuilder.ts:273`, `src/Views/Basics/BasicElements/BaseTable/JsonFilterBuilder.ts:274`, `src/Redux/Api/PatientManager/PatientManagerApi.ts:85`, `src/Redux/Api/PatientManager/PatientManagerApi.ts:91`, `src/Redux/Api/PatientManager/PatientManagerApi.ts:135`, `src/Redux/Api/PatientManager/PatientManagerApi.ts:141`

Der aktive Tabellenfilter serialisiert JSON und base64-kodiert es. Innerhalb dieses JSON werden Filterausdruecke aber als eigene String-DSL gebaut, z.B. `condition.type + "+" + condition.filter`. Nutzerwerte werden nicht sichtbar escaped oder strukturiert getrennt.

Impact: Base64 schuetzt nicht vor semantischer Injection im Backend-Parser. Wenn das Backend die Expression anhand von `+`, `AND`, Operatornamen oder aehnlichen Tokens parst, koennen speziell gebaute Filterwerte Bedingungen verfremden. Die `colDefs`-Pruefung reduziert Column-Injection, loest aber nicht Value-Injection.

### 12. Niedrig: Environment- und externe URLs werden in der Konsole ausgegeben

Referenzen: `src/Views/Basics/Navigation/Routes.tsx:19`, `src/Views/Basics/Navigation/Routes.tsx:20`, `src/Views/Basics/Navigation/MenuElements/SupersetMenuEntry.tsx:12`, `src/Views/ProcessBuilder/SaveTemplateButton.tsx:31`

Mehrere Stellen schreiben Konfiguration oder Prozessdaten per `console.log`. Besonders `SaveTemplateButton` loggt das gesamte Prozess-Template vor dem Speichern.

Impact: Console-Logs sind fuer Nutzer mit DevTools sichtbar und koennen in Support-/Browser-Logging-Workflows landen. Das ist niedriger als serverseitiges Log-Posting, aber fuer sensible Prozess- und Patientenkontexte trotzdem relevant.

## Positive Beobachtungen

- Es wurde keine direkte Verwendung von `dangerouslySetInnerHTML`, `innerHTML`, `eval` oder `new Function` im produktiven Code gefunden.
- Alert- und Confirmation-Modals rendern Backend-Meldungen als React-Text, nicht als HTML. Dadurch ist der direkte DOM-XSS-Pfad an diesen Stellen nicht sichtbar.
- Der aktive JSON-Filter prueft Spalten gegen `colDefs`; das reduziert Risiken durch beliebige Column-IDs.

## Empfohlene Priorisierung

1. Auth-State umstellen: Default nicht eingeloggt, explizite Session-Validierung auf App-Start und im Login-Callback.
2. `VITE_API_KEY` nicht als Geheimnis behandeln; falls ein echter API-Key noetig ist, darf er nicht im Browser liegen.
3. Produktive Env-Werte haerten: HTTPS-Basis, kein Debug-Logging in Prod, keine Placeholder-Hosts.
4. Logging redigieren: Patient-/Form-/Prozessdaten und IDs nicht ungefiltert posten; `post` nicht als Default fuer Objekt-Logs.
5. Cookie-basierte Mutations gegen CSRF absichern und Backend-Vertrag dokumentieren.
6. Redirect- und externe URLs per Allowlist validieren; `window.open` mit `noopener,noreferrer` verwenden.
7. Filterausdruecke strukturiert modellieren oder Value-Encoding klar vom Backend-Parser trennen.

## Nicht Teil dieses Audits

- Keine Aussage zu bekannten CVEs in Dependencies.
- Keine Aussage zur Backend-Autorisierung, Cookie-Policy, SameSite/Secure/HttpOnly-Flags oder Server-CSRF-Pruefung.
- Keine Docker-, nginx- oder Deployment-Pruefung.
- Keine Penetrationstests und keine Laufzeitpruefung im Browser.
