# STORY-012 — Selenium für Systemtests einrichten

## State

- Goal/Status: Selenium-Systemtests mit Vitest als Läufer; Ablauf in zwei Modi (Cloud mit Replay-Backend, lokal gegen das echte System) entschieden; Einrichtung in TASK-141 und TASK-142 angelegt.
- Next step: TASK-141 planen und umsetzen.
- Open:
  - keine
- Decided:
  - Läufer Vitest, selenium-webdriver mit Typen freigegeben, kein mocha, kein chromedriver-Paket (2026-10-20)
  - Zwei-Ebenen-Starter (Tests plus start.ts mit Parametern) (2026-10-20)
  - Systemtests laufen nicht in npm test, eigener Aufruf (2026-10-20)
  - Zwei Modi: in der Cloud headless Chrome gegen Dev-Server und Replay-Backend aus Mitschnitten; lokal dieselben Tests gegen App, Backend und DB des Projektverantwortlichen (2026-12-08)
  - Anmeldung: der Login-Button meldet ohne Zugangsdaten an; der Test klickt ihn (2026-12-08)
  - Daten für das Replay-Backend kommen aus HAR-Mitschnitten des Projektverantwortlichen, umgewandelt mit tests/helpers/systemBackend/harToFixtures.ts nach tests/fixtures/backend/; HAR-Dateien kommen nicht ins Repo (2026-12-08)
  - Testdaten sind die 25 Testpatienten aus EZF-Backend docs/TestCases; Systemtests lesen sie nur (2026-12-08)
  - Einrichtung in zwei Tasks: TASK-141 Grundgerüst und erster Test, TASK-142 Replay-Backend (2026-12-08)
  - TASK-051, TASK-052, TASK-053 und TASK-136 hängen von TASK-141 und TASK-142 ab (2026-12-08)
  - Testpatienten wie empfohlen; Para Noid (30116626, Organoids) auch für Prozesse mit Unterformularen; Mitschnitt 06-prozess-rekursiv (2026-12-08)
- References: Spec STORY-012_spec.md; TASK-141, TASK-142, TASK-051, TASK-052, TASK-053, TASK-136

State confirmed after entry 2026-12-08 — Abhängigkeiten und Testpatienten bestätigt (00433a354e1b)

## 2026-10-20 — Bedarf aus STORY-006 und offene Frage zu Testdaten

### Discussed

- TASK-048, TASK-049 und TASK-050 (STORY-006) prüfen ihre Abläufe mit Selenium (Tabelle anklicken, Neuladen, Suche, Stammdaten speichern, Gesamtablauf der Story). TASK-021 ist deshalb Abhängigkeit von TASK-048 (Entscheidung des Projektverantwortlichen am 2026-10-20).

### Open

- Woher bekommen die Systemtests Patienten: von einem echten Entwicklungs-Backend mit festen Testpatienten (wer legt sie an, wie werden sie zurückgesetzt) oder von einem nachgebauten Backend? Vor oder zu Beginn dieser Task mit dem Projektverantwortlichen klären, spätestens vor TASK-048.
- Freigabe des Pakets `selenium-webdriver` (Regel 9) zu Beginn der Task.

## 2026-10-20 — Klärung: Einrichtung der Systemtests (Protokoll)

### Discussed

- Altes System (src_old/Tests/Selenium): mocha und selenium-webdriver, Chrome und Firefox, Page-Objects, gemeinsamer TestHelper mit Basis-URL (localhost:5173), headless standardmäßig aus, RunTests.sh mit --grep.
- Test-IDs für den ersten Test (Tab, Sidebar-Eintrag, Inhalt) gibt es schon in coreTestIds: tabBar, navTab(...), sidebar, sidebarItem(...), content. Die Task muss dafür nichts ergänzen.
- Ausführungsort: Mac gegen den Dev-Server, weil der Projektverantwortliche die Tests im Browser sehen und anpassen will; ein Container wäre nur headless und kommt erst mit einem möglichen CI-Lauf.

### Decided

- Testdaten: echtes Entwicklungs-Backend mit dem vorhandenen Satz an Testpatienten; im Systemtest läuft das Backend ohnehin mit. Welche Patienten es gibt, wird geklärt, wenn ein Test sie braucht.
- Pakete freigegeben (Regel 9): selenium-webdriver (mit Typen). Läufer ist Vitest, damit entfällt mocha als zusätzliche Abhängigkeit. Browser-Treiber holt Selenium Manager selbst, kein chromedriver-Paket.
- Browser: Chrome und Firefox, wie im alten System.
- Ausführung auf dem Mac gegen den Dev-Server; der Test setzt eine laufende Anwendung voraus und startet sie nicht selbst.
- Systemtests laufen nicht in npm test, sondern über einen eigenen Aufruf.
- Bedienung in zwei Ebenen: Ebene 1 sind die eigentlichen Tests (laufen auch automatisch); Ebene 2 ist ein einfacher Starter für den Projektverantwortlichen, in dem Browser, Headless, Basis-URL und Testauswahl als normale Parameter im Code stehen (wie früher im TestHelper), ohne Umgebungsvariablen setzen zu müssen.
- Bei jedem Systemtest wird geprüft, ob die benötigten Test-IDs mitgeplant sind; fehlende kommen in den Code des Besitzers (Regel 7.3).

### Open

- Anmeldung im Systemtest: mit Testbenutzer im Browser (Zugangsdaten nicht im Repo) oder mit bereits angemeldeter Browser-Sitzung. Wie lief es im alten login.spec.mjs? Der Projektverantwortliche klärt das; bis dahin wird mit den übrigen Punkten weitergeplant.
- Genaue Form des Starters (Ebene 2): Vorschlag steht im Gespräch, noch nicht bestätigt.

## 2026-10-20 — Starter bestätigt, Spec geschrieben

### Discussed

- Form des Starters mit zwei Ebenen (Tests plus Hilfsdatei; start.ts mit Parametern browser, headless, baseUrl, tests) vorgestellt.

### Decided

- Zwei-Ebenen-Starter bestätigt (2026-10-20). Spec TASK-021_spec.md geschrieben.

### Open

- Anmeldung im Systemtest bleibt offen und wird vom Projektverantwortlichen geklärt.

## 2026-10-20 — Aus TASK-021 zur Story gemacht

### Discussed

- TASK-021 wurde auf Wunsch des Projektverantwortlichen zur Story (neue ID STORY-012). Anlass: Der Selenium-Ablauf für TASK-049 (Kopfzeilenfelder) soll hier als Task nachgezogen werden, sobald Selenium aktiv ist.

### Decided

- Der Task für die Kopfzeilenfelder hängt unter STORY-012; TASK-049 selbst deckt den Ablauf zunächst mit einem Vitest-Integrationstest ab.

### Open

- Die Einrichtung von Selenium selbst (Ziel und Kriterien der Story) hat noch keinen eigenen Task.

## 2026-12-08 — Systemtests in der Cloud bauen, Testdaten, Mitschnitte

### Discussed

- Die Tests werden in einer Cloud-Sitzung gebaut; App, Backend und DB laufen nur lokal beim Projektverantwortlichen (Login ohne Zugangsdaten). Die Claude-Desktop-App (Remote Control) darf nicht installiert werden.
- Optionen: (a) Tests nur lokal ausführen, in der Cloud blind schreiben – nie geprüft, Fehler erst beim Projektverantwortlichen. (b) Replay-Backend in der Cloud aus aufgezeichneten Antworten, dieselben Tests lokal gegen das echte System – Tests in der Cloud lauffähig, Mitschnitte müssen gepflegt werden. (c) Rechner des Projektverantwortlichen per Remote Control anbinden – nicht möglich (keine Desktop-App).
- Datensammlung: Endpunkte durch einen lokalen Copilot-Agenten aufrufen lassen (begrenztes Token-Kontingent, die Patientensuche schickt einen base64-kodierten Filter) oder HAR-Mitschnitte aus den DevTools beim Durchklicken (keine Tokens, genau die Anfragen der App). Empfehlung: HAR.
- Mitschnitte geliefert: 01-start, 02-navigation, 03-suche, 04-prozess, 05-builder; 25 Backend-Aufrufe, keine Cookies oder Tokens in den Antworten. Ablauf der Anmeldung: /isAuthenticated 401, /getLoginUrl, /login 303 nach /, /isAuthenticated 200.
- Testpatienten (EZF-Backend docs/TestCases, 25 Stück: 14 Modellvorhaben, 10 Modellvorhaben HumGen, 1 Organoids). Empfehlung: James Bond 00700700 als Standardfall der Suche; Sham Phoo 05687261 und Klara Fall 05687262 für mehrdeutige Suche; Ann Geber 00000000 für führende Nullen; Pippilotta … Langstrumpf 15282096 für überlange Namen; Null Pointer 12312345 für das HumGen-Template; Para Noid 30116626 für inaktive Prozesse. Tests, die speichern, legen eigene Patienten mit PIZ 98xxxxxx an.
- Vorschlag für die Einrichtung, die bisher keinen Task hat (siehe Eintrag 2026-10-20): Task A „Selenium-Grundgerüst und erster Systemtest“ (Vitest-Konfiguration, npm run test:system, Hilfsdatei, start.ts, Test Tab/Sidebar/Neuladen, README; lokal gegen das echte System); Task B „Replay-Backend für Systemtests in der Cloud“ (Konverter, Fixtures, Replay-Server im Test-Setup, App-Konfiguration auf den Replay-Server, unbekannte Anfrage gibt 404 mit Hinweis). TASK-051, TASK-052, TASK-053 und TASK-136 bauen auf A und B auf.
- In der Cloud ist nur Chrome installiert; Firefox läuft nur lokal.

### Decided

- Option (b): zwei Modi mit denselben Tests (Projektverantwortlicher, 2026-12-08). Ergänzt die Festlegung vom 2026-10-20 (Lauf auf dem Mac), die für den lokalen Modus bleibt.
- Datensammlung über HAR-Mitschnitte; Konverter tests/helpers/systemBackend/harToFixtures.ts, Fixtures in tests/fixtures/backend/ (Projektverantwortlicher, 2026-12-08).
- Pakete selenium-webdriver und @types/selenium-webdriver erneut freigegeben (2026-12-08).
- Offen vom 2026-10-20 (Anmeldung im Systemtest) erledigt: Der Login-Button meldet ohne Zugangsdaten an.
- Testdaten sind die Testpatienten aus EZF-Backend docs/TestCases; Offen vom 2026-10-20 (welche Testpatienten) damit erledigt.

### Open

- Task A und Task B anlegen: wartet auf Zustimmung des Projektverantwortlichen.
- Empfehlung zur Auswahl der Testpatienten bestätigen.

## 2026-12-08 — Tasks für die Einrichtung angelegt

### Discussed

- Der Projektverantwortliche fragte, wofür die HAR-Dateien dienen; erklärt im Gespräch: Sie sind nur die Rohquelle für die Fixtures des Replay-Backends und kommen nicht ins Repo.

### Decided

- Offen vom 2026-12-08 (Task A und Task B anlegen) erledigt: angelegt als TASK-141 „Selenium-Grundgerüst und erster Systemtest“ und TASK-142 „Replay-Backend für Systemtests in der Cloud“ (abhängig von TASK-141); beide im Mindmap-Knoten „Systemtests (Selenium)“.

### Open

- Ob TASK-051, TASK-052, TASK-053 und TASK-136 TASK-141 und TASK-142 als Abhängigkeit bekommen.
- Empfehlung zur Auswahl der Testpatienten bestätigen (unverändert offen).

## 2026-12-08 — Abhängigkeiten und Testpatienten bestätigt

### Discussed

- Der Projektverantwortliche lieferte einen weiteren Mitschnitt: Para Noid öffnen, Prozess „Organoids“ mit Unterformularen (getRecursiveFormById); umgewandelt nach tests/fixtures/backend/06-prozess-rekursiv.json.

### Decided

- Offen vom 2026-12-08 (Abhängigkeiten) erledigt: TASK-051, TASK-052, TASK-053 und TASK-136 hängen von TASK-141 und TASK-142 ab (Projektverantwortlicher, 2026-12-08).
- Offen vom 2026-12-08 (Testpatienten) erledigt: Auswahl wie empfohlen; Para Noid zusätzlich für Prozesse mit Unterformularen (Projektverantwortlicher, 2026-12-08).

### Open

- keine
