# STORY-026 — Plugin `molecular-data`: Bereich „Genetics“, Patientenauswahl und Laden

## State

- Goal/Status: Alle Tasks abgeschlossen; Story gegen Abnahme und Completion criteria geprüft, vom Besitzer bestätigt, abgeschlossen (2026-12-04)
- Next step: Keiner (2026-12-04)
- Open:
  - Fortschritt in anderen Tabs bei `loading: true`: eigene Story `STORY-028` (Push vom Backend); bis dahin blockierendes Laden (2026-12-03)
  - Anzeige von Backend-Meldungen mit Text und Anzeigeart aus dem Backend: eigene Story `STORY-029` (2026-12-03)
  - Weitere Warnungscodes als Banner: nur `TEMPORARY_ANALYSIS_AUTO_SELECTION` und `GENERAL_ANNOTATION_MISMATCH` zeigen ein Banner, `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY` nur das Log; weitere erst mit `STORY-029` (2026-12-04)
  - Name und PIZ der Patienten im Stand kommen vom Backend (Backend-Änderung für `TASK-129`); gegen ein echtes Backend wurde hier nicht geprüft, nur gegen Mocks (2026-12-04)
- Decided:
  - Eigenes Plugin `molecular-data`, Aufbau wie `process-manager`; kein reines Daten-Plugin nach dem Vorbild `patient` (2026-11-24)
  - Zwei Stories: Rahmen, Patientenauswahl und Laden (diese), dann das Filtern (`STORY-025`) (2026-11-24)
  - Hauptroute `genetics` („Genetics“), Slot `molecular-data.genetics`, Standardlayout mit Kopfbereich und Sidebar (2026-11-25)
  - `molecular-data` setzt `patient` voraus; Laden startet als Teil der Filterseite, Bausteine lose gekoppelt (2026-11-24)
  - Beliebig viele Patienten ohne Rollen laden; die Rollen setzt der Filter (2026-11-24)
  - Patientenauswahl per Suchen und Hinzufügen (Baustein `PatientSearch` aus `patient`), Chips; üblich 1–3 Patienten (2026-11-24)
  - Chips sind der Startpunkt der Auswahl; die Form muss leicht austauschbar sein (Logik in einem Hook, Darstellung in einer Komponente) (2026-12-01)
  - Vorerst ungeprüft laden; Prüfung auf Varianten und Daten ohne Filter in `STORY-027` (2026-11-24)
  - Endpunkte relativ zu `api.url`: `loadSnvData`, `filterSnvData`, `getSnvTable` (2026-11-24)
  - Fachlicher Zustand im Backend, kein Browser-Speicher, Abfrage beim Start und bei Fokus; Tabelle der Zustände im Architektur-Scope (2026-11-24)
  - Geänderter Stand: übernehmen, Ereignis-Banner; leerer Cache: „nichts geladen“ (2026-11-25)
  - Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` als Banner bis zum Schließen, vorläufig (2026-11-24)
  - Die Warnung erscheint bei jedem Neuladen und jedem Wechsel in den Tab, bis das Backend die Analyse wählt (Backend-TASK-007) (2026-12-01)
  - Architektur-Scope `plugins/molecular-data` freigegeben (2026-11-25)
  - Endpunkt `getSnvState` des Backends 0.13.1 ersetzt den Mock; die Spec baut gegen den echten Endpunkt (2026-11-30)
  - Zerlegung in sechs Tasks: Store-Fokus, `PatientSearch`, Plugin-Rahmen, API, Auswahl/Laden/Anzeige, Doku und Gesamtprüfung (2026-12-01)
  - Specs und Notizen der Einzelheiten liegen bei den Tasks; hier nur, was mehrere Tasks oder das Ziel der Story betrifft (2026-12-03)
- References: Spec `STORY-026_spec.md`; Tasks `TASK-125`, `TASK-126`, `TASK-127`, `TASK-128`, `TASK-129`, `TASK-130`; Stories `STORY-028`, `STORY-029`, `STORY-025`, `STORY-027`; Architektur `plugins/molecular-data.md`

State confirmed after entry 2026-12-04 — Bestätigung (adf100674469)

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

- Backend-Lücken sammelt `STORY-027` (unter `EPIC-005`).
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

## 2026-11-24 — Neuladen, Patientenauswahl, Warnung

### Discussed

- Neuladen, Variante a (Auswahl in der URL): Der Owner versteht richtig,
  dass dann nach jedem Neuladen neu geladen würde; das ist nicht gewollt.
- Variante b (Backend liefert den geladenen Stand) passt grundsätzlich,
  aber: Wenn nur das Backend sich die Daten merkt, die UI nach dem Neuladen
  den Filter zurücksetzt und das Backend gefilterte Daten liefert, laufen
  die Zustände auseinander. Das Backend soll sich nicht den Zustand der UI
  merken müssen. Frage: Lässt sich das in der UI lösen, wie machen es
  andere? Weitere Zustände, die ein Neuladen überleben müssen, sind noch
  nicht vollständig bekannt.
- Patientenauswahl: `molecular-data` setzt `patient` voraus. Ob das Laden
  ein eigener Sidebar-Eintrag wird, ist offen; begonnen wird mit dem Laden
  als Teil der Filterseite. Alles soll lose aufgebaut sein, damit Komponenten
  sich ohne Aufwand umhängen lassen. Frage: Reicht für die Auswahltabelle
  der Export über `index.ts`? Geprüft: nein. `PatientTable` kennt nur
  Einzelauswahl, gibt beim Klick die PIZ zurück (geladen wird mit der UUID)
  und setzt ohne `onSelect` den aktuellen Patienten; die geteilte Tabelle
  kennt nur `singleRow`.
- Warnung: Kopfbereich oder Banner. Banner-Regel `core.md` 1.2/1.3: ein
  bleibender Zustands-Banner ist äußerst selten (Ebene Verbindungsverlust),
  ein Ereignis-Banner schließt sich selbst.

### Decided

- Keine Auswahl in der URL, die beim Neuladen ein neues Laden auslöst.
- Grundrichtung b; das Backend merkt sich keinen UI-Zustand. Wie die UI
  ihren Zustand über das Neuladen rettet, ist zu klären.
- `molecular-data` setzt `patient` voraus (`requires`).
- Start: Laden als Teil der Filterseite; Bausteine lose gekoppelt, damit sie
  später auf eigene Seiten wandern können.

### Open

- Wie die UI ihren Zustand (Auswahl, Rollen, Filter, Tabellenansicht) über
  ein Neuladen rettet, und welche Zustände das sind.
- Was `patient` für die Auswahl anbieten muss.
- Kopfbereich oder Banner für die Warnung.

## 2026-11-24 — Warnung als Banner, Auswahl per Suche, Zustand über Tabs hinweg

### Discussed

- Banner: Vorgeschlagen war zuerst der Kopfbereich, weil Regel `core.md`
  1.3 zu eng gelesen wurde (jedes nicht selbst schließende Banner als
  seltener Zustands-Banner). Die Banner-Schnittstelle kennt aber Banner bis
  zum Schließen (`dismissible: true`, ohne `autoHideMs`). Der Owner stuft den
  Hinweis „Implementierung noch nicht fertig“ als ähnlich gravierend wie
  einen Verbindungsverlust ein.
- sessionStorage (pro Browser-Tab, überlebt Neuladen, nicht geteilt) wurde
  erklärt. Der Owner will nicht, dass zwei Fenster sich unterscheiden (eines
  gefiltert, eines nicht); das verwirrt. Abmelden muss alle Tabs betreffen;
  das geschieht über die Prüfung des Logins und die Weiterleitung ohnehin.
- Patientenauswahl: üblich sind 1–3 Patienten, manchmal 4, selten mehr,
  mehr als 6 fast nie. Varianten: a Suchen und Hinzufügen, b schlanke
  Tabelle, c Liste einfügen, d Familie vorschlagen.

### Decided

- Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION`: nach dem Laden ein Banner,
  das bleibt, bis der Nutzer es schließt. Kein Hinweis im Kopfbereich. Die
  Anzeige ist vorläufig und wird mit der Analyseauswahl im Backend
  (Backend-TASK-007) rückstandslos entfernt.
- Patientenauswahl Variante a: Suchen und Hinzufügen mit einer Abwandlung
  des Suchfelds aus dem Kopfbereich; Auswahl als Chips mit X. Der Suchteil
  wird in `patient` als eigener Baustein ausgelagert, den das Feld im
  Kopfbereich ebenfalls nutzt.
- Anforderung: Der Zustand (geladene Patienten, Filter) darf sich zwischen
  Tabs und Fenstern nicht unterscheiden. sessionStorage allein scheidet
  damit aus.

### Open

- Ablage des Zustands so, dass alle Tabs denselben Stand zeigen
  (Alternativen zum sessionStorage).
- Liste der Zustände, die ein Neuladen überleben müssen, für den
  Architektur-Scope.

## 2026-11-24 — Ablage des Zustands: Backend ist die Wahrheit

### Discussed

- Alternativen zum sessionStorage: A localStorage mit Abgleich zwischen
  Tabs (alle Tabs sofort gleich; Patienten-IDs bleiben im Browser, zweiter
  Speicher neben dem Backend, kann auseinanderlaufen); B Backend ist die
  Wahrheit für den fachlichen Zustand (geladene Patienten, Generation,
  zuletzt angewendete `FilterSettings`), die UI fragt beim Start und beim
  Zurückkehren in den Tab nach (RTK Query `refetchOnFocus`, bei uns noch
  nicht eingeschaltet); C BroadcastChannel (nur live, hilft nicht beim
  Neuladen; höchstens Ergänzung zu B).
- Unterscheidung: fachlicher Zustand (was die Daten bedeuten) gegen
  Ansichtszustand (Sortierung, aktive Seite). Unterschiedliche Sortierung in
  zwei Fenstern verwirrt nicht.
- Die Sorge, das Backend merke sich UI-Zustand, entfällt: Es hält nur die
  eigene fachliche Anfrage, deren Ergebnis es ohnehin cached.
- Der Owner will die Tabelle der Zustände direkt in der Architektur, damit
  ersichtlich ist, wie programmiert wird.

### Decided

- Variante B: Fachlich relevante Elemente werden im Backend gecached; die UI
  hält keine Kopie im Browser-Speicher. Ansichtszustand in der URL oder gar
  nicht.
- Tabelle der Zustände steht als Regel 4 im Architektur-Scope
  `plugins/molecular-data` (Entwurf); ein neuer Zustand wird dort
  eingetragen, bevor er umgesetzt wird.
- Backend-Punkt 1 in `STORY-027` wird erweitert: aktueller Stand mit
  geladenen Patienten, Generation und zuletzt angewendeten `FilterSettings`.
  Die UI baut bis dahin gegen ein Mockup.

### Open

- Open from 2026-11-24 (Ablage des Zustands) resolved: Variante B.
- Open from 2026-11-24 (Liste der Zustände) resolved: Architektur-Scope,
  Regel 4.
- Was die UI zeigt, wenn ein anderer Tab andere Patienten geladen hat oder
  der Cache abgelaufen ist.

## 2026-11-25 — Restpunkte entschieden, Spec

### Discussed

- Stand passt nicht mehr (anderer Tab hat andere Patienten geladen, Cache
  abgelaufen): Vorschlag, den Stand des Backends zu übernehmen, mit kurzem
  Ereignis-Banner; bei leerem Cache „nichts geladen“.
- Technischer Name von Route und Slot.
- Freigabe des Architektur-Scopes.

### Decided

- Open from 2026-11-24 (Anzeige bei geändertem Stand) resolved: Stand des
  Backends übernehmen, Ereignis-Banner „Die geladenen Daten wurden
  geändert“; leerer Cache zeigt „nichts geladen“.
- Hauptroute `genetics`, Slot `molecular-data.genetics`.
- Architektur-Scope `plugins/molecular-data` freigegeben (2026-11-25).
- Spec `STORY-026_spec.md` geschrieben.

## 2026-11-30 — Spec an das Backend 0.13.1 angepasst

### Discussed

- `getSnvState` ist im Backend umgesetzt (`loading` immer vorhanden, Warnungen
  des Stands, `filter` oder `null`). Der Mock aus der Spec entfällt.
- Neu für das Laden: Warnungen ohne Patient (`patient_id` `null`), neue Codes
  `GENERAL_ANNOTATION_MISMATCH` und `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`, Fehler
  `500 variant_filter_configuration_invalid`, Ladefehler bei einer Analyse mit
  mehreren Patienten. Das Lesen des Stands erneuert die Zeitgeber des Backends.
- Die Prüfung auf Variantendaten (Backend `STORY-008`) fehlt weiter.

### Decided

- Die Spec baut gegen `GET getSnvState`; `useLoadedState` liefert auch
  `loading` und den angewendeten Filter.

### Open

- Fortschritt in anderen Tabs, Warnungen nach dem Neuladen, weitere
  Warnungscodes als Banner: Vorschläge stehen in der Spec (Abschnitt Offen).

## 2026-12-01 — Besprechung vor der Zerlegung

### Discussed

- Sechs Arbeitspakete (Core-Store, `PatientSearch`, Plugin eintragen, API,
  Bausteine für Auswahl und Laden, Doku und Tests) mit dem Owner abgeglichen.
  Klarstellungen: `PatientSearch` ist das herausgelöste Suchfeld, ohne
  „aktuellen Patienten setzen“; die Bausteine sind nicht der Variantenfilter
  (`STORY-025`).
- Auswahl: Chips zunächst; die Form ist noch unsicher und muss austauschbar
  sein.
- Fortschritt in anderen Tabs: Geplant ist bisher ein blockierendes
  `loadSnvData` und Abfrage von `getSnvState` nur bei Start und Fokus. Der
  Owner möchte stattdessen, dass das Backend asynchron lädt und der UI
  Bescheid gibt (Push). Das bräuchte im Backend ein asynchrones Laden mit
  gemerktem Ergebnis je Session und einen Ereigniskanal (SSE oder
  WebSocket), im Frontend einen Kanal im Core, der bei einem Ereignis den
  Stand neu holt. Das ist mehr als diese Story.
- Warnung nach dem Neuladen: Der Owner will sie bei jedem Neuladen und
  Tab-Wechsel sehen, als Erinnerung bis zur Analyseauswahl im Backend.
- Anzeige von Backend-Fehlern und -Warnungen: Der Owner möchte, dass das
  Backend Fehlercode, Text und Anzeigeart (kurz, dauerhaft schließbar,
  dauerhaft fest) liefert und die UI nur anzeigt, ohne eigene Texte.
  Bisher: Der Core zeigt Backend-Fehler mit `userMessage` als Dialog
  (`display` wählt der Aufrufer); die Warnungstexte kommen nach `code` aus
  den eigenen Texten (Regel 2.4 des Scopes).

### Decided

- Chips als Start, austauschbar gebaut.
- Warnung zur Analyseauswahl bei jedem Neuladen und Tab-Wechsel; sie
  entfällt mit Backend-TASK-007.

### Open

- Push statt Warten: Umfang, Ort (eigene Story im Core und in `STORY-027`)
  und ob `STORY-026` zunächst mit blockierendem Laden gebaut wird.
- Anzeigeart aus dem Backend: eigene Story; `STORY-026` nutzt bis dahin die
  vorhandene Anzeige des Core. Offen auch: Sprache der Backend-Texte (die UI
  ist de, en, fr).

## 2026-12-01 — Zerlegung in Tasks

### Discussed

- Der Owner bestätigt die sechs Arbeitspakete mit den Korrekturen (Suchfeld
  ohne „aktuellen Patienten setzen“, Bausteine sind nicht der Filter) und die
  Lesart „bei jedem Neuladen und Tab-Wechsel“ für die Warnung zur
  Analyseauswahl.
- Umbau auf Push: Das blockierende Laden und der Push sind kein Entweder-oder.
  Die UI liest den Stand immer aus `getSnvState`; beim Umbau ändert sich nur
  der Auslöser des Neuholens, das Backend muss das Laden asynchron machen und
  einen Ereigniskanal anbieten.
- Fehleranzeige: Im Rest der App zeigt die UI den Text des Backends
  (`userMessage`, `detailedMessage`) als Dialog; eigene Texte nur für Fehler
  des Frontends. Der Owner klärt noch, ob das Backend auch die Anzeigeart
  liefern soll.

### Decided

- Sechs Tasks unter dieser Story angelegt (siehe References).
- Zwei weitere Stories werden dem Owner vorgeschlagen (Push, Anzeigeart); bis
  zu seiner Entscheidung baut diese Story ohne sie.
- Spec angepasst: Auswahl austauschbar, Warnung aus dem Stand bei jedem
  Neuladen und Tab-Wechsel, Offen-Abschnitt neu gefasst.

### Open

- Push und Anzeigeart aus dem Backend: Stories und Eltern noch festzulegen.

## 2026-12-03 — Übertrag auf die Tasks, zwei neue Stories

### Discussed

- Der Owner will nicht, dass beim Kürzen des Kopfes Informationen verloren gehen,
  und es dürfen mehr als 15 Punkte sein, wenn sie sinnvoll sind. Der Kopf ist
  deshalb wieder vollständig; die Kürzung vom 2026-12-01 war zu stark (sie hatte
  etwa die Endpunktnamen und den Grundsatz „kein reines Daten-Plugin“
  zusammengelegt).
- Wichtiger ist, Notizen und Specs auf die Tasks zu übertragen, damit dort
  weiterbesprochen wird.

### Decided

- Die Spec dieser Story ist auf Ziel, Abgrenzung, Zerlegung, gemeinsame Regeln
  („Zustand und Tabs“), Abnahme und Offen verkürzt; die Abschnitte zu
  Plugin und Navigation, `patient`, Bausteinen, API, Laden, Test-IDs, Doku und
  Tests liegen verbatim in den Specs der Tasks (Zeile für Zeile geprüft, nichts
  gestrichen).
- Jede Task hat Notizen mit den für sie geltenden Entscheidungen.
- Zwei Stories angelegt: `STORY-028` (unter `EPIC-005`) und
  `STORY-029` (unter `EPIC-001`), beide nicht erforderlich für das
  Elternteil.

### Open

- Weitere Warnungscodes als Banner: bei `TASK-129`.

## 2026-12-04 — Prüfung der Story gegen Abnahme und Completion criteria

### Discussed

- Der Code von `src/plugins/molecular-data` wurde gegen die Specs der Story und der Tasks gelesen, nicht nur der Status der Kinder geprüft. Alle 7 Completion criteria und die 5 Punkte der Abnahme sind erfüllt (Tests: 2631 grün, `tsc -b`, `eslint .`).
- Gefunden und behoben: toter Text `filter.placeholder` („Die Filtermaske folgt.“) in de/en/fr, ein Rest aus `TASK-127`, den keine Seite mehr nutzt; der Katalog nannte `filterSnvData` und `getSnvTable` als registriert, obwohl nur `loadSnvData` und `getSnvState` gebaut sind (die beiden anderen kommen mit `STORY-025`).

### Decided

- Story zur Bestätigung vorgelegt.

### Open

- Nichts.

## 2026-12-04 — Bestätigung

### Decided

- Der Besitzer hat `STORY-026` als abgeschlossen bestätigt.

### Open

- Nichts.
