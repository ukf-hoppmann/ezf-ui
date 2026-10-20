# TASK-021 — Spec: Selenium für Systemtests einrichten

## Ziel

Systemtests laufen im Browser gegen die laufende App und das laufende Entwicklungs-Backend. Der erste Test prüft: Tab wählen, Sidebar-Eintrag wählen, Seite neu laden, Ansicht unverändert. Der Projektverantwortliche kann Tests einfach konfigurieren und starten, ohne Umgebungsvariablen.

## Festlegungen

- Läufer ist Vitest; Browseransteuerung mit `selenium-webdriver` (mit Typen), beides freigegeben bzw. schon vorhanden. Kein mocha, kein `chromedriver`-Paket (Selenium Manager holt die Treiber).
- Browser: Chrome und Firefox.
- Lauf auf dem Mac gegen den Dev-Server; die App wird vorausgesetzt und nicht vom Test gestartet.
- Daten: echtes Entwicklungs-Backend mit dem vorhandenen Satz Testpatienten.
- Elemente werden nur über Test-IDs gefunden (Regel 7). Für den ersten Test gibt es sie schon in `coreTestIds`: `tabBar`, `navTab(...)`, `sidebar`, `sidebarItem(...)`, `content`.

## Aufbau

Ordner `tests/implementation/system/`:

- **Ebene 1, Tests und Hilfsdatei:** Eine gemeinsame Hilfsdatei baut den Browser auf (Chrome und/oder Firefox), öffnet die Basis-URL und räumt nach dem Test auf. Die Tests enthalten keine Einstellungen. Der erste Test liegt in einer eigenen Datei.
- **Ebene 2, Starter für den Projektverantwortlichen:** `start.ts` mit einem einfachen Objekt `browser` (`"chrome"`, `"firefox"` oder beide), `headless` (Vorgabe `false`), `baseUrl` (Vorgabe `http://localhost:5173`) und `tests` (Auswahl, welche Tests laufen). Werte werden in der Datei geändert; die Hilfsdatei liest sie, ein Lauf ohne Änderung nutzt die Vorgaben.
- Eigene Vitest-Konfiguration für Systemtests und das Skript `npm run test:system`; die Systemtests laufen nicht in `npm test`.

## Erster Test

Mit Anmeldung (siehe Offen): einen Tab wählen, einen Sidebar-Eintrag wählen, Seite neu laden, prüfen, dass derselbe Tab und derselbe Sidebar-Eintrag gewählt sind und der Inhalt (`content`) derselbe ist.

## Dokumentation

`tests/README.md` beschreibt: Voraussetzungen (laufende App und Backend, installierte Browser), Aufruf, den Starter mit seinen Parametern und die Regel, bei jedem Systemtest zu prüfen, ob die Test-IDs mitgeplant sind. Der Abschnitt „noch keine Tests“ in der Tabelle entfällt.

## Offen

- Anmeldung im Systemtest (Testbenutzer im Browser mit Zugangsdaten außerhalb des Repos, oder bereits angemeldete Sitzung); der Projektverantwortliche klärt das. Vorher kann die Hilfsdatei gebaut werden, der erste Test aber nicht abgeschlossen.
- Welche Testpatienten es gibt: erst bei TASK-048 relevant.
