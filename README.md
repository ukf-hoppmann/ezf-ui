# ezf-ui

Web-Oberfläche zum ET-/EZF-Backend. Die Anwendung ist mit React, TypeScript,
Vite und MUI gebaut und besteht aus einem schlanken Core und Plugins, die sich
per Konfiguration an- und ausschalten lassen. Ohne Anmeldung zeigt sie nur eine
Login-Seite; Anmelden und Abmelden laufen über das Backend.

Für die Entwicklung (Befehle, Tests, Aufbau) siehe [README_DEV.md](README_DEV.md).

## Funktionen

Der Core liefert Anmeldung, Navigation (Tabs und Seitenleisten), Sprachwahl
(Deutsch, Englisch, Französisch), Hinweise und Dialoge. Die Fachfunktionen
kommen aus Plugins:

| Plugin | Funktion | Braucht |
|---|---|---|
| `patient` | Patientenübersicht, Suche, Stammdaten anlegen und bearbeiten | – |
| `process-manager` | Prozesse eines Patienten erfassen und bearbeiten, Prozessübersicht je Vorlage | `patient` |
| `process-builder` | Editor für Prozessvorlagen | `process-manager` |
| `molecular-data` | Bereich „Genetics“: Patientendaten für den Variantenfilter laden, geladene Varianten als Liste anzeigen (je Variante ein Paper, Inhalt per Config) | `patient` |

Ein Plugin ist nur aktiv, wenn auch alle Plugins aktiv sind, die es braucht.

## Voraussetzungen

- Ein laufendes EZF-Backend.
- UI und Backend liegen unter derselben Domain (z. B. `https://et.localhost` und
  `https://backend.et.localhost`), damit das Anmelde-Cookie mitgesendet wird.
- Das Backend leitet nach dem Login (`redirectafterlogin`) auf die Adresse der UI.
- Zum Bauen Docker oder Node.js (siehe [README_DEV.md](README_DEV.md)).

## Deployment

1. **Bauen:** Das Image baut die App und liefert sie mit nginx aus.

   ```bash
   docker build . -f Docker/DOCKERFILE -t frontend
   ```

   Ohne Docker: `npm ci && npm run build`; das Ergebnis liegt in `dist/` und
   kann von jedem Webserver ausgeliefert werden. Ein Typ- oder Lint-Fehler
   bricht den Build ab.

2. **Konfigurieren:** Zwei Dateien liegen neben der Anwendung, werden im Browser
   ohne Zwischenspeicher geladen und lassen sich ohne neuen Build ändern
   (nach dem Ändern genügt ein Neuladen). Vorlagen liegen in `configs/`:

   | Datei | Zweck | Vorlage |
   |---|---|---|
   | `config.json` | Backend-Adresse (`api.url`), Logging, Banner, Links | `configs/config.example.json` |
   | `plugins.json` | welche Plugins und Funktionen laufen, Reihenfolge der Tabs | `configs/plugins.example.json` |

   Mindestens nötig:

   ```json
   { "api": { "url": "https://backend.et.localhost" } }
   ```

   ```json
   { "plugins": {} }
   ```

   Fehlt eine Datei oder ist sie ungültig, startet die App nicht und zeigt
   einen Hinweis mit Fehlercode. Alle Einstellungen:
   [Konfiguration](docs/techdocs/configuration.md).

3. **Plugins wählen:** In `plugins.json` je Plugin `enabled` setzen, bei Bedarf
   einzelne Funktionen über `features`:

   ```json
   {
     "plugins": {
       "patient": { "enabled": true },
       "process-manager": { "enabled": true, "features": { "processes": true, "process-overview": true } },
       "process-builder": { "enabled": true },
       "molecular-data": { "enabled": true, "features": { "filter": true } }
     }
   }
   ```

   Ein Plugin, das nicht genannt ist, ist aus. Eine unbekannte Plugin-ID stoppt
   den Start.

## Bedienung in Kürze

- Die Sprache wird aus dem Browser erkannt und lässt sich mit `?lng=de|en|fr`
  in der URL setzen.
- Jede Ansicht hat eine eigene Adresse der Form `/<Besitzer>/<Name>` und übersteht
  ein Neuladen; `/` führt zur Startansicht (einstellbar mit `navigation.start`).

## Probleme

| Symptom | Erste Prüfung |
|---|---|
| „Die Anwendung ist falsch konfiguriert“ | `config.json`/`plugins.json` vorhanden und gültig? Fehlercode in den technischen Details |
| „Keine Verbindung zum Server“ | stimmt `api.url`, läuft das Backend? |
| nur die Login-Seite, obwohl angemeldet | UI und Backend unter derselben Domain? Cookie abgelaufen? |

Weitere Fehlerbilder und Betrieb: [Betrieb](docs/techdocs/operations.md).

## Weiterführend

- [Konfiguration](docs/techdocs/configuration.md): alle Einstellungen
- [Betrieb](docs/techdocs/operations.md): Deployment, Docker, Fehlerbilder
- [Architektur](docs/techdocs/architecture.md): Aufbau von Core und Plugins
- [README_DEV.md](README_DEV.md): Entwicklung und Tests
- Version: `docs/VERSION`
