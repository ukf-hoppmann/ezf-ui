# TASK-107 — Gemeinsames Aussehen der Bäume in `src/shared`

Stand: 2026-11-04. Entscheidung: Notizen von `TASK-099` (Baum der
Detailansicht wiederverwenden?). Task von `STORY-022`, vor `TASK-105`.

## 1. Ziel

Beide Bäume sehen gleich aus und teilen dafür einen Baustein; Daten und
Logik bleiben getrennt. Kein konfigurierbarer Baum für beide (verworfen:
spart wenig, die öffentliche API des ProcessManagers würde um Bedürfnisse
des Builders wachsen, Änderungen an einem Baum gefährden den anderen).

## 2. Ausgangslage

- `src/plugins/process-manager/ProcessTreeView.tsx`: `SimpleTreeView` von MUI,
  `treeStyle` (Führungslinie je Ebene, gewählte Zeile in Primärfarbe mit
  Balken links, Hover der gewählten Zeile, Symbol der gewählten Zeile in
  Primärfarbe), `RowLabel` (Symbol, Text, rechts Punkt „ungespeichert“ oder
  Zähler).
- `src/plugins/process-manager/TreeText.tsx`: `RowText`, schneidet lange Namen
  mit „…“ ab und legt beim Darüberfahren den ganzen Namen darüber
  (`TASK-079`); Test-ID `processManagerTestIds.treeNameExpanded`.
- `src/plugins/process-builder/FormTree.tsx`: Kopie von `treeStyle` plus
  Stil für das Ablageziel (`[data-drop-target]`); `Row` mit Griff, Symbol und
  `Typography noWrap` mit `title`.

## 3. Umsetzung

- Neu in `src/shared` (z. B. `src/shared/tree/`), exportiert über
  `src/shared/index.ts`:
  - Stil des Baums (Funktion des Themes) mit allem, was beide heute gleich
    haben; Erweiterung je Baum möglich (Builder ergänzt sein Ablageziel).
  - Zeile: optional Element links (Griff), Symbol, Text, optional Element
    rechts (Punkt, Zähler); Stil des Texts von außen.
  - Zeilentext wie `RowText`; die Test-ID des aufgeklappten Namens kommt
    als Prop, `src/shared` kennt keine Test-IDs der Plugins.
- `src/shared` importiert nur Drittbibliotheken (Architekturregel), kein
  Store, kein Backend, kein Wissen über Prozesse oder Vorlagen.
- `ProcessTreeView` und `FormTree` nutzen die Bausteine; `TreeText.tsx` im
  ProcessManager entfällt oder wird zum dünnen Aufruf.

## 4. Nicht anfassen

- Daten, Auswahl, Auf- und Zuklappen, Ziehen und Ablegen beider Bäume.
- Öffentliche API von `process-manager` (bleibt wie sie ist).
- Layout der Seite (`TASK-104` bis `TASK-106`).

## 5. Test

- Refactoring für die Detailansicht: bestehende Tests vorher und nachher grün,
  unverändert.
- Builder: langer Name zeigt beim Darüberfahren den ganzen Text (wie
  Detailansicht); Test ergänzen.

## 6. Abnahme

Wie die Abschlusskriterien des Tasks; dazu Sichtprüfung beider Bäume in
Hell und Dunkel.
