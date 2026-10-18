# TASK-036 — Konzept Store, API und Auth klären und spezifizieren

## 2026-10-09 — Fragenkatalog

### Discussed

- Bestand: `src/app/main.tsx` lädt die Config vor allem anderen und zählt eine geladene Config als angemeldet (Platzhalter). `installBackendLogging` sendet an `persistLogFromUi` gegen einen Mock und reagiert noch nicht auf Fehlschläge.
- `src_old`: drei getrennte `createApi` (`BaseMolgenApi`, `authApi`, `miscApi`) mit gleicher `baseQuery`; Backend-Adresse aus `config.json` (`api.baseUrl`, `api.port`, `api.baseUrlExtension`); `isLoggedIn` startet als `true`, erst eine 401/407-Antwort führt per `window.location.replace` zum Login; der Login holt eine LDAP-Adresse vom Backend (`getLoginUrl`) und leitet dorthin; `validateToken` wird nur in der Middleware erwähnt, als Endpunkt gibt es ihn nicht.

### Open

- Block 1, Start und Anmeldung: Reihenfolge von Config und Login; wo die Backend-Adresse steht; woran die App beim Start erkennt, ob sie angemeldet ist.
- Block 2, Technik: Redux Toolkit mit RTK Query (neue Pakete `@reduxjs/toolkit`, `react-redux`) oder Alternative; eine gemeinsame API-Basis statt drei.
- Block 3, Login-Ablauf: Login-Seite unter `/core/login`, Rückkehr zur ursprünglichen Adresse nach dem Login, Logout vor TASK-020, Leeren des Caches beim Login.
- Block 4, Legacy-Funde aus `src_old/Redux` (z. B. `isLoggedIn: true` als Startwert, Endpunktnamen zentral in `ApiConstants` statt beim Besitzer, Theme-Slice im Store, `content-type: plain/text`).

## 2026-10-09 — Block 1: Technik für Store und API

### Discussed

- Reihenfolge der Besprechung: 1 Technik, 2 Store, 3 API, 4 Start und Anmeldung, 5 Login-Ablauf; Legacy-Funde jeweils beim passenden Block.
- Optionen: Redux Toolkit mit RTK Query (wie `src_old`), Zustand mit TanStack Query, eigene Lösung mit Context und `fetch`.

### Decided

- Redux Toolkit mit RTK Query: ein globaler Store, Plugins hängen Slices (`combineSlices().inject`) und Endpunkte (`injectEndpoints`) an; passt zu Architekturregel 3.1 und 5.
- Neue Laufzeit-Abhängigkeiten freigegeben (Regel 9): `@reduxjs/toolkit` (2.13) und `react-redux` (9.3). Installiert wird mit der Umsetzung.
- `redux` und `@types/react-redux` werden nicht direkt installiert (transitiv bzw. überflüssig); als Legacy-Fund im Scope `migration` eingetragen.

## 2026-10-09 — Block 2: Store

### Discussed

- Der Bestand legt das Muster schon fest: leichte Definition je aktivem Plugin (Architekturregel 3.1, 3.5), Registry einmal je Start und unveränderlich, keine Deaktivierung zur Laufzeit (TASK-005), Namensraum vergibt der Core (Texte per `addResourceBundle` unter der Plugin-ID), Router einmal nach der Registry gebaut, Logging und Dialoge außerhalb des Stores (STORY-007).

### Decided

- Die Definition bekommt ein Feld für den Reducer des Plugins; `src/app` baut den Store einmal je Start nach der Registry aus `registry.active()` und vor dem Rendern. Kein nachträgliches Einhängen nötig.
- Der Core legt das Fach unter die Plugin-ID; ein Plugin wählt den Namen nicht. Ein ungültiger Reducer macht das Plugin `failed` (`definition-invalid`). Abschlusskriterium von TASK-037 entsprechend angepasst.
- Der Core hat vorerst kein eigenes Fach: Hell/Dunkel merkt sich MUI selbst (TASK-019, Legacy-Fund `ThemeSlice`); gemeinsamer Zustand wie der aktuelle Patient kommt mit STORY-006; der Anmeldezustand wird in Block 4 entschieden. Ausnahme: der Cache der Basis-API (Block 3).

## 2026-10-09 — Block 3: Verbindung zum Backend

### Discussed

- Im alten Stand drei gleich eingerichtete Zugänge (`BaseMolgenApi`, `authApi`, `miscApi`) und alle Endpunktnamen zentral in `ApiConstants`.
- Gleichnamige Endpunkte zweier Plugins: bei RTK Query gewinnt der erste, der zweite wird ignoriert.
- Teilen eines Endpunkts zwischen eng verwandten Plugins (ProcessManager, ProcessBuilder): A nutzt den des anderen, B jeder eigener, C gemeinsame Domäne im Core, D eigenes Plugin für die gemeinsamen Daten.
- Dreiteilung der Backend-Adresse: im Code keine Unterscheidung nach Dev, Test, Prod; nur ein fehlender Port wird weggelassen. Früher aus `.env` (Dev: `http://localhost`, `8081`, `ezfBackend`), seit Juli aus `config.json`.

### Decided

- Ein gemeinsamer Zugang im Core; Core und Plugins melden dort ihre Endpunkte an. Der Cache liegt in einem Bereich des Stores, der dem Core gehört.
- Jeder Endpunkt gehört dem, der ihn braucht; der Core setzt die Plugin-ID vor den Namen, damit es keine Kollisionen gibt.
- Gemeinsam genutzte Endpunkte und Daten eng verwandter Plugins liegen in einem eigenen Plugin, das beide in `requires` haben (Beispiel: `processes` für ProcessManager und ProcessBuilder). Wer keine Abhängigkeit will, bringt eigene Endpunkte mit.
- Backend-Adresse als eine vollständige Adresse im neuen Abschnitt `api` der App-Config (`config.json`), keine Dreiteilung. Die Log-Ausgabe nutzt dieselbe Adresse.
- Beispiel-Plugin: in den Tests antwortet ein Mock, im Dev-Server der echte Endpunkt `version` des laufenden Backends.

### Open

- Anpassung der Architekturregeln (5.1, 5.3) für Endpunkte und gemeinsame Plugins; Freigabe durch den Projektverantwortlichen.
- Übersicht der Module mit Gruppen und Abhängigkeiten für Menschen: Ort und Pflege.
- Auswirkung auf STORY-006 (fachliche Domänen im Core): ob z. B. die Patienten-Domäne ebenfalls ein gemeinsames Plugin wird.

## 2026-10-09 — Block 3: Architekturregeln und Modulübersicht

### Decided

- Architekturregeln 5.1 und 5.3 vom Projektverantwortlichen freigegeben und geändert: Endpunkte haben wie Store-Fächer genau einen Besitzer unter dessen ID; Zustand und Endpunkte, die Plugins ohne Abhängigkeit untereinander teilen, gehören einem Plugin, das alle in `requires` haben (darf ohne eigene Oberfläche sein); sonst bringt jedes Plugin seine eigenen mit.
- Ein Plugin braucht den Core nicht in `requires`; `requires` gibt es nur zwischen Plugins.
- Legacy-Fund drei API-Objekte, zentrale Endpunktliste und dreigeteilte Adresse im Scope `migration` eingetragen.
- Übersicht der Module (Gruppen, Abhängigkeiten) als Abschnitt „Module und Abhängigkeiten“ in den Techdocs `architecture.md`, angelegt mit dem ersten echten gemeinsamen Plugin; später ggf. automatisch aus den `plugin.json` erzeugt und per Test geprüft. Das Muster gemeinsamer Plugins wird in `interfaces.md` beschrieben.

### Open

- STORY-006: ob die Patienten-Domäne nach der neuen Regel 5.3 ein gemeinsames Plugin statt Teil des Cores wird.

## 2026-10-09 — Block 4: Start und Anmeldung

### Discussed

- Die Notiz in STORY-005 vom 2026-09-29 („erst nach gültigem Token wird die Config geladen“) passt nicht mehr, seit die Backend-Adresse in der Config steht.
- Eine 401 ist eine Antwort des erreichbaren Backends und nie ein Internetproblem; Verbindungsverlust (keine Antwort) behandelt TASK-040.
- Die UI startet nur beim Laden der Seite (Öffnen, Neuladen, Lesezeichen); Navigation in der App startet sie nicht neu. Die Prüfung läuft daher genau einmal je Laden der Seite.
- Backend (`EZF-Backend`, Stand des lokalen Checkouts 2026-09-25, `UserApi/src/RestApi/StaticApi/mod.rs`): `/version` prüft kein Token; `/isAuthenticated` liefert `true` oder 401 und wird vom alten UI nicht genutzt; der Login läuft über OIDC (Keycloak) und leitet danach fest auf `redirectafterlogin`; Vor- und Nachname werden beim Login gelesen, einen Endpunkt mit Nutzerdaten gibt es nicht.

### Decided

- Config aufgeteilt: `config.json` (Abschnitte `api`, `logging`) wird immer zuerst geladen; `plugins.json` (Abschnitte `plugins`, `navigation`) erst nach dem Login über eine austauschbare Quelle, heute Datei, später Backend (Regel 6.1).
- Ablauf: UI startet → `config.json` → Anmeldung prüfen → ohne Anmeldung nur die Login-Seite, kein Plugin-Code → mit Anmeldung `plugins.json` → Plugins, Store, Router → App.
- Anmeldestelle als kleines Objekt im Core außerhalb des Stores (wie Logging und Dialoge): Zustand unbekannt/angemeldet/nicht angemeldet; Prüfung beim Start, Anmelden (Weiterleitung), Abmelden mit Neuladen, nimmt jede 401 der Basis-API entgegen und führt zum Login, gibt der Log-Ausgabe frei, wann sie senden darf (ersetzt den Platzhalter).

## 2026-10-09 — Block 4: Prüfung der Anmeldung

### Decided

- Bis die Plugin-Auswahl vom Backend kommt, ruft die UI einmal je Laden der Seite `/isAuthenticated` auf: 200 weiter, 401 Login-Seite.
- Später ersetzt der Abruf der Plugin-Auswahl aus dem Backend diese Prüfung; der Endpunkt ist als Vorschlag in einer Notiz im Thema Sprint beschrieben und wird mit dem Team geklärt, danach Spec unter EPIC-005.
- Nutzerdaten (Name) für das Avatar-Menü gehören zu TASK-020 und brauchen eine Backend-Änderung.

## 2026-10-09 — Block 5: Login-Ablauf

### Discussed

- Backend (`EZF-Backend`, Config `Config/config*.json`): `getLoginUrl` liefert die Backend-Adresse `/login`, die zu Keycloak weiterleitet; nach dem Login leitet das Backend immer auf `redirectafterlogin` (Startseite der UI). `getLogoutUrl` und `getlogout` verlangen eine Anmeldung.
- Rücksprungadresse über das Backend wäre eine Backend-Änderung mit Risiko einer offenen Weiterleitung.

### Decided

- Rückkehr zur ursprünglichen Seite rein in der UI: vor dem Weg zum Login merkt sich die UI die Adresse im Speicher des Browser-Tabs; kommt sie nach dem Login auf der Startseite an, springt sie sofort dorthin und vergisst die Adresse. Nur eigene Pfade werden angenommen.
- Gibt es die Ansicht nicht mehr (Plugin abgeschaltet, blockiert, unbekannt), geht es auf `/`. Fehlende Daten innerhalb einer vorhandenen Ansicht (z. B. gelöschter Patient) behandelt die Seite selbst.
- Nicht angemeldet: Login-Seite mit App-Leiste und Logo, kurzem Satz und Knopf „Anmelden“; die Adresse bleibt unverändert. Eine 401 während der Arbeit zeigt dieselbe Seite.
- Anmelden und Abmelden zunächst als Knöpfe in der App-Leiste (TASK-039); TASK-020 verschiebt sie ins Avatar-Menü. Abmelden wie in `src_old`: Backend abmelden, Keycloak abmelden, Seite neu laden.
- Legacy-Funde angenommen und im Scope `migration` eingetragen: neutrale Texte „Anmelden“/„Abmelden“ statt „Login with LDAP“; kein Leeren des Caches beim Login (`CleanCache`).
