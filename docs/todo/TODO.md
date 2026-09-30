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

- `STORY-003` **Plugin-Registry und Aktivierung per Config**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-28.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`, `TASK-002`, `STORY-007`.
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
    Plugin zeigt Texte aus seinen eigenen i18n-Ressourcen; die ESLint-Regel
    `architecture/boundaries` erlaubt Imports in ein Plugin, das in
    `requires` der Plugin-Definition steht, und meldet alle anderen
    Plugin-zu-Plugin-Imports.
  - Summary: Der Kern kann Plugins anhand einer Konfiguration ein- und
    ausschalten und prüft diese Konfiguration beim Start.
  - Notes: `items/STORY-003/STORY-003_notes.md`.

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
  - Notes: `items/STORY-004/STORY-004_notes.md`.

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
  - Summary: Store, API-Anbindung und Anmeldung werden in den Core gebracht.
  - Notes: `items/STORY-005/STORY-005_notes.md`.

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

- `STORY-007` **Logging im Core**
  - Type: Story.
  - Parent: `EPIC-001`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `STORY-001`.
  - Goal: Der Core bietet eine einheitliche Logging-Schnittstelle für Core
    und Plugins. Jeder Eintrag trägt Level und Herkunft (`core` oder
    Plugin-ID); die Ausgabe ist austauschbar (jetzt Konsole, später z. B.
    Backend). Fehler aus Start, Config und Plugin-Aktivierung laufen
    darüber.
  - Completion criteria: Core und Plugins loggen über dieselbe Schnittstelle
    mit Level und Herkunft; das Mindest-Level ist einstellbar; die Ausgabe
    ist über eine Schnittstelle austauschbar und in Tests prüfbar;
    unbehandelte Fehler (auch abgelehnte Promises und Render-Fehler) werden
    erfasst; festgelegt ist, welche Daten nicht ins Log dürfen.
  - Summary: Meldungen und Fehler von Core und Plugins werden einheitlich
    protokolliert, damit man Fehler schnell findet.
  - Notes: `items/STORY-007/STORY-007_notes.md`.

- `TASK-003` **Konzept Plugin-Registry klären und spezifizieren**
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Awaiting confirmation.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Die offenen Fragen zur Plugin-Registry sind mit dem
    Projektverantwortlichen geklärt und in den Specs der umsetzenden Tasks
    festgehalten: Erkennung der Plugins, Manifest und leichte Definition,
    Form der Config, Status je Plugin und Fehlerverhalten, Ort und Zugriff
    auf die Registry, Anbindung an das Logging.
  - Completion criteria: Die Specs `TASK-004_spec.md`, `TASK-005_spec.md`
    und `TASK-006_spec.md` beschreiben alle genannten Punkte ohne offene
    Entscheidung; der Projektverantwortliche hat sie freigegeben.
  - Summary: Vor der Umsetzung wird gemeinsam festgelegt, wie die
    Plugin-Registry aufgebaut ist.
  - Notes: `items/TASK-003/TASK-003_notes.md`.

- `TASK-004` **App-Config laden und prüfen**
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-003`, `STORY-007`.
  - Goal: Der Core lädt beim Start die App-Config über eine austauschbare
    Quelle (jetzt `public/config.json`) und prüft sie per JSON-Schema; eine
    ungültige Config stoppt den Start mit einer klaren Meldung.
  - Completion criteria: Eine fehlende, nicht lesbare oder schemawidrige
    `config.json` führt zu einer Fehlerseite, die Ort und Grund nennt; eine
    gültige Config wird geladen; die Quelle ist eine Schnittstelle mit einer
    Implementierung und in Tests durch eine Fake-Quelle ersetzbar.
  - Summary: Die App liest beim Start ihre Konfiguration und lehnt eine
    fehlerhafte mit verständlicher Meldung ab.
  - Notes: `items/TASK-004/TASK-004_notes.md`.
  - Spec: `items/TASK-004/TASK-004_spec.md`.

- `TASK-005` **Plugins erkennen, aktivieren und laden**
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-004`, `STORY-007`.
  - Goal: Die App erkennt die Plugins per Ordner-Scan, der Core löst
    `requires` auf, aktiviert Plugins in topologischer Reihenfolge, lädt nur
    aktive per dynamischem Import, bindet ihre i18n-Ressourcen ein und
    liefert einen Status je Plugin.
  - Completion criteria: Ein Beispiel-Plugin ohne Fachlogik lässt sich per
    Config an- und abschalten; eine unbekannte Plugin-ID in der Config wird
    als Fehler abgelehnt; ein Plugin mit inaktivem oder fehlgeschlagenem
    `requires` bleibt inaktiv; der Code inaktiver Plugins wird nicht
    geladen; ein fehlgeschlagenes Plugin macht alle abhängigen inaktiv, die
    App startet trotzdem; ein aktives Plugin zeigt Texte aus seinen eigenen
    i18n-Ressourcen; der Status jedes Plugins ist über die öffentliche API
    des Core abrufbar.
  - Summary: Plugins werden automatisch gefunden und je nach Konfiguration
    und Abhängigkeiten ein- oder ausgeschaltet.
  - Notes: `items/TASK-005/TASK-005_notes.md`.
  - Spec: `items/TASK-005/TASK-005_spec.md`.

- `TASK-006` **ESLint-Regel: Plugin-Imports über requires erlauben**
  - Type: Task.
  - Parent: `STORY-003`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-29.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: `TASK-003`, `STORY-007`.
  - Goal: Die ESLint-Regel `architecture/boundaries` erlaubt Imports in ein
    Plugin, das der importierende Plugin in `requires` angibt, und meldet
    alle anderen Plugin-zu-Plugin-Imports.
  - Completion criteria: Ein Import in die öffentliche API eines Plugins aus
    `requires` wird nicht gemeldet; Imports in Plugins außerhalb von
    `requires` und Deep-Imports werden gemeldet; die Tests der Regel decken
    beide Fälle ab; der Hinweis bei Regel 1 in `architecture.md` ist nach
    Freigabe angepasst.
  - Summary: Die automatische Architekturprüfung erlaubt Abhängigkeiten
    zwischen Plugins nur, wenn sie deklariert sind.
  - Notes: `items/TASK-006/TASK-006_notes.md`.
  - Spec: `items/TASK-006/TASK-006_spec.md`.

- `TASK-007` **Dialoge (Modals) als Hook im Core**
  - Type: Task.
  - Parent: `STORY-007`.
  - Required for parent: Yes.
  - Status: Open.
  - Created: 2026-09-30.
  - Area: Core.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: Der Core stellt Hinweis- und Bestätigungsdialoge über einen Hook
    `useModals()` bereit, den Core und Plugins nutzen. Übernommen und
    bereinigt aus `src_old/Views/Basics/RootLayout/Modals/`: Hinweis mit
    Schweregrad, Nutzertext und aufklappbaren technischen Details;
    Bestätigung mit Ja/Nein als Promise; Bestätigung mit eigenem Inhalt, der
    Daten zurückgibt. Die Dialoge sind zugleich die Fehleranzeige für
    Nutzer.
  - Completion criteria: `useModals()` ist über die öffentliche API des Core
    nutzbar und meldet einen klaren Fehler außerhalb des Providers; ein
    Hinweis zeigt Schweregrad, Titel, Nutzertext, Zeitpunkt und zugeklappte
    Details; eine Bestätigung liefert `true` nur bei Bestätigen, sonst
    `false`; eine Bestätigung mit eigenem Inhalt liefert Auswahl und die
    zuletzt eingegebenen Daten; alle Texte kommen über i18n (de, en, fr);
    alle bedienbaren Elemente tragen Test-IDs (Regel 7); die Altlasten aus
    den Notizen sind entschieden und umgesetzt.
  - Summary: Core und Plugins können einheitlich Meldungen und Rückfragen an
    den Nutzer anzeigen.
  - Notes: `items/TASK-007/TASK-007_notes.md`.
