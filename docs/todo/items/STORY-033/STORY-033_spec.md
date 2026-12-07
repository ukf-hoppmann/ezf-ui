# STORY-033 — Spezifikation: Zeilenaktionen über Slot

## Was und warum

In der Patientenübersicht (Plugin `patient`, Seite `PatientsPage`) soll ein
Doppelklick auf eine Zeile den Patienten unter „Prozesse“ öffnen, wie in der
alten Anwendung. `patient` hat keine Abhängigkeiten und darf
`process-manager` nicht kennen (Architektur plugins 4.1). Deshalb bietet
`patient` einen Slot an, in den andere Plugins Aktionen für eine Zeile
eintragen (Architektur plugins 2.1). So ist das Ziel des Doppelklicks später
austauschbar, ohne `patient` zu ändern.

## Begriffe

- **Aktions-Slot:** ein Slot `<owner-id>.<name>`, den ein Plugin in seiner
  Definition anbietet und in den Plugins, die den Besitzer in `requires`
  haben, Aktionen beitragen. Er erzeugt keine Route und keinen Eintrag in der
  Navigation (Unterschied zu `core.main` und den Seitenleisten).
- **Zeilenaktion:** ein Beitrag in `patient.row-actions`.

## Teil 1: `core` (TASK-133)

- `PluginDefinition` bekommt:
  - eine Liste der angebotenen Aktions-Slots (Name ohne Präfix; der volle
    Name ist `<plugin-id>.<name>`),
  - Aktionsbeiträge in einem eigenen Feld (nicht in `contributions`, das
    der Navigation vorbehalten bleibt).
- Ein Aktionsbeitrag hat mindestens: `slot`, `name` (kebab-case, eindeutig je
  Besitzer und Slot), `title` (Schlüssel im Namensraum des Beitragenden),
  `icon`, optional `feature`. Weitere Felder gibt der Besitzer des Slots vor;
  `core` prüft nur die allgemeinen Felder und reicht den Rest durch. Den Typ
  der übrigen Felder exportiert der Besitzer aus seinem `index.ts`; er prüft
  sie bei der Verwendung und ignoriert ungültige Beiträge mit einem
  Log-Eintrag.
- Prüfung: Beitrag in einen Slot, den niemand anbietet, oder von einem
  Plugin, das den Besitzer nicht in `requires` hat → Plugin `failed`, wie
  bei Seitenleisten.
- Filter: Beiträge inaktiver Plugins und inaktiver Features fehlen (wie bei
  Navigationsbeiträgen, Regel plugins 1.6).
- Hook, z. B. `useSlotContributions(slot)`: liefert die Beiträge in fester
  Reihenfolge — erst die des Besitzers, dann die anderen in der Reihenfolge
  der Registrierung (wie `order.ts` für Seitenleisten). Jeder Beitrag trägt
  die Id des Beitragenden, damit der Besitzer `title` im richtigen
  Namensraum übersetzt und Testkennungen bauen kann.
- Linkbau mit Parametern der Ansicht: `useViewLink` (bzw. der Link, den
  `linkToPatient` darauf aufbaut) nimmt optional Parameter der Ansicht für
  die Zielseite an und hängt sie an; Kontextparameter werden wie bisher
  mitgenommen. Ohne Angabe bleibt das heutige Verhalten (Parameter der
  Ansicht fallen weg). `usePatientActions().linkToPatient` wird
  entsprechend erweitert oder in Teil 2 angepasst.
- Doku: `docs/development/architecture/core.md` bzw. `plugins.md`
  (Responsibilities), Schnittstellendoku von `core`.

## Teil 2: `patient` (TASK-134)

- `patient` bietet `patient.row-actions` an. Typ eines Beitrags (exportiert
  aus `src/plugins/patient/index.ts`), zusätzlich zu den allgemeinen Feldern:
  - `target`: Seite, auf die navigiert wird (`ViewTarget` von `core`); fehlt
    es, bleibt die aktuelle Seite.
  - `viewParams` (optional): Parameter der Ansicht, die gesetzt werden
    (für den Bearbeiten-Stift `edit=1`).
  - `primary` (optional, `true`): Aktion des Doppelklicks.
- Link: `patient` baut ihn aus Ziel, Parametern der Ansicht und PIZ der Zeile
  (`linkToPatient`). `useViewLink`/`ViewTarget` können heute keine
  Parameter der Ansicht setzen; `core` ergänzt das in Teil 1.
- Aktionsspalte in `PatientTable`: ein Icon je Aktion, als Link
  (Klick navigiert, mittlere Maustaste öffnet neuen Tab), mit `title` als
  Tooltip/`aria-label`. Die Spalte fehlt, wenn es keine Aktion gibt. Klicks
  auf Links zählen in der geteilten Tabelle nicht als Klick auf die Zeile
  (besteht schon).
- Testkennung je Icon: Funktion in `patientTestIds`, z. B.
  `patient.row-action.<owner-id>.<name>.<piz>` (Architektur 7.2).
- Doppelklick: erste Aktion mit `primary` in der Reihenfolge des Hooks; gibt
  es mehrere, gewinnt die erste (keine Warnung nötig). Ohne `primary`-Aktion
  wählt der Doppelklick nur aus (Verhalten wie heute: ein Doppelklick enthält
  zwei Klicks).
- Bearbeiten-Stift: `patient` trägt ihn selbst in seinen Slot ein
  (`name: "edit"`, ohne `target`, `viewParams: { edit: "1" }`, nicht
  `primary`). Die Prop `onEdit` von `PatientTable` und die eigene Spalte
  entfallen; `useCoreDataEditing` muss mit dem über die URL gesetzten
  `edit=1` weiter funktionieren (Auswahl des Patienten, Rückfrage bei
  ungespeicherten Änderungen; der Schutz greift auch bei Links, da
  `UnsavedChangesGuard` `useBlocker` nutzt). Die Testkennung
  `patientTestIds.editButton` entfällt zugunsten der Kennung je Aktion;
  Tests werden angepasst.
- Aktionen gelten für jede Zeile; eine Bedingung je Zeile gibt es nicht.
- Doppelklick auf einen anderen Patienten bei ungespeicherten Stammdaten:
  Der erste Klick löst die Rückfrage aus, danach folgt die Navigation des
  Doppelklicks. Ein Test prüft, dass genau eine Rückfrage kommt.
- Die Prop `onSelect` von `PatientTable` bleibt.
- Doku: `docs/development/interfaces/plugins/patient*.md`, Zeile in der
  Responsibilities-Tabelle von `plugins.md`.

## Teil 3: `process-manager` (TASK-135)

- Beitrag in der Definition:
  `{ slot: "patient.row-actions", name: "open-processes", title: "action.openProcesses", icon: AccountTreeIcon, feature: "processes", target: <Seite processes>, primary: true }`.
  Das Ziel ist dasselbe wie `processesPage` in `OverviewTable`.
- Texte in `locales/{de,en,fr}.json`: „In Prozessen öffnen“, „Open in
  processes“, „Ouvrir dans les processus“.
- Ist `process-manager` oder das Feature `processes` aus, fehlt die Aktion;
  der Doppelklick wählt dann nur aus.

## Tests

- Unit (Vitest): Prüfung der Aktions-Slots (unbekannter Slot, fehlendes
  `requires`), Filter nach Plugin/Feature, Reihenfolge des Hooks;
  Linkbau mit Parametern der Ansicht; `PatientTable`: Icons je Aktion,
  Doppelklick führt erste `primary`-Aktion aus, ohne `primary` nur Auswahl.
- Zusammenspiel (Vitest, `patient` und `process-manager` gemeinsam):
  Doppelklick in der Patientenübersicht öffnet die Prozesse des Patienten;
  Klick aufs Icon ebenso; Bearbeiten-Stift öffnet weiter die Stammdaten;
  ohne Feature `processes` fehlt die Aktion.
- System (Selenium): folgt in einer eigenen Aufgabe unter STORY-012, sobald
  Selenium eingerichtet ist.

## Nicht Teil davon

- Freie Callbacks als Aktion (später als weitere Variante möglich).
- Aktionen in anderen Tabellen (z. B. Prozessübersicht); der Mechanismus
  in `core` ist aber allgemein.
