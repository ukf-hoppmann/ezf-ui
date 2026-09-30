# TASK-003 — Konzept Plugin-Registry klären und spezifizieren

## 2026-09-29 — Konzept der Plugin-Registry

### Discussed

- Erkennung der Plugins: feste Liste in `src/app` gegenüber Ordner-Scan per `import.meta.glob`. Beides geschieht beim Build; die Config entscheidet zur Laufzeit nur über die Aktivierung.
- Leichter und schwerer Import: `import()` lädt eine Datei samt allem, was sie statisch importiert. Eine leichte Definition verweist auf schwere Teile nur per Lazy Import. Ein Manifest trennt die für die Aktivierung nötigen Daten technisch vom Code (Vorbild: VS Code `package.json`, Grafana `plugin.json`).
- Ort der Registry: Modul-Singleton, Objekt mit React-Context oder Redux-Store. Best Practice in modularen Systemen: Instanz einmal in der Composition Root erzeugen und weiterreichen (Dependency Injection).
- Config als Map oder Liste; Map passt zu Regel 6.2 (`plugins.<id>.settings`).
- Userwechsel: Deaktivierung zur Laufzeit gegenüber Neuladen der Seite (ein Startweg, keine Daten des vorigen Users im Speicher).
- Statusmodell: Status `active`, `disabled`, `blocked`, `failed`; welche Fehlerart zu welchem Status führt, wer davon erfährt.

### Decided

- Die Entscheidungen stehen in den Notizen der umsetzenden Tasks: Config in TASK-004, Erkennung, Manifest, Registry und Statusmodell in TASK-005, ESLint in TASK-006. Die Specs entstehen je Task (`TASK-004_spec.md` bis `TASK-006_spec.md`).
- Architekturregel 3 angepasst und vom Projektverantwortlichen freigegeben: Manifest `plugin.json` mit `requires`, id = Ordnername, Ausfall eines Plugins macht Abhängige inaktiv, Aktivierung allein aus Config und Manifesten, leichte Definition mit Lazy Imports. Hinweis bei Regel 1 entsprechend geändert.
- Legacy-Fund 401/407 als Abmelde-Codes: unverändert aus `src_old` übernehmen (Scope `migration`, STORY-005).

### Open

- Regel 2.1 erlaubt nur `index.ts` als öffentlichen Zugang; `src/app` liest aber das Manifest `plugin.json` jedes Plugins. Ergänzung von Regel 2.1 um das Manifest.

## 2026-09-29 — Regel 2.1 und Durchsicht der Specs

### Decided

- Architekturregel 2.1 ergänzt und freigegeben: „a plugin's manifest `plugin.json` is read only by `src/app`“.
- Die Specs von TASK-004 bis TASK-006 werden einzeln mit dem Projektverantwortlichen durchgegangen.

## 2026-09-30 — Abschluss

### Decided

- Die Specs von TASK-004, TASK-005 und TASK-006 sind ohne offene Entscheidung und vom Projektverantwortlichen freigegeben.
