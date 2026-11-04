# TASK-091 — Core: Plugin-Einstellungen nach Regel 6.2

## State

- Goal/Status: Umgesetzt und geprüft (Tests, `tsc`, `eslint`, Doku); wartet auf Bestätigung durch den Owner (2026-11-04).
- Next step: Owner bestätigt; danach `TASK-092` (Plugin-Gerüst) und `TASK-093` (Vorlagenmodell).
- Open:
  - `ProcessOverviewPage.test.tsx` ("shows the patient columns …") ist instabil, auch ohne diese Änderung (2026-11-04)
- Decided:
  - Feld der Definition heißt `settingsSchema` (JSON-Schema, `type: "object"`, mit `default`); ein ungültiges Schema macht das Plugin `failed` mit `definition-invalid` (2026-11-04)
  - Ungültige Einstellungen: neuer Statuscode `settings-invalid`, nur dieses Plugin fällt aus (2026-11-04)
  - Einstellungen stehen in `ActivePlugin.settings`, nicht in einer neuen Methode von `PluginRegistry`; so bleiben bestehende Registry-Attrappen der Tests unverändert (2026-11-04)
  - Ein Plugin ohne `settingsSchema` hat leere Einstellungen; Einträge in der Config dazu werden ignoriert (2026-11-04)
  - Der Test, der `settings` als „gibt es noch nicht“ ablehnte, entfällt, weil dieser Task das ändert (2026-11-04)
- References: Spec STORY-017 (Abschnitt 3); `src/core/plugins/resolveSettings.ts`, `usePluginSettings.ts`

State confirmed after entry 2026-11-04 — Umsetzung und Entscheidungen (8b6314b63a2a)

## 2026-11-04 — Umsetzung und Entscheidungen

### Discussed

- Wohin mit den geprüften Einstellungen: neue Methode `registry.settings(id)` oder Feld an `ActivePlugin`. Eine neue Methode hätte alle handgebauten Registry-Attrappen der Tests gebrochen; das Feld braucht dafür nur eine Zeile im Helfer `fakePlugins`.
- Verhalten ohne `settingsSchema`, aber mit Einträgen in der Config: ablehnen oder ignorieren. Ablehnen würde die Config eines Plugins ohne Schema zum Startfehler machen, obwohl die Spec nur „ungültig gegen das Schema“ verlangt.

### Decided

- `ActivePlugin.settings` (Feld) statt Registry-Methode.
- Ohne Schema: leere Einstellungen, Config-Einträge werden ignoriert.
- Feld heißt `settingsSchema`, Hook `usePluginSettings<T>()`; Prüfung und Vorgaben in `resolveSettings` (Ajv mit `useDefaults`, auf einer Kopie).
- Der alte Test „rejects settings of a plugin, which do not exist yet“ wird entfernt.

### Open

- `ProcessOverviewPage.test.tsx` schwankt (2 von 6 Läufen auf dem unveränderten Stand, Fehler: `expected undefined to be 'Muster'`). Gehört nicht zu diesem Task; Ursache offen, Owner entscheidet, ob ein eigener Task entsteht.
