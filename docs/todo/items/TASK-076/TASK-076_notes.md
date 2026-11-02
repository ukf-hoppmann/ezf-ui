# TASK-076 — Auswahlfelder: natives Select und MUI-Menü in der App vergleichen und entscheiden

## State

- Goal/Status: Abgeschlossen; Auswahl- und Ja/Nein-Felder bleiben native Selects (2026-11-02).
- Next step: Keiner.
- Open: Keine.
- Decided:
  - Es bleibt beim nativen Select in `ChoiceField`, nichts wird umgebaut (2026-11-02)
  - Der Owner hat nur das native Select in der App getestet und braucht keinen Vergleich mit dem MUI-Menü (2026-11-02)
- References: TASK-065, STORY-013; `src/plugins/process-manager/ChoiceField.tsx`

State confirmed after entry 2026-11-02 — Abschluss (a1bbd787e9a1)

## 2026-11-02 — Entscheidung: natives Select bleibt

### Discussed

- Der Task fragte, ob die Auswahl- und Ja/Nein-Felder des `FormView` als native Selects (wie das Geschlecht in `PatientForm`) oder als MUI-Menü gebaut werden. Gebaut ist das native Select in `ChoiceField` (TASK-065).
- Für das native Select: das geschlossene Feld passt optisch zu den übrigen Feldern, es ist einfacher per Test-ID und Selenium zu bedienen (STORY-012) und braucht keinen Umbau. Dagegen: die aufgeklappte Liste kommt vom Browser und Betriebssystem und kann optisch abweichen.
- Für das MUI-Menü: einheitliches Aussehen auch aufgeklappt. Dagegen: schwerer per Test-ID und Selenium zu bedienen, Umbau von `ChoiceField`, Tests und Test-IDs der Menüeinträge.

### Decided

- 2026-11-02: Der Owner will das aktuelle native Select so lassen. Nichts ist umzubauen (Kriterium 3); die Begründung steht oben.

### Open

- Der Owner hat nicht gesagt, ob er beide Varianten in der App in Hell und Dunkel nebeneinander gesehen hat (Kriterium 1). Der Abschluss steht deshalb beim Owner.

## 2026-11-02 — Abschluss

### Discussed

- Offene Frage zu Kriterium 1: Der Owner hat nur die native Variante getestet und das MUI-Menü nicht gesehen. Ein Umbau zum Ansehen wurde angeboten (drei Änderungen in `ChoiceField`, ob `displayEmpty` nötig ist, wurde nicht geprüft) und abgelehnt.

### Decided

- 2026-11-02: Kein Umbau, kein Vergleich; das native Select bleibt. Der Owner bestätigt den Abschluss des Tasks.
- Offen vom 2026-11-02 (Entscheidung: natives Select bleibt) geklärt: der Vergleich in der App entfällt auf Wunsch des Owners.
