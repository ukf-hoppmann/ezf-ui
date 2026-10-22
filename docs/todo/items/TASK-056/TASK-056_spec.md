# TASK-056 — Features pro Plugin

## Ziel

Ein Plugin kann Teile von sich als einzeln abschaltbare Features anbieten (z. B. ProcessManager: `entries`, `overview-table`). Die Konfiguration entscheidet, welche Features aktiv sind. Ein inaktives Feature ist nicht vorhanden: seine Routen und Slot-Beiträge werden nicht registriert, es ist auch per URL nicht aufrufbar. Ein Feature ist kein Plugin: es teilt sich Store, API und Besitzer mit seinem Plugin (Regel 5). Ob ein Teil ein Plugin oder ein Feature ist, entscheidet der Owner im Einzelfall.

## Deklaration

- Das Manifest `plugin.json` führt die Liste `features` (Ids in kebab-case, plugin-lokal, eindeutig im Plugin). Die Liste ist reine Daten und steht vor dem Laden des Plugin-Codes fest (Regel 3.5).
- Routen- und Slot-Beiträge der Plugin-Definition tragen optional `feature: "<id>"`. Ein Beitrag ohne `feature` gehört zum Plugin selbst und ist aktiv, solange das Plugin aktiv ist.
- Features haben keine Abhängigkeiten untereinander. Ein Plugin, das ein anderes erweitern will, nutzt Slots.

## Konfiguration

```json
"process-manager": { "enabled": true, "features": { "entries": true, "overview-table": false } }
```

- `features` ist eine Map `<feature-id>: boolean` unter `plugins.<id>`.
- Alles, was nicht mit `true` eingetragen ist, ist aus. Das gilt auch, wenn der Schlüssel `features` fehlt oder leer ist (fail-safe wie bei Plugins: Eintrag fehlt, also aus).
- Ein Plugin, das keine Features deklariert, ist davon nicht betroffen.

## Auflösung

Eine einzige Funktion im Core wertet Config und Manifest aus und liefert pro aktivem Plugin die Menge der aktiven Features. Registry, Navigation und Hook kennen nur dieses Ergebnis, nie das Config-Format. Das Format kann später gewechselt werden (z. B. auf eine Liste), ohne Registry, Hook oder Plugins zu ändern.

Fehlerfälle (nichts davon stoppt die App oder ein Plugin):

| Fall | Folge |
|---|---|
| Eintrag in der Config, den das Manifest nicht kennt | gilt als `false`; Banner (Zustand, bleibt bis die Config korrigiert ist) und Log ans Backend; der Eintrag wird mit Namen genannt |
| Im Manifest deklariert, in der Config nicht eingetragen (auch ohne `features`-Schlüssel) | Feature ist aus; Log ans Backend, kein Banner |
| Eintrag für ein inaktives oder nicht vorhandenes Plugin | Plugin-Regeln gelten wie bisher (unbekanntes Plugin: `config-unknown-plugin`) |

Der Banner ist zunächst für alle sichtbar und folgt Regel 10 (Zustand, der Besitzer schließt ihn, sobald der Zustand endet).

## Wirkung

- Registry: Beiträge mit inaktivem `feature` werden gar nicht erst registriert. Sidebar-Eintrag und Route entfallen.
- Startseite eines Plugins: die erste aktive Unterseite. Ein Tab, dessen Seite zu einem inaktiven Feature gehört, entfällt. Ein Tab mit Sidebar bleibt auch ohne verbleibende Einträge und zeigt den Hinweis `EmptySidebar`, damit eine Fehlkonfiguration auffällt (Entscheidung zu TASK-059).
- Komponenten: der Core-Hook `useFeature("<id>")` liefert, ob ein Feature des eigenen Plugins aktiv ist. Er gilt nur im eigenen Plugin; fremde UI wird über Slots erweitert.

## Nicht Teil dieses Tasks

Umsetzung (Manifest-Schema, Config-Schema, Auflösung, Registry-Filter, Hook, Banner, Log) in Folge-Tasks; Rollen für den Banner; Startseiten-Rangliste pro Plugin (nur falls die Reihenfolge nicht reicht).
