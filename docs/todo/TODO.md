# Projekt-Backlog

Aktive Projektarbeit: offen, in Arbeit oder wartet auf eine Entscheidung des
Projektverantwortlichen. Erledigte und abgelehnte Einträge werden nach
`archive.md` verschoben; Notizen und Specs pro Eintrag liegen in `items/<ID>/`.

Format: Claude_Harness-Backlogformat Version 1. Die Regeln stehen im
`todo`-Skill des claude-harness-Plugins (`skills/todo/format.md`).

## Work items

- `EPIC-001` **Modulares Frontend: Core und Plugin-Infrastruktur**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Important.
  - Dependencies: None.
  - Summary: Die UI wird wie das Backend aufgebaut: ein schlanker Kern und
    Plugins, die sich zur Laufzeit per Config an- und abschalten lassen. Der
    alte Code wandert nach `src_old`, der neue Aufbau startet von null.
  - Notes: `items/EPIC-001/EPIC-001_notes.md`.
  - Goal: Ein neues `src` mit Core (Boot, Config, Routen, Store, Auth,
    Patient, Root-Layout), `shared`-Schicht und Plugin-Infrastruktur
    (Registry, Slots, Unterrouten, Aktivierung per JSON-Schema-geprüfter
    Config) nach `docs/development/architecture.md`; der bisherige Code liegt
    unverändert in `src_old`.
  - Completion criteria: `src` ist nach `src_old` verschoben und nichts
    importiert daraus; der Core importiert kein Plugin; ein Plugin lässt sich
    per Config an- und abschalten und die App läuft in jeder Kombination;
    eine ungültige Config wird beim Start mit klarer Meldung abgelehnt; die
    Abhängigkeitsregeln werden per ESLint geprüft und `tsc` sowie `eslint`
    laufen fehlerfrei.
- `EPIC-002` **ProcessManager als Plugin**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: ProcessManager.
  - Priority: Normal.
  - Dependencies: `EPIC-001`.
  - Summary: Die bisherige Prozessverwaltung (Prozess-Übersicht,
    Prozessliste, Formular-Stepper, Unterformulare) wird als erstes großes
    Plugin im neuen Aufbau umgesetzt. Die Formular-Engine wird vorher
    gesondert geplant.
  - Notes: `items/EPIC-002/EPIC-002_notes.md`.
  - Goal: Das Plugin `process-manager` bietet die Funktionen der bisherigen
    Prozessverwaltung mit eigener Hauptroute, Unterrouten, eigenem State und
    eigenen API-Endpunkten nach den Architekturregeln.
  - Completion criteria: Prozess-Übersicht, Prozessliste, Formular-Stepper
    mit Speichern und Validierung sowie rekursive Unterformulare funktionieren
    wie in `src_old`; das Plugin ist abschaltbar, ohne dass die App bricht;
    es nutzt Core und andere Schichten nur über deren öffentliche API.
- `EPIC-003` **ProcessBuilder als Plugin**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: ProcessBuilder.
  - Priority: Normal.
  - Dependencies: `EPIC-002`.
  - Goal: Das Plugin `process-builder` hängt sich als Unterroute an einen
    Slot des ProcessManagers und bietet den bisherigen Vorlagen-Editor.
  - Completion criteria: Vorlagen lassen sich wie in `src_old` anlegen,
    bearbeiten (Formulare, Felder, Optionen, Drag & Drop, Unterformulare),
    in der Vorschau prüfen und speichern; das Plugin deklariert
    `process-manager` in `requires` und nutzt nur dessen öffentliche API; ist
    der ProcessManager inaktiv, ist auch der Builder inaktiv.
- `EPIC-004` **VariantFilter-Plugin**
  - Type: Epic.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: VariantFilter.
  - Priority: Normal.
  - Dependencies: `EPIC-001`.
  - Goal: Ein neues Plugin `variant-filter` mit eigener Route, eigenem State
    und eigenen Komponenten, das auf den Patienten aus dem Core zugreift.
  - Completion criteria: Der fachliche Umfang ist in den Notizen oder einer
    Spec festgelegt und umgesetzt; das Plugin ist unabhängig vom
    ProcessManager an- und abschaltbar.

- `STORY-001` **Neustart-Gerüst mit leerer App-Shell**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der bisherige Code liegt unverändert in `src_old`; ein neues `src`
    startet eine leere App-Shell mit Theme, i18n und Root-Layout nach den
    Architekturregeln (Schichten `app`, `core`, `shared`). Das Laden der
    Config kommt mit `STORY-003`.
  - Completion criteria: `src` ist nach `src_old` verschoben und wird nicht
    gebaut oder importiert; die App startet im Browser mit leerer Shell;
    `tsc` und `eslint` laufen für `src` fehlerfrei.
  - Summary: Der alte Code wird beiseitegelegt und eine leere, lauffähige
    Grundanwendung aufgesetzt, auf der alles Weitere aufbaut.
  - Notes: `items/STORY-001/STORY-001_notes.md`.
  - Spec: `items/STORY-001/STORY-001_spec.md`.

- `STORY-002` **Architekturregeln automatisch prüfen**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`.
  - Goal: ESLint prüft die Importgrenzen aus
    `docs/development/architecture.md`: Schichtrichtung, keine Imports aus
    `src_old` oder Testcode, nur öffentliche API über `index.ts`,
    Plugin-zu-Plugin nur bei `requires`.
  - Completion criteria: Absichtlich verbotene Imports (z. B. core → Plugin,
    Deep-Import, Import aus `src_old`) werden von `eslint` gemeldet;
    erlaubte Imports nicht; die Regel ist in `architecture.md` als `Enforced
    by` eingetragen.
  - Summary: Die vereinbarten Architekturregeln werden automatisch
    überwacht, damit Verstöße sofort auffallen.

- `STORY-003` **Plugin-Registry und Aktivierung per Config**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`, `TASK-002`.
  - Goal: Der Core lädt die App-Config beim Start, prüft sie per
    JSON-Schema, kennt eine Plugin-Definition, liest daraus die aktiven
    Plugins, löst `requires` auf, lädt aktive Plugins per dynamischem Import
    und bindet ihre i18n-Ressourcen ein; die Quelle der Config ist
    austauschbar (Schnittstelle mit einer Implementierung). Plugin-Settings
    (`plugins.<id>.settings`) kommen erst mit dem ersten Plugin, das sie
    braucht.
  - Completion criteria: Ein Beispiel-Plugin ohne Fachlogik lässt sich per
    Config an- und abschalten; ein Plugin mit inaktivem `requires` bleibt
    inaktiv; eine ungültige Config wird beim Start mit klarer Meldung
    abgelehnt; der Code inaktiver Plugins wird nicht geladen; ein aktives
    Plugin zeigt Texte aus seinen eigenen i18n-Ressourcen.
  - Summary: Der Kern kann Plugins anhand einer Konfiguration ein- und
    ausschalten und prüft diese Konfiguration beim Start.

- `STORY-004` **Navigation und Slots**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-003`, `TASK-002`.
  - Goal: Hauptrouten und Navigationsleiste entstehen aus den aktiven
    Plugins; Plugins bieten eigene Slots an (Namensschema
    `<owner-id>.<name>`), die Sidebar ist die zweite Navigationsebene als
    Unterrouten des Host-Plugins. Umgesetzt wird nur der Slot-Typ
    „Unterroute in der Sidebar“; weitere Slot-Typen kommen mit ihrem ersten
    echten Nutzer.
  - Completion criteria: Ein Beispiel-Plugin mit Hauptroute und ein
    Unterplugin in dessen Sidebar-Slot werden angezeigt; jede Ansicht ist
    per URL erreichbar und übersteht ein Neuladen; ist das Host-Plugin
    inaktiv, verschwindet auch das Unterplugin ohne Fehler.
  - Summary: Plugins erscheinen automatisch in der Navigation, und kleine
    Plugins können sich in große einhängen.

- `STORY-005` **Store, API und Auth im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-004`, `TASK-002`.
  - Goal: Plugins hängen eigene Store-Slices (unter ihrer Plugin-ID) und
    API-Endpunkte an den Core an; der Core stellt die Basis-API mit
    Behandlung von 401/407 und den LDAP-Login bereit.
  - Completion criteria: Ein Beispiel-Plugin nutzt eigenen State und einen
    eigenen Endpunkt; ist es inaktiv, fehlt sein Slice im Store; eine
    401-Antwort leitet auf den Login um; Login und Logout funktionieren wie
    in `src_old`.
  - Summary: Plugins können eigene Daten halten und Backend-Aufrufe machen;
    der Kern kümmert sich um die Anmeldung.

- `STORY-006` **Fachliche Domänen im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-005`.
  - Goal: Der Core hat einen einheitlichen, schlanken Aufbau für fachliche
    Daten, die mehrere voneinander unabhängige Plugins brauchen (State,
    Endpunkte und öffentliche API je Domäne, exportiert über
    `core/index.ts`). Der Patient ist die erste Domäne.
  - Completion criteria: Die Patienten-Domäne ist nach diesem Aufbau
    umgesetzt; Plugins nutzen sie nur über die öffentliche API des Core; ein
    Patient lässt sich wie in `src_old` per PIZ in der URL öffnen.
  - Summary: Der Kern bekommt einen festen Platz für Daten, die mehrere
    Plugins teilen. Als Erstes kommt der Patient dorthin; welche
    Patientendaten das genau sind, klärt ein eigener Task.

- `TASK-001` **Patienten-Domäne klären und spezifizieren**
  - Type: Task.
  - Parent: `STORY-006`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Festlegen, welche Patientendaten der Core hält, wie sie geladen
    werden und wie Plugins den aktuellen Patienten auswählen und lesen; das
    Ergebnis ist die Spec von `STORY-006`.
  - Completion criteria: Die Spec von `STORY-006` liegt vor und ist vom
    Projektverantwortlichen freigegeben.
  - Summary: Klärt, wie der Patient im Kern aussehen soll, bevor er
    umgesetzt wird.
