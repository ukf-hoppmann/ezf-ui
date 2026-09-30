# STORY-009 — Log-Endpunkt für das neue Log-Format erweitern

Änderungswunsch an das Backend für das Sprint-Meeting. Umgesetzt wird er vom Backend-Team, nicht vom Frontend. Die Frontend-Seite ist TASK-010 (Log-Ausgabe ans Backend); sie wird bis zur Umsetzung gegen Mocks getestet.

## Warum

Das neue Frontend schreibt ausführlichere Log-Einträge als das alte. Die wichtigsten neuen Angaben sind die **Sitzungs-ID** (eine zufällige ID je Seitenaufruf) und die **Fehler-ID** (eine ID je Eintrag). Beide sieht der Nutzer in einem Fehlerdialog und kann sie dem Support schicken. Der Support muss damit im Backend-Log den Eintrag und alles, was der Nutzer in derselben Sitzung davor getan hat, finden können.

## Was sich ändert

Endpunkt bleibt `POST persistLogFromUi`, angemeldet wie bisher über das Cookie (`credentials: include`). Es ändert sich das Format des Inhalts.

**Bisher:**

```json
{ "logLevel": "error", "element": "…", "action": "…", "message": "…", "logObject": { } }
```

**Neu** (ein Eintrag je Anfrage, `Content-Type: application/json`):

```json
{
  "id": "a3f9c2d1",
  "time": "2026-09-30T14:32:05.123Z",
  "level": "error",
  "origin": "process-manager",
  "sessionId": "5c1e0b7f9a2d4e6b8c0a1f3e5d7b9c2a",
  "route": "/patients/123/process",
  "element": "process-manager.save-button",
  "action": "click",
  "message": "POST childForm failed",
  "userMessage": "process-manager:errors.save-unreachable",
  "error": {
    "name": "TypeError",
    "message": "Failed to fetch",
    "stack": "TypeError: Failed to fetch\n    at …",
    "cause": null
  },
  "data": { "beliebig": "JSON" }
}
```

| Feld | Pflicht | Typ | Bedeutung |
|---|---|---|---|
| `id` | ja | Text, 8 Hex-Zeichen | Fehler-ID des Eintrags |
| `time` | ja | ISO-8601-Zeitpunkt (UTC) | Zeitpunkt im Browser |
| `level` | ja | `debug`, `info`, `warn`, `error` | Level |
| `origin` | ja | Text | `core` oder Plugin-ID |
| `sessionId` | ja | Text, 32 Hex-Zeichen | Sitzungs-ID (je Seitenaufruf) |
| `route` | ja | Text | Pfad der Seite im Browser |
| `element` | nein | Text | Test-ID des Elements |
| `action` | nein | Text | Aktion, z. B. `click` |
| `message` | nein | Text | Technischer Text |
| `userMessage` | nein | Text | i18n-Schlüssel oder Text der Meldung, die der Nutzer sah |
| `error` | nein | Objekt | `name`, `message`, `stack`, `cause` (verschachtelt gleich aufgebaut oder `null`) |
| `data` | nein | beliebiges JSON | Mitgeloggte Objekte; können Patientendaten enthalten (Backend ist intern, so entschieden) |

Unbekannte zusätzliche Felder soll das Backend annehmen und mitspeichern, damit das Frontend Felder ergänzen kann, ohne dass Anfragen scheitern.

Den Nutzer ermittelt das Backend wie bisher aus der Anmeldung; das Frontend schickt ihn nicht mit.

## Speichern und Suchen

- `sessionId` und `id` sollen als eigene, durchsuchbare Spalten bzw. Felder gespeichert werden, ebenso `level`, `origin`, `time` und der Nutzer.
- Typische Suchen: alle Einträge einer Sitzung in zeitlicher Reihenfolge; ein Eintrag über seine Fehler-ID; alle `error`-Einträge einer Herkunft in einem Zeitraum.
- Größe: `data` ist im Frontend begrenzt (Tiefe 10, 1000 Einträge je Objekt/Liste, Texte bis 10 000 Zeichen, einstellbar). Das Backend sollte Anfragen bis mindestens 1 MB annehmen.

## Antworten

| Status | Bedeutung | Verhalten des Frontends |
|---|---|---|
| 200 oder 204 | Gespeichert | – |
| 400 | Format ungültig | Kein erneuter Versuch; Warnung in der Browser-Konsole |
| 401 oder 407 | Nicht angemeldet | Kein erneuter Versuch; meldet „nicht angemeldet“ an die zentrale Stelle (STORY-005) |
| 413 | Zu groß | Kein erneuter Versuch; Warnung in der Konsole |
| 5xx | Fehler im Backend | Bis zu zwei erneute Versuche, dann „nicht erreichbar“ |

## Übergang

Das alte Format wird nur vom alten Frontend (`src_old`) gesendet, das mit dem Neubau wegfällt. Ob das Backend übergangsweise beide Formate annimmt, entscheidet das Backend-Team; das neue Frontend sendet nur das neue.

## Abnahme

- Ein Eintrag im neuen Format wird mit 200/204 gespeichert und ist über Sitzungs-ID und Fehler-ID auffindbar.
- Ohne Anmeldung antwortet der Endpunkt mit 401.
- Ein Eintrag mit unbekanntem Zusatzfeld wird angenommen.
- Funktionstest des Frontends (TASK-010) gegen das geänderte Backend.
