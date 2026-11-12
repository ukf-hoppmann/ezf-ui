# TASK-122 — Spec: UUIDs in Backend-Antworten klein schreiben

## Problem

Das Backend schreibt dieselbe UUID je nach Endpunkt groß (`getTreeByProcessValueId`, `getTreeByProcessId`) oder klein (`getFormById`). Das Plugin `process-manager` gleicht IDs aus dem Baum mit IDs aus dem Formular ab (`SubformField`, `useProvisionalEntries`, Cache-Tags in `api.ts`); `===` unterscheidet die Schreibweise. Folge: Unterformularfelder fehlen im Formular. Im Builder trifft `option.value.active` (klein) nie auf `field_id` (groß).

## Lösung

Eine reine Funktion `normalizeUuids` im Core macht jeden String, der eine UUID ist, klein. Sie wird in `createConnection.baseQuery` auf `result.data` jeder erfolgreichen Antwort angewendet. Damit gilt sie für alle APIs (Core und Plugins), auch künftige.

### Verhalten von `normalizeUuids`

- Läuft rekursiv durch Objekte und Listen und gibt eine Kopie zurück; die Eingabe bleibt unverändert.
- Ein String, der dem Muster `^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$` entspricht, wird klein. Der Schlüsselname ist egal.
- Alle anderen Strings, Zahlen, Booleans und `null` bleiben unverändert. Das gilt auch für Labels, Feldwerte und Nicht-UUID-IDs (z. B. `primary_hospital_id`).
- Objektschlüssel, die UUIDs sind, werden nur normalisiert, wenn ein echtes Antwortbeispiel sie zeigt (offen, siehe Notizen).
- Nicht-JSON-Antworten (kein Objekt, keine Liste, kein String) laufen unverändert durch.

### Einhängen

- `createConnection.ts`: Im Erfolgsfall `{ ...result, data: normalizeUuids(result.data) }`; Fehlerantworten bleiben unverändert.
- Die Funktion liegt im Core (`src/core/api/`) und wird nur dort benutzt; sie gehört nicht in die öffentliche API für Plugins, solange kein Plugin sie braucht.

## Nicht im Umfang

- Normalisieren der Anfragen: Die App sendet IDs, die vorher eingelesen und damit klein sind. Ob das Backend kleine UUIDs beim Senden annimmt, wird mit dem Backend-Team geklärt (Notizen, offen).
- Einheitliche Schreibweise im Backend: Wunsch für EPIC-005.

## Tests

- Unit: `normalizeUuids` mit verschachtelten Objekten und Listen (`child_forms`, `field_options[].value.active`), Nicht-UUID-Strings, `null`, gemischter Schreibweise, unveränderter Eingabe.
- Unit/Integration: `createConnection` normalisiert Erfolgsantworten und lässt Fehler unverändert.
- Integration: Mit den echten Antworten des Prozesses „Organoids“ (Baum groß, Formular klein) zeigt `FormView` die Felder „Aliquots“ und „Another Form“ mit Knopf und Eintragszahl.

## Architektur

Neue Regel (nur mit Zustimmung des Owners): IDs des Backends werden zentral im Core beim Einlesen normalisiert; Plugins vergleichen IDs mit `===` und normalisieren nicht selbst.
