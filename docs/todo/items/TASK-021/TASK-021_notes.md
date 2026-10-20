# TASK-021 — Selenium für Systemtests einrichten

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

## 2026-10-20 — Nachzuholender Systemtest aus TASK-048

### Discussed

- TASK-048 (Patiententabelle) ist umgesetzt und per Hand geprüft; der Selenium-Teil (Kriterium 3) konnte nicht laufen, weil die Anmeldung im Systemtest noch offen ist.

### Decided

- Der Systemtest 'Übersicht öffnen, Zeile anklicken, Seite neu laden, Patient weiter gewählt' wird nachgeholt, sobald der Selenium-Anschluss steht (Owner, 2026-10-20). Ablauf: Tab 'Übersicht' (core.navTab('patient','overview')) öffnen, erste Zeile in 'patient.patient-table' anklicken (Zellen über row-id und col-id, Regel 7.4), prüfen dass die Adresse '?piz=<PIZ der Zeile>' trägt und die Zeile markiert ist (.ag-row-selected), neu laden, prüfen dass 'piz' und die Markierung bleiben. Test-IDs: patientTestIds.patientTable und coreTestIds.navTab, beide schon im Code.

### Open

- Der Test wird nach dem ersten Systemtest dieser Task geschrieben und schließt Kriterium 3 von TASK-048 ab.
