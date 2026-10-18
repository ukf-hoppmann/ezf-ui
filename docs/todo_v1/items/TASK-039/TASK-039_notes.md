# TASK-039 — Login, Logout und Routenschutz

## 2026-10-09 — Entscheidungen aus TASK-036

### Decided

- Config aufgeteilt: `config.json` (`api`, `logging`) immer zuerst; `plugins.json` (`plugins`, `navigation`) erst nach dem Login über eine austauschbare Quelle, heute Datei, später Backend (Notiz NOTE-004 im Thema Sprint).
- Ablauf: UI startet → `config.json` → Anmeldung prüfen → ohne Anmeldung nur Login-Seite, kein Plugin-Code → mit Anmeldung `plugins.json` → Plugins, Store, Router → App.
- Prüfung der Anmeldung einmal je Laden der Seite über `GET /isAuthenticated` (vorhanden, 200 oder 401). Später ersetzt der Abruf der Plugin-Auswahl diese Prüfung.
- Anmeldestelle als kleines Objekt im Core außerhalb des Stores: Zustand, Prüfung, Anmelden, Abmelden mit Neuladen, nimmt 401/407 entgegen, gibt der Log-Ausgabe frei, wann sie senden darf.
- Login-Seite mit App-Leiste und Logo, kurzem Satz und Knopf „Anmelden“; die Adresse bleibt. Eine 401 während der Arbeit zeigt dieselbe Seite.
- Rückkehr zur ursprünglichen Seite rein in der UI (Speicher des Browser-Tabs); gibt es die Ansicht nicht mehr, geht es auf `/`.
- Knöpfe zunächst in der App-Leiste; TASK-020 verschiebt sie ins Avatar-Menü. Abmelden wie in `src_old`.
- Texte neutral „Anmelden“/„Abmelden“; kein Leeren des Caches beim Login.
- Details und Gründe: Notizen von TASK-036, Blöcke 4 und 5.

## 2026-10-14 — Offene Spec-Punkte geklärt

### Discussed

- Backend beim Start nicht erreichbar: Hinweis ohne Startversuch (A), Knopf „Erneut versuchen“ (B) oder trotzdem Login-Seite (C).
- Gültigkeit der gemerkten Rücksprungadresse: fest 10 Minuten oder konfigurierbar.
- Dev-Server und Login: Leitet das Backend nach dem Login in den Dev-Server zurück, und wird das Anmelde-Cookie mitgesendet?

### Decided

- Backend nicht erreichbar: Variante A wie in der Spec – Hinweis „Server nicht erreichbar“, App startet nicht, Neuladen von Hand; Feineres mit TASK-040.
- Gültigkeit der Rücksprungadresse konfigurierbar: optionales Feld api.returnToMaxAgeMinutes in config.json (ganze Zahl ab 1, Standard 10).
- Dev-Server: Er wird über https://et.localhost aufgerufen; der nginx der lokalen Instanz (EZF-Docker, config/proxy/nginx.conf) leitet an den Vite-Server im Container frontend:5173 und backend.et.localhost an das Backend. Kein Problem mit redirectafterlogin oder Cookies; der offene Punkt in der Spec ist erledigt.

## 2026-10-14 — Umsetzung abgeschlossen

### Discussed

- Plan in sieben Abschnitten (Config aufteilen, Anmeldestelle, Login/Logout/Rücksprung, Oberfläche und Routenschutz, Log-Ausgabe, Startablauf, Doku) in einem Worktree umgesetzt, jeder Abschnitt mit Tests zuerst.

### Decided

- api.url wird im Schema mit einem Muster geprüft statt mit format uri, weil Ajv dafür ajv-formats bräuchte (neue Abhängigkeit, Regel 9). Keine neuen Pakete.
- Die gemerkte Rücksprungadresse ersetzt die geöffnete Adresse schon beim Bauen des Routers (history.replaceState bzw. initialEntries) statt mit router.navigate, damit nichts aufblitzt und kein Wettlauf mit der Weiterleitung auf die Startansicht entsteht.
- useAuth wirft ohne AuthProvider, damit nichts versehentlich ungeschützt erscheint; die bestehenden Router-Tests wurden um einen AuthProvider mit Fake-Anmeldung ergänzt.
- Rücksprung in /dev/...-Ansichten wird verworfen (resolveView kennt sie nicht); betrifft nur die Entwicklung.
- Nachweis: 848 Vitest-Tests grün, tsc, ESLint (mit Architekturregeln) und npm run build ohne Fehler.

### Open

- Der echte Login gegen Keycloak und Backend (Dev-Server unter https://et.localhost) ist nicht getestet; das folgt als Selenium-Test mit TASK-021.
- Lokale, ignorierte Dateien: public/config.json braucht den Abschnitt api, und public/plugins.json muss aus configs/plugins.example.json angelegt werden.
