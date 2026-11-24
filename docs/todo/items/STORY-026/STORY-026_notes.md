# STORY-026 — Plugin `molecular-data`: Bereich für molekulare Daten

## State

- Goal/Status: Planung läuft; Aufbau wie `process-manager`: Hauptroute „Genetics“, Patientenauswahl und Laden als Fundament, Features als Sidebar-Seiten (2026-11-24)
- Next step: Offene Punkte zum Umfang klären (Neuladen, Rollen, Patientenliste), dann Name, Beschriftung und Ort der Auswahl (2026-11-24)
- Open:
  - Technischer Name der Hauptroute und des Slots (Vorschlag `genetics`, Slot `molecular-data.genetics`) (2026-11-24)
  - Beschriftung in de und fr (Vorschlag „Genetik“, „Génétique“) (2026-11-24)
  - Eigene Seite der Hauptroute oder nur Sidebar-Einträge; wo die Patientenauswahl liegt (2026-11-24)
  - Woher die Liste möglicher Patienten kommt und wer darin steht (nur mit Analyse?) (2026-11-24)
  - Verhalten nach Neuladen der Seite: Auswahl in der URL, neu laden lassen oder Backend-Endpunkt „was ist geladen“ (2026-11-24)
  - Wann die Rollen Index, Vater, Mutter festgelegt werden: bei der Auswahl oder im Filter (2026-11-24)
  - Ladezustand bei langer Ladezeit; Verlassen oder erneutes Laden währenddessen (2026-11-24)
  - Anzeige der Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` (2026-11-24)
  - Ersetzen von Gerüst und Entwurf `variant-filter`; Eintrag in `public/plugins.json` und `navigation` (2026-11-24)
  - Basispfad der Endpunkte von `VariantFilter` im Backend (2026-11-24)
- Decided:
  - Eigenes Plugin `molecular-data`, Name allgemeiner als nur genetische Daten (2026-11-24)
  - Aufbau wie `process-manager`: großes Plugin, Features als Sidebar-Seiten, Erweiterungs-Plugins hängen sich ein (2026-11-24)
  - Diese Story: Route „Genetics“ mit Slot, Patientenauswahl, Laden über `/loadSnvData`, geladener Stand in der öffentlichen API, Backend-Pfade, Architektur-Scope (2026-11-24)
  - Der Filter ist das Feature `filter` (`STORY-025`) (2026-11-24)
  - Gerüst `src/plugins/variant-filter/` und Entwurf `plugins/variant-filter` werden durch `molecular-data` ersetzt (2026-11-24)
  - Beschriftung der Hauptroute vorerst „Genetics“, Standardlayout mit Kopfbereich und Sidebar (2026-11-24)
  - Kein reines Daten-Plugin nach dem Vorbild `patient`; dieses Zielbild ist verworfen (2026-11-24)
  - Zwei Stories: erst Rahmen, Patientenauswahl und Laden (diese), dann das Filtern (`STORY-025`) (2026-11-24)
- References: Notizen `STORY-025`; `src/plugins/process-manager/index.ts` als Vorbild; Architektur `plugins.md`

State confirmed after entry 2026-11-24 — Umfang: Routen, Daten, Laden (5f709671fafc)

## 2026-11-24 — Anlage der Story

### Discussed

- Herkunft: Thema 1 von `STORY-025` (wo der Filter
  eingehängt wird). Neben „Übersicht“ (Core) und „Prozesse“
  (`process-manager`) kommt ein Bereich, in den mehrere Plugins für
  molekulare Daten kommen. Die Begründung für ein eigenes Plugin statt einer
  Route im Core steht dort.
- Der Owner sieht `molecular-data` als mehr als eine Task: eine eigene Story,
  die zuerst angegangen wird, weil sie die Wurzel für den Filter ist.
- Die Hauptroute darf vorerst „Genetics“ heißen.

### Decided

- Eigene Story `molecular-data` unter `EPIC-004`; `STORY-025`
  hängt von ihr ab.
- Beschriftung der Hauptroute vorerst „Genetics“.

### Open

- Technischer Name von Hauptroute und Slot.
- Beschriftung in de und fr.
- Eigene Seite der Hauptroute oder nur Sidebar-Einträge.

## 2026-11-24 — Zielbild und Themenplan

### Discussed

- Zielbild des Owners (für später): `molecular-data` wird ein Daten-Plugin
  ähnlich `patient`. Es stellt die genetischen Daten für weitere Plugins
  bereit (öffentliche API mit State und Endpunkten), statt dass jedes Plugin
  sie selbst lädt.
- Das geht über die bisherige Entscheidung hinaus, State und Endpunkte erst
  mit einem zweiten Nutzer aufzunehmen (Regel 5.3, Migration 3.2). Wann und
  welche Daten (z. B. die Endpunkte von `VariantFilter`) hierher wandern,
  wird später besprochen.
- Themenplan: 1. Technischer Name von Hauptroute und Slot. 2. Beschriftung
  in de und fr. 3. Eigene Seite der Hauptroute oder nur Sidebar-Einträge.
  4. Architektur-Scope. Später: Daten-Plugin (welche Daten, welche API).

### Open

- Welche genetischen Daten `molecular-data` bereitstellt und ab wann.

## 2026-11-24 — Aufbau wie `process-manager`, Stories umgeschnitten

### Discussed

- Frage des Owners: Wie ist es bei „Prozesse“? Dort gibt es kein
  Daten-Plugin: `process-manager` ist ein großes Plugin, besitzt Hauptroute
  und Slot `process-manager.processes`, seine Seiten sind Sidebar-Einträge
  mit Features (`processes`, `process-overview`), und es bietet Engine und
  Prozessbaum als öffentliche API; `process-builder` setzt es voraus und
  hängt „Editor“ ein.
- Übertragen: Das gemeinsame Fundament ist die Patientenauswahl und das
  Laden in den Session-Cache (`/loadSnvData`); Filter und spätere
  Visualisierung brauchen es.
- Variante 1 (wie Prozesse): `molecular-data` ist das große Plugin mit
  Route, Slot, Patientenauswahl und Laden; der Filter ist ein Feature;
  Visualisierung später als Feature oder Erweiterungs-Plugin. Vorteile: ein
  Plugin weniger, kein leeres Gerüst, bekanntes Muster. Folge: UI-Plugin und
  Backend-Plugin `VariantFilter` heißen verschieden; der Ordner
  `src/plugins/variant-filter/` entfällt.
- Variante 2 (bisheriger Plan): `molecular-data` nur Route und Slot,
  `variant-filter` eigenes Plugin; Laden und Auswahl müssten später nach
  `molecular-data` umziehen. Nur sinnvoll, wenn der Filter getrennt
  ausgeliefert oder gepflegt werden soll.
- Empfehlung: Variante 1. Sie passt auch zum Zielbild vom 2026-11-24
  (Daten-Plugin, das die genetischen Daten für weitere Plugins bereitstellt).

### Decided

- Variante 1: `molecular-data` ist aufgebaut wie `process-manager`.
- Diese Story umfasst Plugin, Hauptroute „Genetics“ mit Slot,
  Patientenauswahl, Laden über `/loadSnvData`, den geladenen Stand in der
  öffentlichen API, die Backend-Pfade und den Architektur-Scope
  `plugins/molecular-data`; Ziel und Kriterien sind angepasst.
- `STORY-025` wird das Feature `filter` von `molecular-data`.
- Open from 2026-11-24 (welche Daten ab wann) resolved: zuerst der geladene
  SNV-Stand aus `/loadSnvData`.
- Das Gerüst `src/plugins/variant-filter/` und der Architektur-Entwurf
  `plugins/variant-filter` werden durch `molecular-data` ersetzt.

### Open

- Technischer Name von Hauptroute und Slot (Vorschlag `genetics`).
- Beschriftung in de und fr.
- Eigene Seite der Hauptroute oder nur Sidebar-Einträge; wo die
  Patientenauswahl liegt (eigene Seite, Kopfbereich oder Teil jeder Seite).
- Woher die Liste möglicher Patienten kommt (Endpunkt).
- Basispfad der Endpunkte von `VariantFilter` im Backend.

## 2026-11-24 — Korrektur: kein reines Daten-Plugin nach dem Vorbild `patient`

### Discussed

- Der Eintrag „Zielbild und Themenplan“ (andere Session) beschreibt ein
  reines Daten-Plugin ähnlich `patient`, das nur Daten für andere Plugins
  bereitstellt. Beim Umschnitt wurde es fälschlich als vereinbar mit dem
  Aufbau wie `process-manager` übernommen.
- Der Owner stellt klar: Dieses Zielbild ist verworfen. `molecular-data` ist
  ein Plugin mit eigenen Seiten nach dem Vorbild `process-manager`, kein
  reines Daten-Plugin.

### Decided

- Das Zielbild „reines Daten-Plugin ähnlich `patient`“ ist verworfen; Grund:
  Entscheidung für den Aufbau wie `process-manager` (eigene Hauptroute,
  eigene Seiten als Features, Erweiterungs-Plugins hängen sich ein).
- Die öffentliche API (geladener Stand) bleibt Teil der Story, so wie
  `process-manager` Engine und Prozessbaum anbietet; sie ist Zusatz, nicht
  der Zweck des Plugins.
- Zuschnitt: zwei Stories. Diese Story: Plugin-Rahmen, Patientenauswahl,
  Datenmodell des Ladens und Laden. `STORY-025`: das Filtern.

## 2026-11-24 — Umfang: Routen, Daten, Laden

### Discussed

- Ziel laut Owner: Routen setzen, Daten integrieren, Laden ermöglichen.
  Frage: Fehlt ein wichtiger Punkt?
- Ergänzt wurden:
  1. Neuladen der Seite: Das Backend hat keinen Endpunkt „was ist geladen“;
     nach einem Reload ist der Store leer, der Session-Cache aber vielleicht
     noch voll. Optionen: Auswahl in der URL und automatisch neu laden;
     nach Reload neu laden lassen; Backend-Endpunkt (EPIC-005).
  2. Rollen Index, Vater, Mutter: `/loadSnvData` kennt nur Patienten, der
     Filter braucht die Rollen. Festlegung bei der Auswahl oder im Filter?
  3. Quelle und Inhalt der Liste möglicher Patienten (nur mit Analyse?).
  4. „Daten integrieren“: `/loadSnvData` liefert nur Metadaten (Status,
     Patienten mit Analyse, Anzahl, Annotationsnamen, Warnungen), keine
     Varianten; das Datenmodell dieser Story ist der geladene Stand.
  5. Basispfad der Endpunkte von `VariantFilter`.
  6. Lange Ladezeit ohne Timeout: Ladezustand, Verlassen oder erneutes Laden
     währenddessen.
  7. Anzeige der Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION`.
  8. Gerüst und Architektur-Entwurf `variant-filter` ersetzen, Eintrag in
     `public/plugins.json` und `navigation`.

### Open

- Die Punkte 1 bis 8.
