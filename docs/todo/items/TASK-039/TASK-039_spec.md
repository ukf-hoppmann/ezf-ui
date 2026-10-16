# TASK-039 — Spec: Login, Logout und Routenschutz

Grundlage sind die Entscheidungen in den Notizen von TASK-036 (Blöcke 4 und
5, 2026-10-09). Store (TASK-037) und gemeinsame Backend-Verbindung (TASK-038)
sind nicht Teil dieses Tasks; die Anmeldestelle bietet ihnen aber schon den
Anschluss für 401/407.

## Ziel

Die App startet in fester Reihenfolge: App-Config laden, Anmeldung prüfen,
erst danach Plugin-Auswahl laden und Plugins starten. Wer nicht angemeldet
ist, sieht nur eine Login-Seite; vor dem Login wird kein Plugin-Code geladen.
Anmelden und Abmelden laufen über das Backend und Keycloak wie in `src_old`.
Nach dem Login kehrt man zu der Seite zurück, die man öffnen wollte.

## Neue Abhängigkeiten

Keine.

## Aufteilung der Config

Bisher steht alles in `config.json`. Künftig zwei Dateien, beide neben der
Anwendung, beide nicht gebündelt und ohne Zwischenspeicher geladen:

| Datei | Geladen | Abschnitte | Schema |
|---|---|---|---|
| `config.json` (App-Config) | immer, als Erstes | `api` (neu, Pflicht), `logging` | `appConfig.schema.json` |
| `plugins.json` (Plugin-Auswahl) | erst nach erfolgreicher Prüfung der Anmeldung | `plugins` (Pflicht), `navigation` | neues `pluginSelection.schema.json` |

- **Abschnitt `api`:** `{ "url": "<vollständige Adresse des Backends>",
  "returnToMaxAgeMinutes": 10 }`, z. B. `"https://backend.et.localhost"` oder
  `"http://localhost:8081/ezfBackend"`.
  - `url` ist Pflicht, ein String im URL-Format ohne abschließenden
    Schrägstrich (das Schema prüft beides). Die Adressen der Endpunkte
    entstehen als `<url>/<endpunkt>`.
  - `returnToMaxAgeMinutes` ist optional, eine ganze Zahl ab 1; ohne Angabe
    gilt 10. Sie bestimmt, wie lange die gemerkte Rücksprungadresse gilt
    (siehe „Rückkehr nach dem Login“). Die Beschreibung im Schema weist darauf
    hin, dass ein Wert über der Gültigkeit des Status-Cookies des
    Backend-Logins (10 Minuten) nichts bringt.
  - Weitere Felder sind nicht erlaubt.
- `plugins` und `navigation` werden aus `appConfig.schema.json` entfernt und
  wandern unverändert in `pluginSelection.schema.json`; `plugins` ist dort
  Pflicht, `navigation` optional. Die Typen teilen sich entsprechend:
  `AppConfig` (`api`, `logging`) und `PluginSelection` (`plugins`,
  `navigation`).
- Beide Dateien werden über die bestehende Schnittstelle `ConfigSource`
  geladen. `FileConfigSource` bekommt die Adresse der Datei als Parameter
  (`/config.json`, `/plugins.json`). Die Quelle der Plugin-Auswahl bleibt
  austauschbar (Regel 6.1); später ersetzt sie ein Endpunkt des Backends
  (NOTE-004), ohne dass sich der Rest ändert.
- Fehler beim Laden der Plugin-Auswahl werden wie die der App-Config
  behandelt: dieselben Codes (`config-unreachable`, `config-not-json`,
  `config-invalid`, `config-unknown-plugin`), derselbe Hinweis „falsch
  konfiguriert“, die App startet nicht. Die Aktion im Log heißt
  `load-plugin-selection`. Weil die Prüfung der Anmeldung vorher erfolgreich
  war, gehen diese Fehler auch ans Backend.
- `configs/config.example.json` verliert `plugins` und `navigation` und
  bekommt `api`; neu ist `configs/plugins.example.json`. Ein Test stellt für
  beide Vorlagen sicher, dass sie zum Schema passen (wie heute).
  `public/plugins.json` kommt wie `public/config.json` in die `.gitignore`;
  `public/config.json` bekommt einen Abschnitt `api` für die Entwicklung.
- Der Name `login` bleibt unter `/core/…` reserviert, wird aber nicht
  gebraucht: Die Login-Seite hat keine eigene Adresse (siehe unten).

## Startablauf

`src/app/main.tsx` startet in dieser Reihenfolge:

1. Backend-Ausgabe des Loggers registrieren, i18n, globale Fehler-Listener
   (wie heute).
2. `config.json` laden und prüfen (`loadAppConfig`). Bei einem Fehler: Hinweis
   „falsch konfiguriert“, Ende (wie heute).
3. Anmeldestelle mit `api.url` erzeugen und die Anmeldung prüfen.
   - **Nicht angemeldet:** nur die Login-Seite rendern. Keine Plugin-Auswahl,
     kein Plugin-Code, kein Router.
   - **Backend nicht erreichbar oder unerwartete Antwort:** Hinweis über
     `reportError` („Der Server ist nicht erreichbar. Bitte versuchen Sie es
     später erneut.“, Aktion `check-login`), die App startet nicht. Eine
     feinere Behandlung (erneut versuchen, warnen) folgt mit TASK-040.
   - **Angemeldet:** weiter.
4. `plugins.json` laden und prüfen. Bei einem Fehler: Hinweis „falsch
   konfiguriert“, Ende.
5. Plugins starten (`startPlugins` mit der Plugin-Auswahl statt der
   App-Config), Router bauen, App rendern (wie heute).
6. Gemerkte Rücksprungadresse auswerten (siehe „Rückkehr nach dem Login“).

`ModalHost` steht wie heute vor allem anderen, damit Hinweise in jedem
Schritt erscheinen.

## Anmeldestelle

Ein Objekt des Cores (Arbeitsname `auth`), erzeugt in `src/app` mit der
Backend-Adresse und weitergereicht (Dependency Injection wie bei der
Registry). Es liegt außerhalb des Stores, weil es vor den Plugins gebraucht
wird. Für React gibt es einen Provider und einen Hook (Arbeitsname `useAuth`),
der bei einer Änderung des Zustands neu rendert.

| Teil | Bedeutung |
|---|---|
| Zustand | `unknown` (vor der Prüfung), `authenticated`, `unauthenticated`. Keine Nutzerdaten (gibt das Backend nicht heraus, siehe TASK-020). |
| `check()` | `GET <url>/isAuthenticated` mit Cookies (`credentials: "include"`). 200 → `authenticated`; 401 oder 407 → `unauthenticated`; Netzwerkfehler oder anderer Status → Fehler mit Art `unreachable` bzw. `unexpected` (für Schritt 3 oben). Wird nur einmal je Laden der Seite aufgerufen. |
| `login()` | Merkt die aktuelle Adresse (siehe unten), holt `GET <url>/getLoginUrl` (JSON-String) und leitet den Browser dorthin (`location.assign`). Scheitert der Abruf: Hinweis über `reportError` (Aktion `login`). |
| `logout()` | Wie in `src_old`: `GET <url>/getLogoutUrl` (JSON-String), dann `GET <url>/getlogout`, dann den Browser auf die Logout-Adresse leiten (`location.replace`). Die Seite wird dadurch neu geladen; nichts vom Nutzer bleibt im Speicher. Scheitert ein Abruf: Hinweis (Aktion `logout`). |
| `unauthorized()` | Meldung „eine Anfrage bekam 401 oder 407“. Setzt den Zustand auf `unauthenticated`; die App zeigt daraufhin die Login-Seite (siehe Routenschutz). Mehrfache Meldungen wirken wie eine. TASK-038 ruft das für jede Anfrage auf, die Log-Ausgabe schon jetzt. |
| Freigabe für die Log-Ausgabe | Die Backend-Ausgabe sendet nur bei `authenticated` (ersetzt den Platzhalter `markLoggedIn`). |

Die Statuscodes 401 und 407 gelten unverändert aus `src_old`
(Legacy-Fund im Scope `migration`).

## Login-Seite und Routenschutz

- **Login-Seite:** App-Leiste mit Logo wie im App-Rahmen, aber ohne Tabs und
  ohne Knöpfe; darunter mittig der Satz „Bitte melden Sie sich an.“ und der
  Knopf „Anmelden“, der `login()` aufruft. Texte in de, en, fr im Namespace
  `core`. Test-IDs: `core.login-page`, `core.login-button`.
- Die Login-Seite hat **keine eigene Adresse**: Die Adresse in der
  Browser-Leiste bleibt die, die der Nutzer geöffnet hat.
- **Beim Start** ohne Anmeldung rendert `main.tsx` die Login-Seite direkt
  (Schritt 3).
- **Während der Arbeit** liegt ein Schutz um den gemeinsamen Router-Knoten
  aller Ansichten (App-Rahmen, siehe TASK-016): Ist der Zustand
  `unauthenticated`, zeigt er statt des App-Rahmens die Login-Seite.
  Entwicklungsrouten (`/dev/…`) liegen unter demselben Schutz.
- **Abmelden-Knopf:** rechts in der App-Leiste des App-Rahmens, Text
  „Abmelden“, ruft `logout()` auf. Test-ID `core.logout-button`. TASK-020
  verschiebt ihn später ins Avatar-Menü.

## Rückkehr nach dem Login

Das Backend leitet nach dem Login immer auf die Startseite der UI
(`redirectafterlogin`). Die Rückkehr macht allein die UI:

- `login()` merkt sich vor dem Weiterleiten Pfad, Query und Fragment der
  aktuellen Adresse im `sessionStorage` des Browser-Tabs (Schlüssel
  `core.return-to`) zusammen mit der Uhrzeit. Ist die aktuelle Adresse `/`,
  wird nichts gemerkt.
- Nach dem Start mit Anmeldung (Schritt 6) liest der Core den Eintrag einmal
  und löscht ihn sofort. Er wird nur verwendet, wenn
  - er höchstens `api.returnToMaxAgeMinutes` Minuten alt ist (Standard 10,
    wie das Status-Cookie des Backend-Logins),
  - der Pfad mit genau einem `/` beginnt (kein `//`, kein Schema, keine
    fremde Adresse),
  - der Pfad eine verfügbare Ansicht ist: Er wird mit der bestehenden
    Auflösung der Navigation (`resolveView`) geprüft; „gibt es nicht“ und
    „derzeit nicht verfügbar“ gelten als nicht verfügbar.
- Trifft das zu, ersetzt der Router die aktuelle Adresse durch die gemerkte
  (ohne neuen Eintrag in der Browser-Historie), bevor die Startansicht
  erscheint. Sonst bleibt es bei `/` bzw. der geöffneten Adresse; bei einer
  verworfenen Adresse steht ein Eintrag `info` im Log (Aktion `return-to`,
  Grund in `data`).
- Fehlende Daten innerhalb einer verfügbaren Ansicht (z. B. ein gelöschter
  Patient) behandelt die Seite selbst; das ist nicht Teil dieses Tasks.

## Log-Ausgabe ans Backend

- Adresse: `<api.url>/persistLogFromUi` statt des festen relativen Namens.
- Senden nur bei `authenticated` (siehe Anmeldestelle).
- `onFailure("unauthorized")` ruft `auth.unauthorized()` auf;
  `onFailure("unreachable")` bleibt bis TASK-040 ohne Reaktion.
- Der Mock (`mockLogBackend`) bleibt bis STORY-009 als `fetch` der Ausgabe;
  dieser Task ändert daran nichts.

## Fehlerfälle

| Fall | Ergebnis |
|---|---|
| `config.json` ohne `api`, mit ungültiger `url` oder ungültigem `returnToMaxAgeMinutes` | `config-invalid`, Hinweis „falsch konfiguriert“, App startet nicht |
| `/isAuthenticated` antwortet 401 oder 407 | Login-Seite |
| `/isAuthenticated` nicht erreichbar oder anderer Status | Hinweis „Server nicht erreichbar“, App startet nicht |
| `plugins.json` fehlt, kein JSON, ungültig, unbekannte Plugin-ID | wie heute bei der App-Config, Aktion `load-plugin-selection` |
| `getLoginUrl`, `getLogoutUrl` oder `getlogout` scheitert | Hinweis über `reportError`, Nutzer bleibt auf der Seite |
| Eine Anfrage bekommt 401 oder 407 während der Arbeit | Login-Seite statt App-Rahmen, Adresse bleibt |
| Gemerkte Adresse zu alt, fremd oder nicht verfügbar | Startansicht, Log `info` |

## Tests

Vitest, ohne echtes Backend (Fake-`fetch`, Fake-Quellen):

- Startablauf: ohne Anmeldung nur Login-Seite und kein Laden der
  Plugin-Auswahl und keines Plugins; mit Anmeldung App wie heute; Server nicht
  erreichbar → Hinweis, keine App.
- Aufteilung der Config: Schema beider Dateien, Fehlercodes, Vorlagen passen
  zum Schema; `plugins` in `config.json` ist ungültig; `returnToMaxAgeMinutes`
  fehlt (Standard 10), ist gültig, ist 0, negativ oder keine ganze Zahl.
- Anmeldestelle: Zustände bei 200, 401, 407, Netzwerkfehler; `login()` merkt
  die Adresse und leitet weiter; `logout()` ruft die Endpunkte in der
  Reihenfolge von `src_old` und leitet weiter; Fehler beim Abruf → Hinweis.
- Routenschutz: `unauthorized()` während der Arbeit zeigt die Login-Seite, die
  Adresse bleibt; Abmelden-Knopf ruft `logout()`.
- Rückkehr: gültige Adresse wird angesprungen; zu alt (Standard und
  konfigurierter Wert), fremd (`//host`,
  `https://…`), abgeschaltetes Plugin, unbekannte Ansicht → Startansicht.
- Log-Ausgabe: sendet erst nach der Anmeldung an `<api.url>/persistLogFromUi`;
  `unauthorized` führt zur Login-Seite.

Ein Selenium-Test des echten Logins folgt mit TASK-021.

## Dokumentation

- `configuration`: Aufteilung in `config.json` und `plugins.json`, Abschnitt
  `api` mit `url` und `returnToMaxAgeMinutes`, neue Vorlage.
- `interfaces`: Anmeldestelle (Core-API), Laden der Plugin-Auswahl, Login-Seite
  und Test-IDs, Log-Ausgabe.
- `architecture`: Datenfluss beim Start, Komponente Anmeldestelle,
  Entscheidungen mit Verweis auf TASK-036.
- `operations`: Jede Umgebung braucht `config.json` mit `api.url` und
  `plugins.json`.
- `README.md`: Einrichten der Entwicklung mit beiden Dateien.

## Nicht Teil dieses Tasks

- Store (TASK-037) und gemeinsame Backend-Verbindung (TASK-038); TASK-038
  hängt die 401-Behandlung aller Anfragen an `auth.unauthorized()`.
- Reaktion auf Verbindungsverlust (TASK-040).
- Avatar-Menü und Nutzerdaten (TASK-020).
- Plugin-Auswahl aus dem Backend (NOTE-004, später EPIC-005).

## Entwicklungsumgebung

- Der Dev-Server wird über `https://et.localhost` aufgerufen, nicht direkt
  über `localhost:5173`: Der nginx der lokalen Instanz (Repository
  `EZF-Docker`, `config/proxy/nginx.conf`) leitet `et.localhost` an den
  Vite-Server im Container `frontend` (Port 5173) weiter, einschließlich
  WebSockets für das Live-Reload, und `backend.et.localhost` an das Backend.
- Damit landet die Weiterleitung des Backends nach dem Login
  (`redirectafterlogin`, `https://et.localhost`) im Dev-Server, und UI und
  Backend liegen unter derselben Domain, sodass das Anmelde-Cookie mitgesendet
  wird. Für die Entwicklung steht in `public/config.json` daher
  `"url": "https://backend.et.localhost"`.
