# TASK-005 — Plugins erkennen, aktivieren und laden

## 2026-09-29 — Entscheidungen aus der Konzeptphase (TASK-003)

### Discussed

- Feste Liste gegenüber Ordner-Scan; leichte Definition gegenüber Manifest; Modul-Singleton gegenüber Objekt mit React-Context.
- Die Registry-Logik liegt im Core; es gibt genau eine Instanz pro App-Start, die `src/app` erzeugt (Composition Root, Dependency Injection wie bei i18n).

### Decided

- Erkennung per Ordner-Scan (`import.meta.glob` in `src/app`); die Plugin-ID ist der Ordnername.
- Jedes Plugin hat ein Manifest `plugin.json` mit `requires`; die Aktivierung wird allein aus Config und Manifesten entschieden, bevor Plugin-Code geladen wird.
- Die Definition in `index.ts` bleibt leicht; schwere Teile lädt sie lazy per `() => import(...)`.
- Aktivierung in topologischer Reihenfolge der `requires`.
- Unbekannte Plugin-IDs in der Config werden abgelehnt und als Fehler gemeldet (App startet nicht).
- Registry als Objekt (`createPluginRegistry`) im Core, bereitgestellt per React-Context (`PluginRegistryProvider`, `usePluginRegistry`).
- Keine Deaktivierung zur Laufzeit; Userwechsel lädt die Seite neu.
- Fehler in `plugin.json` (ungültig, unbekanntes `requires`, Zyklus) schalten nur das betroffene Plugin ab; Meldung an UI und Backend.
- Fällt ein Plugin aus, werden alle Plugins inaktiv, die es direkt oder indirekt brauchen; der Ausfall wird an UI und Backend gemeldet. Fällt ein Plugin aus, das andere nicht brauchen, bleibt der Rest funktionsfähig.
- Nutzerhinweis nur bei Fehlern. Keine Meldung bei gewollter Abschaltung, auch nicht für Plugins, die nur deshalb inaktiv sind, weil ein benötigtes Plugin gewollt abgeschaltet ist.
- Fehler beim späteren Lazy Import schwerer Teile sind kein Registry-Status; sie gehören zu STORY-004 (Fehlergrenze je Seite) und STORY-007.

## 2026-09-30 — Durchsicht der Spec, Teil 1

### Decided

- `i18n` ist Pflicht in der Plugin-Definition, mit Texten für jede unterstützte Sprache.
- Unter `src/plugins/` liegen nur Plugins. Ordner ohne `plugin.json`, ohne `index.ts` oder mit ungültigem Namen sind kaputte Plugins: `failed`, gemeldet mindestens ans Backend; kein Ordner wird übersprungen.
- Der Hinweis bei ausgefallenen Plugins nutzt die Fehleranzeige aus STORY-007.

### Open

- Benannter Export `plugin` mit `definePlugin` oder andere Form.
- Texte statisch in der Definition oder je Sprache lazy.

## 2026-09-30 — Durchsicht der Spec, Teil 1 (Fortsetzung)

### Decided

- Definition als benannter Export `plugin`, erstellt mit `definePlugin(...)` aus dem Core.
- Texte statisch in der Definition.
- Fehlerhinweise an den Nutzer laufen über die Dialoge aus TASK-007.

## 2026-09-30 — Durchsicht der Spec, Teil 2

### Decided

- Aktive Plugins werden parallel geladen und in topologischer Reihenfolge ihrer `requires` registriert.
- Braucht ein Plugin ein gewollt abgeschaltetes und ein ausgefallenes Plugin, gilt `requires-failed` (mit Meldung).
- Fallen mehrere Plugins aus, zeigt ein Dialog alle Ausfälle zusammen.
- Meldungstexte im Status sind englisch und gehen nur in Log und Backend; Nutzertexte kommen übersetzt aus i18n.

### Open

- Welche Funktionen die Registry braucht (`statuses`, `status`, `isActive`, `active`).
- Beispiel-Plugin: nur bis zum ersten echten Plugin oder dauerhaft als Vorlage.

## 2026-09-30 — Abschluss der Durchsicht

### Decided

- Die Registry bietet nur `active()` (für den Core) und `statuses()` (für Fehlerdialog, Log, Tests); `status(id)` und `isActive(id)` erst mit echtem Nutzer, weil sie Plugins an Plugins außerhalb von `requires` koppeln würden.
- Das Beispiel-Plugin bleibt dauerhaft als minimale, getestete Vorlage und wächst mit dem Plugin-Vertrag mit.
- Spec vom Projektverantwortlichen freigegeben.

## 2026-10-01 — Planung der Umsetzung

### Discussed

- TASK-010 (Log-Ausgabe ans Backend) ist noch offen.
- Test-ID `core.plugin-error-notice`: Der Hinweis ist ein normaler Alert aus TASK-007; `AlertRequest` kann keine eigene Test-ID tragen.
- `public/config.json` ist in `.gitignore`.

### Decided

- TASK-005 wartet nicht auf TASK-010: Ausfälle werden auf Level `error`/`warn` geloggt; sobald die Backend-Ausgabe existiert, erreichen sie das Backend.
- Keine Test-ID `core.plugin-error-notice`. Der Ausfall selbst ist kein UI-Element und wird geloggt; der Hinweis ist der Standard-Dialog mit seinen Test-IDs (`core.modal`, `core.modal-message`, `core.modal-details`).
- Das Beispiel-Plugin wird in der Vorlage `configs/config.example.json` eingetragen (`enabled: false`), nicht in `public/config.json`.

## 2026-10-01 — Umsetzung

### Discussed

- Im Browser fehlten im Plugin-Hinweis Fehler-ID und Sitzungs-ID, die der Support zum Wiederfinden im Log braucht.

### Decided

- `PluginStatus` bekommt `logEntry` (bei `failed` und `requires-failed`); der Hinweis zeigt je Plugin die Fehler-ID und einmal die Sitzungs-ID.
- Der Start der Registry liegt in `startPlugins()` in `src/app`; sie meldet `config-unknown-plugin` wie `loadAppConfig` einen Config-Fehler.
- Ein Ordner unter `src/plugins/` ganz ohne Dateien ist für den Build unsichtbar und wird nicht gemeldet (git speichert leere Ordner ohnehin nicht).
