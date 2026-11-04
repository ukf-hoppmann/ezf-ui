# TASK-092 — Builder: Plugin-Gerüst mit eigenem Tab

## State

- Goal/Status: Umgesetzt und geprüft (14 Tests, `tsc`, `eslint`); wartet auf Bestätigung durch den Owner (2026-11-04).
- Next step: Owner bestätigt; `TASK-094` füllt die Seite „Editor“.
- Open:
- Decided:
  - Tab `templates` („Vorlagen“) und Eintrag `editor` („Editor“) wie vorgeschlagen; endgültig erst nach `STORY-021` (2026-11-04)
  - Einstellung `nameSeparator`: nicht leerer Text, Standard `|$|`, unbekannte Einstellungen sind ungültig (`additionalProperties: false`) (2026-11-04)
  - Der Builder steht abgeschaltet in `configs/plugins.example.json`, mit seiner Einstellung als Beispiel (2026-11-04)
  - Hook `useProcessBuilderSettings` und der Typ `ProcessBuilderSettings` sind öffentliche API des Plugins (2026-11-04)
  - Der Builder ist in `public/plugins.json` (Entwicklung) eingeschaltet (Owner, 2026-11-04)
- References: Spec STORY-017 (Abschnitte 2 und 4); `src/plugins/process-builder/`; Test `tests/implementation/integration/app/plugins/processBuilderPlugin.test.tsx`

State confirmed after entry 2026-11-04 — Builder in der Entwicklungs-Config einschalten (4dfbd8e4fecf)

## 2026-11-04 — Umsetzung

### Discussed

- Ob `public/plugins.json` den Builder einschalten soll: Die Spec nennt nur `configs/plugins.example.json`; die Entwicklungs-Config blieb deshalb unverändert.
- Test zuerst gilt für Konfiguration und Gerüst nicht (Regel „Konfiguration … ohne Test zuerst“); die Tests entstanden nach dem Gerüst und liefen sofort grün. Sie decken Katalog, Aktivierung, Einstellungen und Navigation ab.

### Decided

- Siehe Kopf. Unbekannte Einstellungen werden bewusst abgelehnt, damit ein Tippfehler im Namen der Einstellung auffällt.

### Open

- `public/plugins.json`: Soll der Builder in der Entwicklung eingeschaltet sein?

## 2026-11-04 — Builder in der Entwicklungs-Config einschalten

### Decided

- Der Owner will den Builder in `public/plugins.json` eingeschaltet haben; eingetragen mit `{ "enabled": true }`.

Open from 2026-11-04 (`public/plugins.json`) resolved: eingeschaltet.
