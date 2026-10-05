# Tests

Aufbau und Regeln: Skill `claude-harness:testing`; Werkzeuge und Test-IDs:
Regeln 7 und 8 in `docs/development/architecture.md`.

| Ordner | Werkzeug | Inhalt |
|---|---|---|
| `implementation/unit/` | Vitest | eine Einheit isoliert; spiegelt die Ordnerstruktur von `src/` |
| `implementation/integration/` | Vitest | mehrere Teile zusammen |
| `implementation/system/` | Selenium | die ganze App im Browser (noch keine Tests) |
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
| `dialogs` | `error_shown_to_user` | Ein mit `reportError` gemeldeter Fehler zeigt im Dialog Titel, Meldung und Details (Zeitpunkt, Fehler-ID, Sitzungs-ID, Fehler) und schreibt im Log denselben Eintrag; der Stacktrace erscheint nur bei Konsolen-Level `debug`. Der Test zeigt keine Pixel; das Aussehen zeigt die Demo-Seite `/dev/core/dialogs` (`npm run dev`, dann `http://localhost:5173/dev/core/dialogs`). | `SEVERITY` (`error`, `warning`), `MESSAGE`, `CONSOLE_LEVEL` (`debug`, `info`, `warn`, `error`) |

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
