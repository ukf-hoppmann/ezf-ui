# NOTE-004
Uid: 6975d18b-027a-4cef-9589-b0b13bfa5066
Summary: Backend-Endpunkt für die Plugin-Auswahl je Nutzer (ersetzt plugins.json) mit dem Team klären
Status: dropped
Topic: TOPIC-003
Review: 2026-11-13T14:04:43.436203Z
Mode: any
Created: 2026-10-09T13:14:07.058241Z
Updated: 2026-10-09T13:14:07.058241Z
Archived: true
Deleted:
Triggers:
- topic_due
Links:
- reference ezf-ui:TASK-036

Mit dem Team klären: Backend-Endpunkt, der der UI nach dem Login die Plugin-Auswahl je Nutzer liefert. Er ersetzt die Datei `plugins.json` (TASK-036, Block 4).

## Vorschlag

- **Aufruf:** `GET /getUiPluginConfig` (Name nach der Konvention des Backends, z. B. wie `getLoginUrl`; endgültigen Namen das Team wählen lassen).
- **Anmeldung:** verlangt ein gültiges Cookie; ohne gültige Anmeldung 401. Die UI ruft ihn genau einmal je Laden der Seite auf, direkt nach `config.json`. Er ist damit zugleich die Prüfung der Anmeldung und ersetzt den Aufruf von `/isAuthenticated` beim Start.
- **Antwort 200 (JSON), gleiche Form wie `plugins.json`:**

```json
{
  "plugins": {
    "process-manager": { "enabled": true },
    "process-builder": { "enabled": false }
  },
  "navigation": {
    "start": "process-manager/overview",
    "core.main": ["process-manager/overview", "patients/table"]
  }
}
```

  - `plugins`: Schalter je Plugin-ID; nicht genannte Plugins sind aus. Später `plugins.<id>.settings` für Plugin-Einstellungen (Architekturregel 6.2).
  - `navigation`: Startansicht und Reihenfolge der Tabs und Sidebar-Einträge; optional.
  - Die UI prüft die Antwort mit demselben JSON-Schema wie heute die Datei.
- **Fehler:** 401 → Login-Seite. Keine Antwort → Verbindungsverlust (TASK-040). Andere Fehler oder ungültige Antwort → Hinweis „falsch konfiguriert“, die App startet nicht.
- **Caching:** nicht zwischenspeichern (`Cache-Control: no-store`).

## Zu klären

- Wonach das Backend auswählt: je Nutzer, je Rolle oder Gruppe, je Standort?
- Wo die Auswahl im Backend gepflegt wird und wer sie pflegt.
- Plugin-IDs, die der laufende UI-Build nicht kennt: heute stoppt das den Start (`config-unknown-plugin`). Bei einer Auswahl aus dem Backend wäre Überspringen mit Log-Eintrag robuster, wenn UI und Backend unterschiedlich ausgerollt werden.
- Ob derselbe Endpunkt Name und Rechte des Nutzers für das Avatar-Menü (TASK-020) mitliefert oder ein eigener Endpunkt dafür kommt.
- Verbindungstest: `/isAuthenticated` soll als Endpunkt bestehen bleiben, auch wenn die UI ihn beim Start nicht mehr aufruft. TASK-040 nutzt ihn wiederholt, um bei Störungen zu prüfen, ob die Verbindung zurück ist und die Anmeldung gilt (200 angemeldet, 401 nicht angemeldet, keine Antwort = Verbindung weg).
- Danach als Spec unter EPIC-005 (Backend-Änderungen) aufnehmen.
