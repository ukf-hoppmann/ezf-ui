# TASK-123 — Patientenübersicht: Zeilenaktionen über Slot (Doppelklick öffnet Prozesse)

## State

- Goal/Status: Entwurf abgestimmt, Spec aktuell; als Story mit drei Teilaufgaben angelegt.
- Next step: NEW-core-action-slots planen und umsetzen.
- Open:
  - Keine.
- Decided:
  - Ziel ist die Patientenübersicht (Plugin `patient`); die Prozessübersicht hat den Doppelklick schon (2026-12-07)
  - Slot `patient.row-actions` statt eines Setters für Callbacks in `index.ts` (2026-12-07)
  - Beitrag ist ein Ziel einer Navigation (Seite plus Parameter der Ansicht), kein Callback; `patient` baut den Link mit der PIZ (2026-12-07)
  - Jede Aktion als Icon; die erste mit `primary` auch per Doppelklick; erste gewinnt (2026-12-07)
  - Bearbeiten-Stift wird ebenfalls eine Aktion im Slot (2026-12-07)
  - Aus der Aufgabe wird eine Story mit drei Teilaufgaben (core, patient, process-manager) (2026-12-07)
- References: Spec TASK-123_spec.md; NEW-core-action-slots, NEW-patient-row-actions, NEW-pm-open-processes-action

State confirmed after entry 2026-12-07 — Zuschnitt und Mechanismus (db40f58fee13)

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
- TASK-123 wird zur Story mit Teilaufgaben für core, patient und
  process-manager umgeschrieben.

### Open

- Keine.
