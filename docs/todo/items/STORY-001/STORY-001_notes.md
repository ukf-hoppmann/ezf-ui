# STORY-001 — Neustart-Gerüst mit leerer App-Shell

## 2026-09-29 — Klärung vor der Umsetzung

### Discussed

- Ein Config-Loader in STORY-001 würde in STORY-003 durch die Schema-Prüfung und die austauschbare Quelle ersetzt; `public/config.json` ist lokal leer und per `.gitignore` ausgeschlossen.
- Tool-Konfiguration mit vielen alten Abhängigkeiten und Pfaden: aufräumen oder neu anlegen.
- Der Codex-Agent für Selenium-Tests: was davon dauerhaft gilt.

### Decided

- Das Laden der Config kommt mit STORY-003, nicht in dieser Story.
- Theme: MUI-Standard-Theme hell/dunkel; UKF-Farbschema wird gesondert geklärt.
- i18n: eigene minimale Core-Texte in de, en, fr, Fallback de; alte Übersetzungen werden gesondert geklärt.
- `package.json`, `package-lock.json`, `tsconfig*.json`, `eslint.config.js`, `index.html`, `configs/vite/*` und `script_collections.txt` wandern nach `src_old/misc/`; die Tool-Konfiguration wird neu angelegt, `package.json` behält Name und Version, nur tatsächlich importierte Pakete kommen hinein.
- `DOCKERFILE` im Wurzelverzeichnis und `.devcontainer/` werden gelöscht; `updateVersion.ts`, `Docker/`, Deploy- und Startskripte bleiben.
- Tests: Vitest für Unit- und Integrationstests unter `tests/implementation/`, Selenium für Systemtests (Regel 8); Test-IDs nach Regel 7.
- Der Codex-Agent liegt in `src_old/misc/.codex/`; seine dauerhaften Punkte sind Regel 7.3 und 7.4.

## 2026-09-29 — Abhängigkeiten nach der Umsetzung

### Discussed

- `@types/node` (Typen für Config-Dateien und `updateVersion.ts`) und `@testing-library/dom` (Peer-Abhängigkeit von `@testing-library/react`) wurden ohne vorherige Freigabe installiert.

### Decided

- Beide Pakete bleiben (nachträglich freigegeben).
- Neue direkte Abhängigkeiten brauchen künftig vorher die Freigabe des Projektverantwortlichen: Regel 9 in `docs/development/architecture.md`.
