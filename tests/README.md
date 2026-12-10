# Tests

Aufbau und Regeln: Skill `claude-harness:testing`; Werkzeuge und Test-IDs:
Regeln 7 und 8 in `docs/development/architecture.md`.

| Ordner | Werkzeug | Inhalt |
|---|---|---|
| `implementation/unit/` | Vitest | eine Einheit isoliert; spiegelt die Ordnerstruktur von `src/` |
| `implementation/integration/` | Vitest | mehrere Teile zusammen |
| `implementation/system/` | Vitest + Selenium | die ganze App im Browser; laufen nicht in `npm test`, eigener Aufruf `npm run test:system` (echtes System) oder `npm run test:system:replay` (Replay-Backend, Cloud) |
| `functional/<funktion>/` | Vitest oder Selenium | fachliche Prüfungen des Projektverantwortlichen; laufen nicht in `npm test` |

## Befehle

Alle Implementierungstests (Unit und Integration, ohne System- und
funktionale Tests):

```bash
npm test
```

Einzelne Datei oder Ordner:

```bash
npx vitest run --config configs/vite/vitest.config.ts tests/implementation/unit/core
```

Im Watch-Modus während der Entwicklung:

```bash
npx vitest --config configs/vite/vitest.config.ts
```

### Gemeinsame Einrichtung (jsdom)

Unit-, Integrations- und funktionale Tests laden vorab
`tests/helpers/jsdomSetup.ts` (`setupFiles` in `configs/vite/vitest.config.ts`
und `vitest.functional.config.ts`). Die Datei

- lässt `waitFor` und `findBy…` bis zu 3 Sekunden warten statt 1, damit ein
  voller Lauf mit vielen gleichzeitigen Testdateien nicht zufällig scheitert;
- gibt dem Raster von ag-grid eine Breite von 5000 px. jsdom misst keine
  Breite, und ag-grid zeichnet seit 36.3 nur die Spalten, die in die Breite
  passen. Das echte Verhalten im Browser prüfen die Systemtests.

Ein Test, der auf die Meldung eines Klicks oder Doppelklicks der Tabelle
wartet, klickt einmal und wartet danach; er klickt nicht innerhalb von
`waitFor`. ag-grid meldet Klicks verzögert, und jeder Klick in `waitFor`
löst sofort den nächsten aus, sodass der Test hängt.

## Systemtests (Selenium)

Sie steuern die laufende App im Browser und finden Elemente nur über
`data-testid` (Regel 7). Sie laufen nicht in `npm test`.

### Zwei Modi

| Modus | Aufruf | Backend | App |
|---|---|---|---|
| echtes System (Vorgabe, `replay: false`) | `npm run test:system` | das echte Backend mit Datenbank, lokal | läuft bereits unter `baseUrl` (Vorgabe `https://et.localhost`); der Test startet nichts |
| Replay (`replay: true`) | `npm run test:system:replay` | Replay-Server, der die Mitschnitte aus `tests/fixtures/backend/` abspielt | Vite-Dev-Server, den der Testlauf selbst startet; `baseUrl` gilt nicht |

`npm run test:system:replay` setzt `SYSTEM_TEST_REPLAY=true` und
`SYSTEM_TEST_HEADLESS=true`; derselbe Modus lässt sich auch mit `replay: true`
in `settings.ts` einschalten.

### Voraussetzungen (echtes System)

- Die App läuft unter der Basis-URL (Vorgabe `https://et.localhost`, lokal samt
  Backend und Datenbank). Der Test startet die App nicht selbst. Für den Dev-Server:
  `npm run dev`, Basis-URL `http://localhost:5173`.
- Der Browser ist installiert (Chrome oder Firefox). Den Treiber holt Selenium
  Manager selbst; ein Treiber im `PATH` wird genutzt und muss zur
  Browserversion passen.
- Die Anmeldung braucht keine Zugangsdaten: Erscheint die Anmeldeseite, klickt
  der Test den Anmelde-Knopf, und das Backend meldet an.
- Die Testpatienten kommen aus dem EZF-Backend (`docs/TestCases`); Systemtests lesen sie nur.
  Tests, die speichern, legen eigene Patienten an: `patientMasterData` legt Hannelore LoreHan mit
  PIZ `98765432` an (`ownPatient` in `testData.ts`). Diese PIZ gibt es in den Testdaten nicht und
  der Test nimmt immer dieselbe: **vor jedem Lauf gegen das echte System die Datenbank auf die
  Testdaten zurücksetzen**, sonst ist die PIZ schon vergeben.

### Aufruf

```bash
npm run test:system
npm run test:system:replay
```

Einzelne Werte lassen sich ohne Änderung der Datei über Umgebungsvariablen setzen:

```bash
SYSTEM_TEST_BASE_URL=http://localhost:5173 SYSTEM_TEST_HEADLESS=true SYSTEM_TEST_RUN=login npm run test:system
```

### Replay-Modus (Cloud)

Beim Start des Testlaufs (Vitest-`globalSetup`,
`tests/implementation/system/globalSetup.ts`) passiert bei `replay: true`:

1. Der Replay-Server (`tests/helpers/systemBackend/replayServer.ts`, Node-`http`, freier Port auf `127.0.0.1`) lädt alle Dateien aus `tests/fixtures/backend/`.
2. Ein Vite-Dev-Server mit `configs/vite/vite.config.ts` startet auf `127.0.0.1` an einem freien Port. Ein kleines Plugin liefert `/config.json` aus der Vorlage `tests/fixtures/config/config.json` mit `api.url` = Adresse des Replay-Servers; `public/config.json` bleibt unberührt. Beide Server laufen auf demselben Host, damit das Anmelde-Cookie (`SameSite=Lax`) gilt.
3. Die Adresse der App geht per `provide`/`inject` an die Tests; sie ersetzt `baseUrl`.

Bei `replay: false` startet der `globalSetup` nichts.

So antwortet der Replay-Server:

- Eine Anfrage wird über Methode + Pfad + Query exakt wie aufgezeichnet gefunden und mit Status und Body des Mitschnitts beantwortet. Gibt es dieselbe Anfrage mehrfach (auch in mehreren Dateien), gewinnt die letzte (Dateien alphabetisch).
- CORS mit Credentials: `Origin` wird zurückgegeben, `Access-Control-Allow-Credentials: true`, `OPTIONS` wird beantwortet.
- Die Anmeldung beantwortet der Server selbst und mit Zustand: `/getLoginUrl` liefert `<Replay-Server>/login`; `/login` setzt das Cookie `replay-login=1` und leitet mit 303 zur App um; `/isAuthenticated` antwortet mit dem aufgezeichneten 200-Body, wenn das Cookie da ist, sonst mit dem aufgezeichneten 401; `/getLogoutUrl` liefert die Adresse der App, `/getlogout` löscht das Cookie.
- Die Patienten hält der Server im Speicher; Anfang ist die aufgezeichnete Liste aller Patienten (`getPatientList` ohne Filter, `01-start`, 25 Patienten). Abfragen der Patiententabelle (`getPatientList`, `getTableRowCount`, Tabelle `patients`) beantwortet er daraus, nicht aus einem einzelnen Mitschnitt: Er sucht `contains+<Text>` (Teilzeichenkette, Groß- und Kleinschreibung egal; vom echten Backend bestätigt) und `equals+<Text>` in PIZ, Vorname und Nachname, verknüpft mit `OR`/`AND`, und liefert alle Treffer in der Reihenfolge der Liste (`startrow`/`endrow` zählen nicht). Andere Spalten, Operatoren oder Tabellen beantwortet weiter der Mitschnitt, sonst 404. Die Auswertung stimmt mit allen aufgezeichneten Suchabfragen überein (Test `patientFilter.test.ts`).
- `POST /persistPatient` fügt den Patienten aus dem Body am Ende der Liste hinzu (`is_new`) oder ersetzt den mit gleicher `id`; die Antwort kommt aus dem Mitschnitt (`07-new_patient`, 204). Neue Patienten stehen im echten Backend nicht am Ende der Liste; Tests dürfen nicht von der Position abhängen.
- `POST /persistProcessTemplate` (Builder, „Speichern“) und `GET /getTreeByProcessId` für „Organoids“ kommen aus dem Mitschnitt `08-process-builder` (Antwort 204; die Vorlage bleibt nach dem Speichern unverändert, der Mitschnitt enthält nur den Stand vor dem Speichern). Tests, die speichern, laden danach nicht neu.
- `POST /__replay/reset` stellt die Liste wie beim Start wieder her. Der Läufer (`runSystemTests`) ruft es vor jedem Test im Replay-Modus auf, damit Tests voneinander unabhängig sind und nichts wächst. Der Zustand lebt nur im Speicher; die Mitschnitte bleiben unverändert.
- Jede andere Anfrage ohne Mitschnitt bekommt 404. Am Ende des Testlaufs steht die Liste dieser Anfragen (Methode, Pfad, Query, bei Tabellenabfragen der lesbare Filter) im Terminal. Ein Test, der an einer solchen Anfrage scheitert, braucht einen neuen Mitschnitt; Fachdaten werden nie erfunden.

#### ChromeDriver in der Cloud

Selenium Manager lädt den Treiber lokal selbst. In der Cloud kommt er nicht an
`googlechromelabs.github.io` heran, und ein Treiber im `PATH` passt oft nicht zu
Chrome. Dort den zur Chrome-Version (`google-chrome --version`) passenden Treiber
laden (Server `storage.googleapis.com` ist erreichbar) und über
`SYSTEM_TEST_CHROMEDRIVER` angeben:

```bash
VERSION=158.0.8127.88   # aus google-chrome --version
curl -sSfO https://storage.googleapis.com/chrome-for-testing-public/$VERSION/linux64/chromedriver-linux64.zip
unzip chromedriver-linux64.zip -d /pfad/ausserhalb/des/repos
SYSTEM_TEST_CHROMEDRIVER=/pfad/ausserhalb/des/repos/chromedriver-linux64/chromedriver npm run test:system:replay
```

Ohne die Variable bleibt alles wie bisher; lokal wird sie nicht gebraucht.

#### Neue Mitschnitte aufnehmen und umwandeln

1. Im Browser des Projektverantwortlichen (Entwicklerwerkzeuge, Netzwerk) den Ablauf gegen das echte System ausführen und als HAR-Datei speichern (z. B. `07-neuer-ablauf.har`). Die Datei kommt nicht ins Repo (`*.har` ist ignoriert), sie enthält Header und Cookies.
2. Umwandeln (Node 22.18 oder neuer):

   ```bash
   node tests/helpers/systemBackend/harToFixtures.ts <HAR-Datei oder Ordner> [--backend <host>] [--out <ordner>]
   ```

   Das Ergebnis liegt als `tests/fixtures/backend/<name>.json`; Header und Cookies sind entfernt, ein Hinweis erscheint, wenn Wörter wie `token` oder `session` vorkommen. Vor dem Einchecken die Datei ansehen.
3. Der Replay-Server liest alle Dateien des Ordners; nichts weiter anmelden. Die Liste der Anfragen ohne Mitschnitt am Ende des Replay-Laufs zeigt, was noch fehlt.

### Einstellungen

Alle Einstellungen stehen in der Funktion `systemTestSettings()` in
`tests/implementation/system/settings.ts`; dort passt der Projektverantwortliche an.

| Einstellung | Vorgabe | Umgebungsvariable | Bedeutung |
|---|---|---|---|
| `browsers` | `["chrome"]` | `SYSTEM_TEST_BROWSERS` (kommagetrennt) | Browser, in denen jeder Test läuft: `chrome`, `firefox` oder beide |
| `headless` | `false` | `SYSTEM_TEST_HEADLESS` (`true`/`false`) | Browser ohne sichtbares Fenster |
| `baseUrl` | `https://et.localhost` | `SYSTEM_TEST_BASE_URL` | Adresse der laufenden App; im Replay-Modus ersetzt durch die Adresse des selbst gestarteten Dev-Servers |
| `replay` | `false` | `SYSTEM_TEST_REPLAY` (`true`/`false`) | Replay-Server und App selbst starten statt gegen das echte System zu laufen |
| `chromeDriver` | `""` (Selenium Manager) | `SYSTEM_TEST_CHROMEDRIVER` | Pfad zu einem ChromeDriver, der zur Chrome-Version passt (Cloud) |
| `run` | `[]` (alle) | `SYSTEM_TEST_RUN` (kommagetrennt) | Namen der Tests, die laufen; die übrigen erscheinen als übersprungen |
| `keepBrowserOpen` | `false` | – | Browser nach dem Test offen lassen |
| `screenshotOnFailure` | `true` | – | bei einem Fehler Screenshot nach `test-results/system/` (von Git ignoriert) |
| `waitSeconds` | `10` | – | Wartezeit in Sekunden auf Elemente |
| `slowDownMs` | `0` | – | Pause nach jedem Schritt in Millisekunden, zum Zuschauen |

Ohne Umgebungsvariable gilt der Wert aus `systemTestSettings()`.

### Aufbau

Alles liegt in `tests/implementation/system/`:

- `systemTests.test.ts`: der Starter, die einzige Testdatei; listet jeden Test als Name → Beschreibung und Szenario.
- `scenarios/`: ein Testablauf pro Datei, eine Funktion `(app: App) => Promise<void>`, aus Bausteinen zusammengesetzt, ohne Einstellungen und Selenium-Details.
- `steps/`: wiederverwendbare Bausteine und `runSystemTests.ts`:
  - `browser.ts`: Browser, Elemente per Test-ID, klicken, tippen, `replaceText` (Feldinhalt ersetzen), Zellen von Drittkomponenten unterhalb einer Test-ID (`waitForBelow`);
  - `address.ts`: Parameter der Adresse lesen und prüfen (`expectAddressPiz`);
  - `login.ts`, `navigation.ts` (Tab, Sidebar, Neuladen), `patientTable.ts` (Zeilen, Zellen, `showRow`, Link mit `piz`), `patientSearch.ts`, `patientForm.ts` (Formular für Stammdaten).
- `testData.ts`: die Testpatienten (PIZ, Name), `patientLabel` und `ownPatient`, den Patienten, den Tests anlegen; Szenarien nennen Patienten dort, nicht als eigene Zahlen.

Aktuelle Tests:

| Name | Prüft |
|---|---|
| `login` | App öffnen, anmelden, Tab-Leiste `core.tab-bar` sichtbar |
| `navigationReload` | Tab „Prozesse“, Sidebar-Eintrag „Builder“, Neuladen: gleiche Adresse, Tab `aria-selected="true"`, Eintrag `aria-current="page"`, Builder-Seite sichtbar |
| `patientTable` | Tab „Übersicht“, erste Zeile der Patiententabelle anklicken: `?piz=` der Zeile in der Adresse und Zeile markiert (`ag-row-selected`); nach dem Neuladen derselbe `piz` und dieselbe Markierung |
| `patientRowActions` | Para Noid (`30116626`) in der Übersicht: Doppelklick auf die Zeile und die Menü-Aktion „In Prozessen öffnen“ (Drei-Punkte-Menü) öffnen die Seite „Prozesse“ mit `piz` in der Adresse; der Stift öffnet die Stammdaten (`patient.core-data-panel`) |
| `patientSearch` | Kopfzeile: „0568“ ins Patientenfeld tippen (findet Sham Phoo `05687261` und Klara Fall `05687262`), Treffer wählen: `piz` in der Adresse, Feld zeigt „Sham Phoo (05687261)“; danach „Fall“ (Teil des Nachnamens), Klara Fall wählen |
| `patientLink` | Bond (`00700700`) per Link `/core/overview?piz=…` öffnen: `piz` in der Adresse, Feld „James Bond (00700700)“, Zeile markiert; nach dem Neuladen unverändert; Stift setzt `edit=1`; Tab „Prozesse“: `piz` bleibt, `edit` fällt weg; Sidebar-Eintrag „Builder“: `piz` bleibt |
| `patientMasterData` | „Neuer Patient“: Hannelore LoreHan (`98765432`) anlegen: `piz` in der Adresse, Kopfzeile und Tabellenzeile zeigen sie; Stift, Vorname auf „Lore“ ändern, speichern: Kopfzeile und Tabelle zeigen „Lore“. Läuft im echten System nur nach dem Zurücksetzen der Datenbank |
| `builderCreateAll` | Builder, Vorlage „Organoids“ öffnen, im Hauptformular nacheinander `str`, `integer`, `float`, `date`, `datetime`, `enum`, `bool` über „Hinzufügen“ anlegen und beschriften, ein Unterformular durch Ziehen des Bausteins „Formular“ auf das Ende der Feldliste; „Speichern“ wird aktiv. „JSON“ zeigt den ungespeicherten Entwurf mit einer Karte je neuem Feld; Schließen lässt „Speichern“ aktiv. Speichern (`persistProcessTemplate`, 204): „Speichern“ ist wieder aus. Nach dem Speichern wird nicht neu geladen (der Replay-Server hält die Vorlage nicht) |
| `builderRemoveRestore` | Builder, Vorlage „Organoids“: neue Felder `enum` („Rot“, „Grün“ als Auswahlen), `bool` (Voreinstellung „Ja“) und `date` anlegen; beim Datumsfeld sind die Schalter des Höchstdatums gesperrt und der Hinweis „nicht verfügbar“ steht (die Einstellung ist in der App abgeschaltet). Das Feld „Freeze Date“ und das Unterformular „Aliquots“ entfernen: beide stehen in „Entfernt“; „Freeze Date“ wiederherstellen: Zeile zurück, Eintrag weg, „Aliquots“ bleibt entfernt. „JSON“: Karten der neuen Felder, Rohdaten mit den Auswahlen, das entfernte „Aliquots“ ist als entfernt markiert und lässt sich mit „Entfernte anzeigen“ aus- und einblenden. Speichern (204): „Speichern“ ist wieder aus |
| `builderJsonView` | Builder, Vorlage „Organoids“ öffnen (nichts ändern), „JSON“: Dialog, Karten (Hauptformular, Felder, Unterformular „Aliquots“) und Navigationsbaum sind da; ein Formular ein- und ausklappen (`aria-expanded`); die Suche zeigt nur die Treffer, ohne Treffer erscheint der Hinweis, „Leeren“ stellt alle Karten wieder her; „Im JSON zeigen“ wechselt in den Reiter „JSON“ und markiert die Stelle (`data-active`); Schließen lässt „Speichern“ aus |

### Neuen Test hinzufügen

1. Fehlende Bausteine als Funktion mit `app` in `steps/<thema>.ts` ergänzen; ein Baustein, den mehrere Szenarien brauchen, wird nicht kopiert.
2. Das Szenario in `scenarios/<name>.ts` schreiben (`export async function nameScenario(app: App)`).
3. In `systemTests.test.ts` einen Eintrag mit Name, Beschreibung und Szenario ergänzen (dort steht ein auskommentiertes Beispiel).

### Test-IDs prüfen

Bei jedem Systemtest wird zuerst geprüft, ob die benötigten Test-IDs mitgeplant
sind. Die IDs werden direkt aus den `testIds.ts` der Besitzer importiert (nicht
über `index.ts`, damit React nicht mitlädt). Fehlt eine ID, kommt sie in den Code
des Besitzers (Regel 7.3); ein anderer Selektor ist nicht erlaubt.

## Funktionale Tests

Sie gehören dem Projektverantwortlichen und laufen nicht in `npm test`. Jeder
Test druckt seine Eingaben und das Ergebnis lesbar aus und prüft, wo das
Ergebnis feststeht, die erwartete Ausgabe. Eingaben lassen sich über
Umgebungsvariablen ändern; ohne Angabe läuft ein Standardszenario.

Alle funktionalen Tests oder einen einzelnen (Teil des Dateinamens):

```bash
npm run test:functional
npm run test:functional -- error_shown_to_user
```

Mit Parametern, z. B. eine Warnung bei Konsolen-Level `debug`:

```bash
SEVERITY=warning CONSOLE_LEVEL=debug MESSAGE="Ein Teil der Daten fehlt." npm run test:functional -- error_shown_to_user
```

| Funktion | Szenario | Prüft | Parameter |
|---|---|---|---|
| `dialogs` | `error_shown_to_user` | Ein mit `reportError` gemeldeter Fehler zeigt im Dialog Titel, Meldung und Details (Zeitpunkt, Fehler-ID, Fehler) und schreibt im Log denselben Eintrag; der Stacktrace erscheint nur bei Konsolen-Level `debug`. Der Test zeigt keine Pixel; das Aussehen zeigt die Demo-Seite `/dev/core/dialogs` (`npm run dev`, dann `http://localhost:5173/dev/core/dialogs`). | `SEVERITY` (`error`, `warning`), `MESSAGE`, `CONSOLE_LEVEL` (`debug`, `info`, `warn`, `error`) |

## Alte Selenium-Tests (`src_old`)

Die bisherigen Selenium-Tests liegen nur noch als Vorlage in
`src_old/Tests/Selenium` und werden nicht ausgeführt. Sie liefen mit Mocha
gegen eine laufende App und brauchen die alte Abhängigkeitsliste aus
`src_old/misc/package.json` (u. a. `mocha`, `mochawesome`,
`selenium-webdriver`), die im neuen `package.json` nicht mehr enthalten ist.
Frühere Aufrufe stehen in `src_old/misc/script_collections.txt`, z. B.:

```bash
npx mocha src_old/Tests/Selenium/OverviewTests.ts --grep "filter" --reporter mochawesome --reporter-options reportDir=mochawesome-report,reportFilename=index,quiet=true
```
