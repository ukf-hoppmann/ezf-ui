# EPIC-001 — Notizen

## 2026-09-28 — Zielbild modulares Frontend

### Discussed

- Das Backend besteht aus einem Core und beliebig zuschaltbaren Modulen; die
  UI soll dasselbe Prinzip übernehmen.
- Varianten der Zuschaltung: beim Build, zur Laufzeit, getrennt deploybar
  (Module Federation).
- Andockpunkte: Routen allein reichen nicht, es gibt „große“ Plugins (eigene
  Hauptroute) und „kleine“ Plugins (hängen sich in ein anderes Plugin).
- Gemeinsamer State in `shared` wurde verworfen, weil er keinen eindeutigen
  Besitzer hat und Plugins versteckt koppelt.

### Decided

- Neustart: `src` wird nach `src_old` verschoben und dient nur als Referenz;
  der neue Aufbau beginnt in einem leeren `src`.
- Schichten `shared` ← `core` ← `plugins` ← `app`; die verbindlichen Regeln
  stehen in `docs/development/architecture.md` (vom Projektverantwortlichen
  freigegeben).
- Zuschaltung zur Laufzeit über eine per JSON-Schema geprüfte Config; die
  Quelle muss austauschbar sein, weil später ein API-Endpunkt (evtl. pro
  User) entscheidet. Die Anbindung an das Backend ist vorerst nicht Teil der
  Arbeit.
- Ein einziger Mechanismus für große und kleine Plugins: benannte Slots, die
  der Core und Plugins anbieten können.
- Die Sidebar ist die zweite Navigationsebene und wird als Unterrouten des
  Host-Plugins umgesetzt; jede Ansicht ist per URL erreichbar.
- Plugins dürfen nur von Plugins abhängen, die sie in `requires` angeben, und
  nur über deren öffentliche API.
- Der Patient gehört in den Core.
- State, den der Core oder voneinander unabhängige Plugins brauchen, gehört in
  den Core; `shared` enthält Interaktions-Mechanismen, aber keinen globalen
  State.
- Backlog: je ein Epic pro Umbau- bzw. Plugin-Ergebnis (`EPIC-002` bis
  `EPIC-004`); die dauerhafte Zugehörigkeit zu einem Plugin steht im Feld
  `Area`.

### Open

- Was außer Boot, Config, Routen, Store, Auth, Root-Layout und Patient noch in
  den Core gehört.
- Datenhaltung des Patienten im Core.
- Ob die Patienten-Übersicht (Tabelle und Stammdaten-Maske) in den Core kommt
  oder ein eigenes kleines Plugin wird.
- Genaue Form des Plugin-Vertrags und der Slot-Typen (Seite, Ansicht, Aktion).

## 2026-09-28 — Domänen im Core

### Discussed

- Die offene Frage, was außer den Kernaufgaben noch in den Core gehört, wird über einen Mechanismus statt über eine feste Liste beantwortet.
- Risiko: Mit nur einer Domäne entsteht leicht ein Framework auf Vorrat; der Aufbau bleibt deshalb bewusst schlank (Ordner-Konvention mit festem Aufbau).

### Decided

- `STORY-006` heißt jetzt „Fachliche Domänen im Core“: ein einheitlicher Aufbau für Daten, die mehrere unabhängige Plugins brauchen; der Patient ist die erste Domäne.
- Die Klärung der Patientendaten ist `TASK-001` unter `STORY-006`; sie liefert die Spec der Story.

### Open

- Welche weiteren Domänen es gibt; entschieden wird je Domäne, sobald sie gebraucht wird. Ersetzt den offenen Punkt „Was außer Boot, Config, Routen, Store, Auth, Root-Layout und Patient noch in den Core gehört“.
- Die Frage zur Datenhaltung des Patienten ist in `TASK-001` übergegangen.

## 2026-09-28 — Risiko: Infrastruktur auf Vorrat

### Discussed

- Das Risiko, ein Framework auf Vorrat zu bauen, betrifft nicht nur Domänen, sondern alle Erweiterungsmechanismen: Slots und Slot-Typen, Felder des Plugin-Vertrags, austauschbare Config-Quelle.
- Vorschlag: Mechanismen erst mit ihrem ersten echten Nutzer einführen; `STORY-003` bis `STORY-005` bauen nur das Minimum für Hauptroute, Unterroute, eigenen State und Aktivierung, der Rest wächst mit `EPIC-002`.
- Gegenargument: Der Core wird während `EPIC-002` erneut erweitert, das erzeugt mehr Hin und Her zwischen Core und Plugin.

### Open

- Grundsatzentscheidung und ggf. Regel 7 in den Architekturregeln: `TASK-002`, vor der Planung von `STORY-003` zu besprechen.

## 2026-09-28 — Erweiterungsmechanismen im Umbau (TASK-002)

### Discussed

- Vorschlag Regel 7 („Erweiterungsmechanismen erst mit echtem Nutzer“) gegen einen von Anfang an vollständigen Plugin-Vertrag.
- Mittelweg: nach Kosten des Nachrüstens trennen.
- Die Staffelung betrifft nur die Reihenfolge im Umbau; die Architekturregeln beschreiben den dauerhaften Zielzustand und sollen später Bestand haben.

### Decided

- Keine Regel 7 in `docs/development/architecture.md`; die Staffelung gilt nur für den Umbau und ist hier dokumentiert.
- Jetzt bauen (teuer nachzurüsten): Namensräume per Plugin-ID für Slices und Slots, dynamisches Laden, Auflösung von `requires`, austauschbare Config-Quelle als Schnittstelle mit einer Implementierung, i18n (auf Wunsch des Projektverantwortlichen).
- Erst mit dem ersten echten Nutzer bauen (billig nachzurüsten): weitere Slot-Typen, Plugin-Settings, weitere Domänen, zusätzliche Felder des Plugin-Vertrags.
- Echte Nutzer sind die Plugins aus `EPIC-002` bis `EPIC-004`; das Beispiel-Plugin testet nur die Infrastruktur und begründet keine neuen Mechanismen.
- Umfang angepasst: `STORY-003` ohne Plugin-Settings, dafür mit i18n; `STORY-004` nur mit dem Slot-Typ „Unterroute in der Sidebar“; `STORY-006` ohne das Kriterium, dass eine weitere Domäne keine Core-Änderung braucht; `STORY-005` unverändert.

## 2026-09-29 — Vorbereitung STORY-001

### Discussed

- Ein Config-Loader ohne Schema und austauschbare Quelle würde in STORY-003 ersetzt; die Ordnerstruktur für Configs ist offen.

### Decided

- Das Laden der Config wandert von STORY-001 nach STORY-003.
- Die Shell nutzt das MUI-Standard-Theme (hell/dunkel) und eigene minimale Core-Texte in de, en, fr; UKF-Farbschema und alte Übersetzungen werden gesondert geklärt.
- Temporäre Umbau-Regeln stehen im Scope `migration` (docs/development/architecture/migration.md); neue Regeln 7 (Test-IDs) und 8 (Test-Werkzeuge) in architecture.md.

### Open

- Ordnerstruktur für Configs in `configs/` (App und je Plugin).
- Übernahme von Theme und Übersetzungen aus `src_old`.
