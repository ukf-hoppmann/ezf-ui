# STORY-033 — Patientenübersicht: Zeilenaktionen über Slot (Doppelklick öffnet Prozesse)

## State

- Goal/Status: Abgeschlossen; Story und TASK-133 bis TASK-135 vom Owner bestätigt, released mit 2.0.2 und 2.0.3.
- Next step: Keiner; Selenium-Ablauf folgt unter STORY-012, Menü „⋮“ für viele Aktionen ist offen (TASK-134).
- Open:
  - Keine.
- Decided:
  - Ziel ist die Patientenübersicht (Plugin `patient`); die Prozessübersicht hat den Doppelklick schon (2026-12-07)
  - Slot `patient.row-actions` statt eines Setters für Callbacks in `index.ts` (2026-12-07)
  - Beitrag ist ein Ziel einer Navigation (Seite plus Parameter der Ansicht), kein Callback; `patient` baut den Link mit der PIZ (2026-12-07)
  - Jede Aktion als Icon; die erste mit `primary` auch per Doppelklick; erste gewinnt (2026-12-07)
  - Bearbeiten-Stift wird ebenfalls eine Aktion im Slot (2026-12-07)
  - Aus der Aufgabe wird eine Story mit drei Teilaufgaben (core, patient, process-manager) (2026-12-07)
  - Aktionsbeiträge in eigenem Feld, nicht in `contributions` (2026-12-07)
  - Fehlerhafter Aktionsbeitrag macht das Plugin `failed`, wie bei Seitenleisten (2026-12-07)
  - `core` prüft nur allgemeine Felder; Zusatzfelder typisiert und prüft der Slot-Besitzer (2026-12-07)
  - Testkennung je Aktion ersetzt `editButton` (2026-12-07)
  - Aktionen gelten für jede Zeile, keine Bedingung je Zeile (2026-12-07)
  - Doppelklick bei ungespeicherten Stammdaten: hinnehmen, Test prüft eine einzige Rückfrage (2026-12-07)
  - Parameter der Ansicht im Link baut `core` (`useViewLink` erweitert), in TASK-133 (2026-12-07)
  - TASK-135 testet mit Vitest; Selenium-Ablauf als Folgeaufgabe unter STORY-012 (2026-12-07)
  - Tooltip „In Prozessen öffnen“ / „Open in processes“ / „Ouvrir dans les processus“ (2026-12-07)
  - Umsetzung in neuen Sessions mit Sonnet, eine je Teilaufgabe, nacheinander (2026-12-07)
- References: Spec STORY-033_spec.md; TASK-133, TASK-134, TASK-135

State confirmed after entry 2026-12-07 — Bestätigung (0bb6b721052d)

## 2026-12-07 — Zuschnitt und Mechanismus

### Discussed

- Wunsch des Owners: In der Patientenübersicht öffnet ein Doppelklick den
  Patienten unter „Prozesse“, wie in der alten Version. `patient` ist ein
  Wurzel-Plugin und kennt `process-manager` nicht (Regel plugins 4.1); eine
  feste Verknüpfung soll später austauschbar sein.
- Bestand: Die geteilte Tabelle hat `onRowDoubleClick` und `renderCell`
  (Icon-Spalten) schon. Die Prozessübersicht (`OverviewTable`) öffnet per
  Doppelklick bereits die Prozesse; der alte Text der Aufgabe war insoweit
  erledigt. Die Lücke ist die Patientenübersicht.
- Idee des Owners: Tabelle bekommt Callbacks per Props (Icon oder
  Doppelklick); `patient` bietet in `index.ts` eine Möglichkeit, sie zu
  setzen.
  - Pro: einfach, austauschbar.
  - Contra: Registrierung als Seiteneffekt widerspricht Regel plugins 1.2;
    globaler veränderbarer Zustand; Ladereihenfolge bei verzögert geladenen
    Plugins unklar; Aktivierung von Plugin/Feature müsste selbst behandelt
    werden.
- Empfehlung: Slot nach Regel plugins 2.1. `patient` bietet
  `patient.row-actions` an, `process-manager` trägt in seiner Definition bei,
  `core` prüft und filtert nach aktiven Plugins und Features.
- Callback oder Ziel: Ein Ziel (Seite plus Parameter) passt zu Regel 2.5
  (URL ist die Wahrheit), ist reine Daten, testbar, und das Icon kann ein
  echter Link sein. Freie Callbacks später als Erweiterung möglich.
- Bearbeiten-Stift bleibt auf derselben Seite und setzt `?edit=1`: Das Ziel
  muss daher Parameter der Ansicht tragen können.

### Decided

- Slot `patient.row-actions` mit Zielen statt Callbacks (Owner bestätigt
  das Verständnis: URL wird gebaut, als Doppelklick über `primary` oder nur
  als Icon).
- Mehrere `primary`-Aktionen: die erste gewinnt.
- Bearbeiten-Stift wird ebenfalls angepasst und läuft über den Slot.
- TASK-123 (jetzt STORY-033) wird zur Story mit Teilaufgaben für core, patient und
  process-manager umgeschrieben.

### Open

- Keine.

## 2026-12-07 — Offene Punkte der Teilaufgaben

### Discussed

- Themenplan: Punkte, die vor der Planung von TASK-133 bis TASK-135 zu
  klären sind. Entscheidungen werden in der jeweiligen Teilaufgabe
  festgehalten, hier nur verwiesen.
- TASK-133, Ort der Beiträge: als neue Variante in `contributions` oder in
  einem eigenen Feld (z. B. `actionSlots` und `actions`).
  `contributions` ist heute Navigation (Name ist Teil der URL, Seite,
  Layout); eine Mischung erschwert Prüfung und Typen. Empfehlung: eigenes
  Feld.
- TASK-133, Fehlerfall: Ein Beitrag in einen unbekannten Slot oder ohne den
  Besitzer in `requires` macht das Plugin `failed` (wie bei Seitenleisten,
  einheitlich, fällt sofort auf) oder nur der Beitrag fällt weg (Rest des
  Plugins läuft, Meldung als Banner). Empfehlung: `failed`, einheitlich mit
  Seitenleisten.
- TASK-133, Zusatzfelder: `core` prüft nur die allgemeinen Felder; den Typ
  der übrigen Felder (`target`, `viewParams`, `primary`) exportiert der
  Besitzer des Slots, und er prüft sie bei der Verwendung (ungültige
  Beiträge ignorieren und protokollieren). Empfehlung: so.
- TASK-133, Parameter der Ansicht: `useViewLink`/`ViewTarget` können sie
  nicht setzen; der Bearbeiten-Stift braucht `edit=1`. Empfehlung: in
  TASK-133, weil es `core` ist.
- TASK-134, Testkennung: `patientTestIds.editButton` wird durch eine
  Kennung je Aktion ersetzt, z. B. `patient.row-action.<owner>.<name>.<piz>`;
  bestehende Tests werden angepasst. Empfehlung: ersetzen.
- TASK-134, Bedingung je Zeile: Aktionen gelten für jede Zeile; eine
  Bedingung (z. B. nur Patienten mit Prozessen) braucht Daten des
  Beitragenden. Empfehlung: jetzt nicht.
- TASK-134, Doppelklick bei ungespeicherten Stammdaten: Ein Doppelklick
  besteht aus zwei Klicks; der erste wählt einen anderen Patienten und
  `core` fragt wegen ungespeicherter Änderungen. Danach folgt die
  Navigation des Doppelklicks. Empfehlung: hinnehmen und im Test prüfen,
  dass es bei einer Rückfrage bleibt.
- Geprüft, kein offener Punkt: Navigation über Links wird vom
  Schutz für ungespeicherte Änderungen erfasst (`UnsavedChangesGuard` nutzt
  `useBlocker`), der Bearbeiten-Stift als Link verliert ihn also nicht.

### Decided

- Noch nichts.

### Open

- Die sieben Punkte oben (Kopf, `Open`).

## 2026-12-07 — Entscheidungen zu den offenen Punkten

### Discussed

- Owner bat um eine weniger technische Darstellung der sieben Punkte.

### Decided

- Open vom 2026-12-07 (Punkte 1–3, 5–7) entschieden wie empfohlen:
  eigenes Feld für Aktionen; fehlerhafter Beitrag macht das Plugin
  `failed`; `core` prüft nur allgemeine Felder, der Slot-Besitzer den Rest;
  allgemeine Testkennung je Aktion ersetzt `editButton`; keine Bedingung je
  Zeile; Doppelklick bei ungespeicherten Stammdaten hinnehmen, im Test genau
  eine Rückfrage. Betrifft TASK-133 (1–3) und TASK-134 (5–7).

### Open

- Punkt 4 (Zusatz für die Ansicht im Link) will der Owner genauer klären.

## 2026-12-07 — Parameter der Ansicht im Link

### Discussed

- Problem: Der Linkbau von `core` (`useViewLink`) wechselt die Seite und
  nimmt Kontextparameter (`piz`) mit, lässt aber Parameter der Ansicht
  (z. B. `edit=1`) bewusst weg. Der Bearbeiten-Stift braucht „gleiche Seite
  plus `edit=1`“.
- Option A: `core` erweitert den Linkbau um Parameter der Ansicht.
  Pro: allgemein, auch für spätere Aktionen wie „Prozesse öffnen und
  Prozess X zeigen“. Contra: etwas mehr Umfang in `core`.
- Option B: `patient` hängt den Zusatz selbst an. Pro: `core` bleibt
  unverändert, TASK-133 kleiner. Contra: nur für die Patiententabelle; an
  anderer Stelle würde es nachgebaut.
- Empfehlung: A.

### Decided

- Open vom 2026-12-07 (Punkt 4) entschieden: Option A, in TASK-133. Grund:
  Seiten über die Adresse in einem Zustand zu öffnen ist ein allgemeines
  Bedürfnis; so baut nicht jedes Modul eine eigene Lösung.
- Option B verworfen: wäre nur für die Patiententabelle nutzbar.

### Open

- Keine.

## 2026-12-07 — Prüfung auf Umsetzbarkeit

### Discussed

- Owner fragte, ob für TASK-133 bis TASK-135 alles geklärt ist.
- Geprüft und unkritisch: Reihenfolge der Aktionen ist fest (erst die des
  Besitzers, dann andere Plugins nach Id, wie bei Seitenleisten);
  `PatientTable` wird nur auf der Patientenseite verwendet, Aktionen tauchen
  also nirgends sonst auf; Bearbeiten-Stift als Link verhält sich bei
  ungespeicherten Änderungen wie heute.
- Offen: Selenium ist noch nicht eingerichtet (STORY-012 offen). TASK-135
  verlangt einen Selenium-Test. Bisheriges Muster (TASK-051 bis TASK-053):
  jetzt mit Vitest im Zusammenspiel der Plugins testen, den Selenium-Ablauf
  als eigene Aufgabe unter STORY-012 nachziehen. Alternative: TASK-135 von
  STORY-012 abhängig machen (blockiert die Lieferung). Empfehlung: Muster
  beibehalten.

### Decided

- Noch nichts.

### Open

- Umgang mit dem Selenium-Test von TASK-135.

## 2026-12-07 — Selenium, Texte und Umsetzung

### Decided

- Open vom 2026-12-07 (Selenium) entschieden: TASK-135 prüft mit Vitest im
  Zusammenspiel der Plugins; der Selenium-Ablauf wird als Folgeaufgabe
  `TASK-136` unter STORY-012 angelegt (Muster wie TASK-051
  bis TASK-053). Abschlusskriterium 3 von TASK-135 angepasst.
- Tooltip-Texte: „In Prozessen öffnen“, „Open in processes“, „Ouvrir dans
  les processus“.
- Owner: Teilaufgaben planen und in neuen Sessions mit Sonnet umsetzen.
  Wegen der Abhängigkeiten nacheinander, je eine Session.

### Open

- Keine.

## 2026-12-07 — Umsetzung abgeschlossen

### Discussed

- TASK-133 (ec9e92d, fec915d), TASK-134 (b2ab06c, 1b02270, ab68d89,
  9628078) und TASK-135 (46511b6, 83524f7) in je einer Session umgesetzt
  und auf `development` gepusht. Abweichungen stehen in den Notizen der
  Teilaufgaben.
- Nachprüfung auf 749d687: `tsc -b` und `eslint .` ohne Fehler,
  `vitest run` 2763 Tests grün (16 übersprungen). `vite build` nur von der
  Session gemeldet, hier nicht gelaufen. Kein Test im echten Browser
  (Selenium folgt unter STORY-012).
- Abschlusskriterien der Story: 1. Aktions-Slots in `core` (TASK-133);
  2. Slot und Aktionsspalte, Stift als Aktion (TASK-134); 3. Doppelklick
  auf erste `primary`-Aktion, sonst nur Auswahl (TASK-134); 4. „In
  Prozessen öffnen“ mit Feature `processes` (TASK-135,
  `patientRowActions.test.tsx`); 5. Tests und Doku je Teilaufgabe. Alle
  erfüllt.

### Decided

- Story auf `Awaiting confirmation` gesetzt.

### Open

- Bestätigung durch den Owner.

## 2026-12-07 — Bestätigung

### Decided

- Owner hat STORY-033 und TASK-133 bis TASK-135 bestätigt; alle auf
  `Completed` gesetzt und archiviert.
- Open vom 2026-12-07 (Bestätigung) erledigt.

### Open

- Keine.
