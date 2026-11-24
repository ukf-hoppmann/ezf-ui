# STORY-026 — Plugin `molecular-data`: Bereich für molekulare Daten

## State

- Goal/Status: Planung läuft; Umfang geklärt: Hauptroute „Genetics“, Patientenauswahl aus `patient`, Laden ohne Rollen, Anzeige von Status und Warnungen (2026-11-24)
- Next step: Punkte 1 bis 3 genauer: Neuladen der Seite, Auswahl aus der Patientenliste, was `patient` dafür anbieten muss (2026-11-24)
- Open:
  - Verhalten nach Neuladen der Seite; Mockup oder Backend zuerst (`NEW-backend-molecular-data`) (2026-11-24)
  - Wie die Patientenauswahl aussieht und was `patient` dafür anbieten muss (2026-11-24)
  - Technischer Name der Hauptroute und des Slots (Vorschlag `genetics`, Slot `molecular-data.genetics`) (2026-11-24)
  - Beschriftung in de und fr (Vorschlag „Genetik“, „Génétique“) (2026-11-24)
  - Eigene Seite der Hauptroute oder nur Sidebar-Einträge; wo die Patientenauswahl liegt (2026-11-24)
  - Ladezustand bei langer Ladezeit; Verlassen oder erneutes Laden währenddessen (2026-11-24)
  - Wie die Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` angezeigt wird (2026-11-24)
- Decided:
  - Eigenes Plugin `molecular-data`, Name allgemeiner als nur genetische Daten (2026-11-24)
  - Aufbau wie `process-manager`: großes Plugin, Features als Sidebar-Seiten, Erweiterungs-Plugins hängen sich ein (2026-11-24)
  - Kein reines Daten-Plugin nach dem Vorbild `patient`; dieses Zielbild ist verworfen (2026-11-24)
  - Zwei Stories: erst Rahmen, Patientenauswahl und Laden (diese), dann das Filtern (`STORY-025`) (2026-11-24)
  - Beliebig viele Patienten laden, ohne Rollen; die Rollen setzt der Filter (2026-11-24)
  - Patientenliste aus dem Plugin `patient`; vorerst ungeprüft laden (2026-11-24)
  - Endpunkte relativ zu `api.url`: `loadSnvData`, `filterSnvData`, `getSnvTable` (2026-11-24)
  - Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` wird sichtbar angezeigt (2026-11-24)
  - Backend-Lücken (geladener Stand, Varianten vorhanden, Daten ohne Filter) sammelt `NEW-backend-molecular-data` (2026-11-24)
  - Gerüst und Architektur auf `molecular-data` umstellen; Endpunkte in die Interface-Doku, Architektur nur Zuständigkeit (2026-11-24)
  - Beschriftung der Hauptroute vorerst „Genetics“, Standardlayout mit Kopfbereich und Sidebar (2026-11-24)
- References: `STORY-025`, `NEW-backend-molecular-data`; `src/plugins/process-manager/index.ts` als Vorbild; Architektur `plugins.md`

State confirmed after entry 2026-11-24 — Antworten zum Umfang (eb6ae6a5a448)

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

## 2026-11-24 — Antworten zum Umfang

### Discussed

- 1 Neuladen: soll direkt mitbedacht und eventuell mit geplant und umgesetzt
  werden. Für Backend-Lücken gibt es eine eigene Sammel-Story; je Punkt wird
  entschieden, ob die UI mit Mockups vorangeht oder das Backend zuerst.
- 2 Rollen: Man lädt beliebig viele Patienten aus der Patientenliste; wer
  Index, Vater, Mutter ist, wird erst in der Filtermaske festgelegt
  (`STORY-025`). Diese Story lädt nur.
- 3 Patientenliste: Die möglichen Patienten sind die des Plugins `patient`.
  Ob Varianten vorliegen, ist nicht prüfbar; bis das Backend es kann, wird
  ungeprüft geladen. Fehlt einem Patienten die Analyse, bricht das Backend
  den ganzen Ladevorgang ab (`not_loaded`). `patient` bietet bisher nur den
  aktuellen Patienten an; eine Liste zur Auswahl müsste es zusätzlich
  anbieten (Regel 12.2: beim Owner erweitern).
- 4 Daten in die UI: Frage des Owners, ob das über den Filter ohne Filter
  oder über die Tabelle geht. Geprüft im Backend-Code: nein; der
  Vererbungsfilter ist immer aktiv, nur Index-Varianten, `/getSnvTable`
  braucht einen gelaufenen Filter. Punkt für die Backend-Story.
- 5 Basispfad: Swagger zeigt die Gruppe „Variant filtering“ (VariantFilter
  0.12.0) mit `/filterSnvData`, `/getSnvTable`, `/loadSnvData`. Wie bei den
  anderen Plugins (`getPatientList`, `persistProcessTemplate`) liegen die
  Pfade direkt unter `api.url`; die API von `molecular-data` nutzt
  `loadSnvData` usw. relativ dazu.
- 6 Lange Ladezeit: kommt auf die Agenda.
- 7 Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION`: wird angezeigt, damit die
  vorläufige Analyseauswahl nicht untergeht.
- 8 Umbenennen: Der Name `molecular-data` steht fest; Gerüst und
  Architektur werden umgestellt. Endpunkte und deren Formate gehören nicht
  in die Architektur (sie sagt nur, wem was gehört), sondern in die
  Interface-Doku `docs/development/interfaces/plugins/molecular-data.md`
  (für die KI) und `docs/techdocs/interfaces.md` (für Menschen).

### Decided

- Backend-Lücken sammelt `NEW-backend-molecular-data` (unter `EPIC-005`).
- Diese Story lädt beliebig viele Patienten ohne Rollen; die Rollen setzt der
  Filter (`STORY-025`).
- Patientenliste aus dem Plugin `patient`; Laden vorerst ungeprüft.
- Daten ohne Filter sind ein Backend-Punkt, nicht Teil dieser Story.
- Endpunkte relativ zu `api.url`: `loadSnvData`, `filterSnvData`,
  `getSnvTable`.
- Lange Ladezeit wird in dieser Story behandelt.
- Die Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` wird sichtbar angezeigt.
- Gerüst und Architektur-Entwurf werden auf `molecular-data` umgestellt;
  Endpunkte kommen in die Interface-Doku, die Architektur hält nur die
  Zuständigkeit fest.

### Open

- Punkt 1 (Neuladen) genauer: Vorgehen und ob Mockup oder Backend zuerst.
- Punkt 2 und 3 genauer: wie die Auswahl aussieht, was `patient` dafür
  anbieten muss.
- Wie die Warnung angezeigt wird (Banner als Zustand oder in der Seite).
