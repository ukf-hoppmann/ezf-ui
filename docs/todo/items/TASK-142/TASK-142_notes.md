# TASK-142 — Replay-Backend für Systemtests in der Cloud

## State

- Goal/Status: Abgeschlossen; vom Projektverantwortlichen bestätigt (2026-12-09); danach um die abgeleitete Patientensuche erweitert (2026-12-09).
- Next step: keiner.
- Open:
  - keine
- Decided:
  - Abschlusskriterium 2 um die Ausnahme der Patientensuche ergänzt, auf Wunsch des Projektverantwortlichen (2026-12-09)
  - Nachtrag: Patientenabfragen ohne Mitschnitt werden aus der aufgezeichneten Gesamtliste abgeleitet (Teilzeichenkette in PIZ, Vorname, Nachname, alle Treffer); ein Mitschnitt gewinnt; alles andere bleibt 404 (2026-12-09)
  - Replay-Server in `tests/helpers/systemBackend/replayServer.ts`, Node-`http`, keine neuen Pakete (2026-12-08)
  - Gleiche Anfrage mehrfach aufgezeichnet: die letzte gewinnt; `/isAuthenticated` liest 200- und 401-Antwort aus allen Einträgen, weil beide denselben Schlüssel haben (2026-12-08)
  - App und Replay-Server laufen beide auf `127.0.0.1`, damit das Anmelde-Cookie (`SameSite=Lax`) bei `fetch` mit `credentials: "include"` mitgeschickt wird (`localhost` und `127.0.0.1` sind verschiedene Sites) (2026-12-08)
  - Adresse der App geht per `provide`/`inject` an die Tests, nicht per Umgebungsvariable (2026-12-08)
  - `/config.json` im Replay-Modus kommt aus `tests/fixtures/config/config.json` (Platzhalter `__REPLAY_URL__`); `public/config.json` bleibt unberührt (2026-12-08)
  - ChromeDriver über `SYSTEM_TEST_CHROMEDRIVER` (Einstellung `chromeDriver`), ohne Variable wie bisher (2026-12-08)
  - Abschlusskriterium 1 umformuliert: Replay-Server und App starten mit dem Schalter `replay` bzw. `npm run test:system:replay`, ohne ihn startet nichts (2026-12-08)
- References: Spec ../STORY-012/STORY-012_spec.md; TASK-141

State confirmed after entry 2026-12-08 — Lauf im Browser

State confirmed after entry 2026-12-09 — Abschluss bestätigt (d232a3e46a83)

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

## 2026-12-08 — Abschlusskriterium 1 angepasst

### Discussed

- Abschlusskriterium 1 verlangte, dass ohne Angabe eines echten Systems Replay-Server und App starten; seit TASK-141 ist https://et.localhost die Vorgabe der Basis-URL, ohne Angabe läuft also immer der lokale Modus. Umgesetzt ist der ausdrückliche Schalter `replay`.

### Decided

- Offen vom 2026-12-08 (Kriterium 1) erledigt: Das Kriterium lautet jetzt „Mit `replay` (bzw. `npm run test:system:replay`) startet der Testlauf Replay-Server und App selbst; ohne den Schalter wird nichts gestartet.“ (Projektverantwortlicher).
- Der Hinweis auf den veralteten lokalen Branch der Cloud-Sitzung entfällt; die Arbeit liegt vollständig auf `origin/development`.

### Open

- keine

## 2026-12-08 — Lauf im Browser

### Discussed

- Auf Wunsch des Projektverantwortlichen den ChromeDriver 158.0.8127.88 (aus `storage.googleapis.com`, im Scratchpad außerhalb des Repos) ausgeführt und `SYSTEM_TEST_CHROMEDRIVER=<Pfad> npm run test:system:replay` gestartet.
- Ergebnis: `login` (3,2 s) und `navigationReload` (3,8 s) grün, 2 von 2 Tests; der Bericht am Ende: „alle Anfragen hatten einen Mitschnitt“. Es fehlen also keine Mitschnitte für diese beiden Szenarien. Nichts unter `src/` und kein Szenario geändert.
- Kriterium 3 damit nachgewiesen; die Task geht auf `Awaiting confirmation`.

### Decided

- Keine neuen Entscheidungen.

### Open

- keine

## 2026-12-09 — Abschluss bestätigt

### Discussed

- Der Projektverantwortliche bestätigt den Abschluss.

### Decided

- Status Completed, ins Archiv verschoben (Projektverantwortlicher, 2026-12-09).

### Open

- keine

## 2026-12-09 — Nachtrag: Patientensuche aus der Gesamtliste

### Discussed

- Beim Nachziehen von TASK-051 (Namenssuche) fehlten im Replay Mitschnitte für Suchtexte wie „Sham“ oder „Fall“. Der Server fand Anfragen nur über den exakten Schlüssel Methode + Pfad + Query; der Suchtext steckt im Base64-Filter. Die Daten reichen aber aus: `01-start` enthält alle 25 Patienten ohne Filter.
- Der Projektverantwortliche wünscht: der Replay-Server durchsucht nur PIZ, Vorname und Nachname als Teilzeichenkette und zeigt alle Treffer; das darf ohne neue Task im Bestand nachgezogen werden.

### Decided

- Neues Modul `tests/helpers/systemBackend/patientFilter.ts`; der Replay-Server nutzt es nur, wenn es keinen exakten Mitschnitt gibt. Unterstützt: `contains+`/`equals+` auf `primary_hospital_id`, `first_name`, `last_name`, `OR`/`AND`, `getPatientList` und `getTableRowCount`; Groß- und Kleinschreibung egal (Annahme); Reihenfolge der Gesamtliste, `startrow`/`endrow` zählen nicht. Anderes bleibt 404 und erscheint in der Liste unbekannter Anfragen.
- Die Auswertung ist gegen alle aufgezeichneten Abfragen mit Bedingung geprüft (gleiche Treffer, gleiche Reihenfolge, gleiche Zahl): Test `tests/implementation/integration/systemBackend/patientFilter.test.ts`.
- Abschlusskriterium 2 („Anfrage ohne Mitschnitt: 404“) gilt für diese Patientenabfragen nicht mehr; der Wortlaut der Task ist unverändert (Änderung des Wortlauts braucht die Zustimmung des Projektverantwortlichen).

### Open

- Wortlaut von Abschlusskriterium 2 um die Ausnahme ergänzen? Entscheidung des Projektverantwortlichen.

## 2026-12-09 — Kriterium 2 ergänzt

### Discussed

- Der Projektverantwortliche bittet, Abschlusskriterium 2 um die Ausnahme der abgeleiteten Patientensuche zu ergänzen.

### Decided

- Kriterium 2 lautet jetzt: Anfrage ohne Mitschnitt gibt 404 und wird gemeldet; Ausnahme sind Abfragen der Patiententabelle, die aus der aufgezeichneten Gesamtliste abgeleitet werden (Projektverantwortlicher, 2026-12-09).

### Open

- keine
