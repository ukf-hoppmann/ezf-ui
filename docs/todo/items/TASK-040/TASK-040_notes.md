# TASK-040 — Zentrale Behandlung von Verbindungsverlust

## 2026-10-09 — Entscheidungen aus TASK-036

### Decided

- Eine 401 ist eine Antwort des erreichbaren Backends und führt zur Login-Seite (TASK-039); Verbindungsverlust heißt: keine Antwort. Nur dieser Fall ist Aufgabe dieses Tasks.
- Die Fehlschläge kommen aus der gemeinsamen Backend-Verbindung (TASK-038) und aus der Log-Ausgabe (`onFailure` mit `unreachable`).

## 2026-10-14 — Einordnung der Fehlschläge nach TASK-038: Statuscodes an einer Stelle bündeln

### Discussed

- Seit TASK-038 melden zwei Quellen Fehlschläge: die gemeinsame Backend-Verbindung (createConnection, onFailure mit unauthorized oder unreachable, einmal je gescheiterter Anfrage, ohne Wiederholung) und die Log-Ausgabe (BackendSink, onFailure erst nach 3 Versuchen mit Abständen von 1 s und 3 s). startApp leitet unauthorized an die Anmeldestelle weiter; unreachable bleibt in beiden Quellen ohne Reaktion und ist der Anschluss für diesen Task.
- Die Einordnung Status zu Art steht dreimal: createAuth (401/407 bei der Anmeldeprüfung), BackendSink (401/407 und ab 500) und createConnection (401/407, ab 500, keine Antwort, Zeitüberschreitung; Antworten ohne JSON zählen nach ihrem Status). Ändert sich die Regel (z. B. ein weiterer Code für 'nicht angemeldet'), müssen alle drei Stellen angepasst werden; wird eine vergessen, führt dieselbe Antwort an der einen Stelle zur Login-Seite und an der anderen nicht.
- Optionen: (A) so lassen, (B) eigener kleiner Umbau-Task, (C) in diesen Task mitnehmen, weil er die Fehlschläge beider Quellen an einer Stelle zusammenführt und dieselbe Einordnung ohnehin berührt.
- Die Reaktionen sollen getrennt bleiben: createAuth wirft bei einem unerwarteten Status AuthCheckError, BackendSink wiederholt den Versand, createConnection meldet nur. Gebündelt wird allein die Einordnung Status zu Art.

### Decided

- Option C (Projektverantwortlicher, 2026-10-14): Die Einordnung wird in diesem Task an einer Stelle im Core zusammengeführt, kein eigener Task. Eine Funktion ordnet einen Status (oder 'keine Antwort') einer Art zu (BackendFailureKind oder keine); BackendSink und createConnection nutzen sie, createAuth übernimmt daraus die Festlegung für 401/407. Verhalten und bestehende Tests bleiben gleich; die Statuscodes 401 und 407 bleiben wie in src_old.
- Zuerst der Umbau mit unveränderten Tests, danach die neue zentrale Stelle (Test zuerst, siehe Skill decomposition).

### Open

- Erneut versuchen: Die Log-Ausgabe wiederholt selbst, die Verbindung nicht. Soll die zentrale Stelle für API-Anfragen wiederholen (z. B. über die Basisabfrage) oder nur zählen und warnen? Davon hängt ab, ob BackendSink seine eigenen Wiederholungen behält.
- Zählen: Wie die Fehlschläge beider Quellen zusammen gezählt werden (Fenster, Schwellen) und ob ein Fehlschlag von 5xx anders wiegt als keine Antwort; ab 500 gilt seit TASK-038 als unreachable. Der Test-Endpunkt (STORY-010) unterscheidet dann erreichbar und angemeldet von erreichbar und nicht angemeldet.
- Der Fall beim Start (Anmeldeprüfung nicht erreichbar, Hinweis 'auth.unreachable', die App startet nicht) ist nach den Kommentaren in startApp und der Doku ebenfalls für diesen Task vorgesehen; zu klären, ob er in die zentrale Stelle gehört.
- Nach dem Umbau die Hinweise auf TASK-040 in startApp, installBackendLogging, interfaces und architecture der Techdocs anpassen.

## 2026-10-14 — Verbindungstest und Startprüfung getrennt; Required for parent

### Discussed

- Zwei verschiedene Prüfungen: (1) die Startprüfung, einmal je Seitenladen über /isAuthenticated in check() (TASK-039); sie wird später vom Abruf der Plugin-Auswahl aus dem Backend ersetzt (TASK-036 Block 4, NOTE-004), zusammen mit der Datei plugins.json; (2) der Verbindungstest bei wiederholten Fehlschlägen, den dieser Task braucht und der bisher an STORY-010 hing.
- STORY-010 (Test-Endpunkt) ist eine Backend-Änderung des anderen Teams. Seit TASK-040 Required for parent Yes hat, würde sie ohne Ersatz TASK-040 und damit STORY-005 blockieren.
- /isAuthenticated gibt es laut TASK-036 Block 4 schon im Backend (200 angemeldet, 401 nicht angemeldet); mit 'keine Antwort' unterscheidet er die drei Fälle, die STORY-010 verlangt. /version prüft kein Token und zeigt nur, ob das Backend antwortet.

### Decided

- Der Projektverantwortliche hat Required for parent auf Yes gesetzt (2026-10-14), damit STORY-005 nicht versehentlich ohne TASK-040 abgeschlossen wird. Das ersetzt die Aussage in den Notizen von STORY-005 vom 2026-10-09, TASK-040 sei für die Story nicht nötig.
- Verbindungstest ist vorläufig /isAuthenticated: wiederholt aufgerufen, wenn Anfragen mehrfach scheitern, um zu klären, ob die Verbindung zurück ist und die Anmeldung gilt.
- Startprüfung und Verbindungstest bleiben getrennt: Die Plugin-Auswahl aus dem Backend ersetzt nur die Startprüfung, nicht den Verbindungstest.
- Die Abhängigkeit von STORY-010 bleibt unverändert, bis der Projektverantwortliche etwas anderes sagt.

### Open

- Soll die Abhängigkeit von STORY-010 entfallen, weil /isAuthenticated die Aufgabe übernimmt (STORY-010 dann überflüssig oder spätere Verbesserung)? Entscheidet der Projektverantwortliche.
- Ob /isAuthenticated im Backend bestehen bleibt, auch wenn die UI ihn beim Start nicht mehr aufruft; als Punkt in NOTE-004 aufgenommen.
- Ob später ein anderer, leichterer Endpunkt den Test übernimmt; erst entscheiden, wenn der Endpunkt für die Plugin-Auswahl existiert.
- Wie check() für den wiederholten Aufruf genutzt wird: Es setzt den Zustand der Anmeldestelle, ein 401 führt zur Login-Seite. Beim Entwurf der zentralen Stelle prüfen.

## 2026-10-14 — Abhängigkeit von STORY-010 entfernt

### Discussed

- Mit /isAuthenticated als Verbindungstest braucht dieser Task keine Backend-Änderung mehr.

### Decided

- Projektverantwortlicher (2026-10-14): Die Abhängigkeit von STORY-010 entfällt, TASK-040 hängt nur noch von TASK-036. Damit blockiert die Backend-Änderung weder diesen Task noch STORY-005.
- Der offene Punkt aus dem Eintrag 'Verbindungstest und Startprüfung getrennt' zur Abhängigkeit ist damit erledigt.

### Open

- STORY-010 selbst bleibt unverändert offen; ihr Ziel nennt weiter das Verhalten bei Verbindungsverlust als Nutzer. Ob sie als spätere Verbesserung bleibt, angepasst oder abgelehnt wird, entscheidet der Projektverantwortliche.

## 2026-10-16 — Entscheidungen zu Wiederholen, Erkennen, Zahlen und Warnung

### Discussed

- Ob die zentrale Stelle Anfragen wiederholen soll: Eine automatische Wiederholung schreibender Anfragen (POST) kann Einträge doppelt anlegen, wenn die erste Anfrage das Backend doch erreicht hat.
- Seit TASK-038 gilt jeder Status ab 500 als „nicht erreichbar“. Ein Bug eines einzelnen Endpunkts (500) ist damit von einem echten Ausfall (keine Antwort) allein am Status nicht zu unterscheiden; ein Zähler würde dann fälschlich „Verbindung verloren“ melden.
- `/isAuthenticated` ist im Backend (`UserApi/src/RestApi/StaticApi/mod.rs`) 200 mit `true` oder 401, nie `false`, und liest nur das Token; `createAuth.check()` wertet nur den Status aus und passt dazu.
- Dialoge scheiden für die Warnung aus: Sie blockieren die Seite und lassen sich nicht per Code schließen (siehe TASK-042).

### Decided

- Wiederholen (Projektverantwortlicher, 2026-10-15): Anfragen werden nicht automatisch wiederholt; wiederholt wird nur der Verbindungstest. Die Log-Ausgabe behält ihre eigenen drei Versuche.
- Erkennen (Projektverantwortlicher, 2026-10-15): Ein gemeldeter Fehlschlag `unreachable` startet den Verbindungstest, und der Test entscheidet: 200 heißt Backend erreichbar, keine Warnung, der Fehler gehört dem Aufrufer; 401 oder 407 führt zur Login-Seite; keine Antwort heißt weiter prüfen. Weitere Fehlschläge während eines laufenden Tests werden nicht einzeln gezählt. Damit ist die offene Frage erledigt, ob ein 5xx anders wiegt als „keine Antwort“. Vorläufiger Test-Endpunkt bleibt `/isAuthenticated`.
- Zahlen (Projektverantwortlicher, 2026-10-16): Sie stehen in der App-Config unter `api.connection`, alle optional, mit Standardwert im Code, sodass sie ohne Codeänderung angepasst werden können. `failuresBeforeWarning`: Standard 1, die Warnung kommt gleich beim ersten gescheiterten Test; das Testen läuft unabhängig davon ab dem ersten Fehlschlag weiter. `retryIntervalSeconds`: Standard 5, Abstand der Tests; ein Test ohne Antwort gilt nach dieser Zeit als gescheitert. `logoutAfterSeconds`: Standard 300, so lange darf der Test durchgehend nicht gelingen (gezählt ab dem ersten gescheiterten Test), dann folgt die Abmeldung; sie geschieht lokal über die Anmeldestelle und braucht kein Backend. Jeder erfolgreiche Test setzt Zähler und Uhr zurück; die Tests laufen auch nach der Warnung im gleichen Abstand weiter.
- Warnung (Projektverantwortlicher, 2026-10-16): ein Banner unter dem Hauptheader (Hook aus TASK-042), ohne Knopf, mit der Anzahl der fehlgeschlagenen Versuche; die Zahl steigt mit jedem gescheiterten Test (`update()`), das Banner verschwindet, sobald ein Test klappt (`close()`). Kein „Jetzt erneut versuchen“, weil der Test im Hintergrund ohnehin läuft.
- TASK-040 hängt von TASK-042 ab (Abhängigkeit am 2026-10-16 ergänzt).

### Open

- Hinweis auf der Login-Seite, warum der Nutzer abgemeldet wurde (Verbindungsverlust); hängt an der Frage in TASK-042, ob der Banner-Host auch auf der Login-Seite steht.
- Startfall: Ist beim Start der Login-Check nicht erreichbar (`auth.unreachable`), startet die App nicht; gehört dieser Fall in die zentrale Stelle?
- Verhältnis von `check()` (setzt den Anmeldezustand, 401 führt zur Login-Seite) zum wiederholten Verbindungstest: Wie `check()` für den wiederholten Aufruf genutzt wird.
- Zeitsprung: Wurde der Rechner im Ruhezustand angehalten, darf die Abmeldeuhr nach dem Aufwachen nicht sofort ablaufen, obwohl die Verbindung erst seit Kurzem fehlt.
- Nach dem Umbau die Hinweise auf TASK-040 in `startApp`, `installBackendLogging`, `interfaces` und `architecture` der Techdocs anpassen (unverändert offen).
