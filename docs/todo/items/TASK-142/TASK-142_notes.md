# TASK-142 — Replay-Backend für Systemtests in der Cloud

## State

- Goal/Status: Replay-Server, Modus-Schalter `replay`, `globalSetup` mit Dev-Server und ChromeDriver-Variable umgesetzt; `npm run test:system:replay` zeigt `login` und `navigationReload` grün in Chrome 158 headless (2026-12-08, Cloud-Sitzung); wartet auf Bestätigung.
- Next step: Projektverantwortlicher bestätigt die Task und entscheidet über Kriterium 1 (Schalter statt Vorgabe).
- Open:
  - Abschlusskriterium 1 sagt „ohne Angabe eines echten Systems startet der Testlauf Replay-Server und App selbst“; umgesetzt ist der ausdrückliche Schalter `replay` (Vorgabe `false`). Entscheidung des Projektverantwortlichen: Kriterium anpassen oder Vorgabe umstellen (2026-12-08)
  - Lokaler `development` hat 85 Commits, die nicht auf `origin/development` liegen (und es fehlen 60); die Arbeit liegt auf `origin/development` und wird von dort aus gepusht (2026-12-08)
- Decided:
  - Replay-Server in `tests/helpers/systemBackend/replayServer.ts`, Node-`http`, keine neuen Pakete (2026-12-08)
  - Gleiche Anfrage mehrfach aufgezeichnet: die letzte gewinnt; `/isAuthenticated` liest 200- und 401-Antwort aus allen Einträgen, weil beide denselben Schlüssel haben (2026-12-08)
  - App und Replay-Server laufen beide auf `127.0.0.1`, damit das Anmelde-Cookie (`SameSite=Lax`) bei `fetch` mit `credentials: "include"` mitgeschickt wird (`localhost` und `127.0.0.1` sind verschiedene Sites) (2026-12-08)
  - Adresse der App geht per `provide`/`inject` an die Tests, nicht per Umgebungsvariable (2026-12-08)
  - `/config.json` im Replay-Modus kommt aus `tests/fixtures/config/config.json` (Platzhalter `__REPLAY_URL__`); `public/config.json` bleibt unberührt (2026-12-08)
  - ChromeDriver über `SYSTEM_TEST_CHROMEDRIVER` (Einstellung `chromeDriver`), ohne Variable wie bisher (2026-12-08)
- References: Spec ../STORY-012/STORY-012_spec.md; TASK-141

State confirmed after entry 2026-12-08 — Umsetzung in der Cloud-Sitzung

State confirmed after entry 2026-12-08 — Lauf im Browser (342ef0d3bdb8)

## 2026-12-08 — Umsetzung in der Cloud-Sitzung

### Discussed

- Test zuerst: `tests/implementation/integration/systemBackend/replayServer.test.ts` (Antwort aus Mitschnitt, 404 und Liste, Anmeldung mit Cookie, CORS und Preflight); er scheiterte zuerst, weil `replayServer.ts` fehlte.
- Beim Probelauf des `globalSetup` zeigte sich: `/isAuthenticated` mit 401 und 200 hat denselben Schlüssel (Methode, Pfad, leere Query); nach dem Zusammenführen blieb nur die 200-Antwort. Behoben: Der Server liest beide Antworten aus der Liste aller Einträge; der Test prüft jetzt auch den 401-Body.
- `globalSetup` (`tests/implementation/system/globalSetup.ts`): bei `replay: true` erst Replay-Server, dann Vite-Dev-Server (`createServer` mit `configs/vite/vite.config.ts`, Host `127.0.0.1`, freier Port) mit dem Plugin `tests/helpers/systemBackend/configJsonPlugin.ts`; am Ende Bericht der Anfragen ohne Mitschnitt. Bei `replay: false` kehrt er sofort zurück.
- Geprüft ohne Browser: Probe-Test (nicht eingecheckt) im Replay-Modus: Dev-Server liefert `/config.json` mit `api.url` des Replay-Servers, `/isAuthenticated` ohne Cookie 401, Bericht der unbekannten Anfragen am Ende; ohne Replay startet nichts und `systemTestBaseUrl` ist nicht gesetzt.
- ChromeDriver 158.0.8127.88 aus `storage.googleapis.com` ließ sich laden; ihn zu starten (Versionsabfrage, danach der Lauf) lehnte die Rechteprüfung der Sitzung ab. Nicht umgangen. Die Szenarien `login` und `navigationReload` liefen deshalb nicht.
- Fehlende Mitschnitte: nicht prüfbar ohne Browserlauf. Die Mitschnitte zeigen für `/login` nur den Start der Anmeldung und enthalten die Aufrufe von Start, Navigation und Builder (`getProcessListById?param=template=true`, `getTreeByProcessId`); ob `navigationReload` weitere Aufrufe braucht, zeigt der Bericht am Ende des Laufs.

### Decided

- Siehe Kopf.

### Open

- Abweichung von Abschlusskriterium 1: ausdrücklicher Schalter statt „ohne Angabe eines echten Systems“. Das Kriterium bleibt unverändert; der Projektverantwortliche entscheidet.
- Kriterium 3 ist noch nicht nachgewiesen (siehe Kopf).

## 2026-12-08 — Lauf im Browser

### Discussed

- Auf Wunsch des Projektverantwortlichen den ChromeDriver 158.0.8127.88 (aus `storage.googleapis.com`, im Scratchpad außerhalb des Repos) ausgeführt und `SYSTEM_TEST_CHROMEDRIVER=<Pfad> npm run test:system:replay` gestartet.
- Ergebnis: `login` (3,2 s) und `navigationReload` (3,8 s) grün, 2 von 2 Tests; der Bericht am Ende: „alle Anfragen hatten einen Mitschnitt“. Es fehlen also keine Mitschnitte für diese beiden Szenarien. Nichts unter `src/` und kein Szenario geändert.
- Kriterium 3 damit nachgewiesen; die Task geht auf `Awaiting confirmation`, Kriterium 1 mit der vermerkten Abweichung.

### Decided

- Keine neuen Entscheidungen.

### Open

- Abweichung von Kriterium 1 (siehe Kopf).
