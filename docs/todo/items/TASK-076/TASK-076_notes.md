# TASK-076 — Auswahlfelder: natives Select und MUI-Menü in der App vergleichen und entscheiden

## State

- Goal/Status: Auswahl- und Ja/Nein-Felder bleiben native Selects; Entscheidung des Owners liegt vor, wartet auf Bestätigung des Abschlusses (2026-11-02).
- Next step: Owner bestätigt den Abschluss; danach wird der Task archiviert.
- Open:
  - Ob der Owner beide Varianten in der laufenden App (Hell und Dunkel) gesehen hat, ist nicht festgehalten (2026-11-02)
- Decided:
  - Es bleibt beim nativen Select in `ChoiceField`, nichts wird umgebaut (2026-11-02)
- References: TASK-065, STORY-013; `src/plugins/process-manager/ChoiceField.tsx`

State confirmed after entry 2026-11-02 — Entscheidung: natives Select bleibt (37aba41131ba)

## 2026-11-02 — Entscheidung: natives Select bleibt

### Discussed

- Der Task fragte, ob die Auswahl- und Ja/Nein-Felder des `FormView` als native Selects (wie das Geschlecht in `PatientForm`) oder als MUI-Menü gebaut werden. Gebaut ist das native Select in `ChoiceField` (TASK-065).
- Für das native Select: das geschlossene Feld passt optisch zu den übrigen Feldern, es ist einfacher per Test-ID und Selenium zu bedienen (STORY-012) und braucht keinen Umbau. Dagegen: die aufgeklappte Liste kommt vom Browser und Betriebssystem und kann optisch abweichen.
- Für das MUI-Menü: einheitliches Aussehen auch aufgeklappt. Dagegen: schwerer per Test-ID und Selenium zu bedienen, Umbau von `ChoiceField`, Tests und Test-IDs der Menüeinträge.

### Decided

- 2026-11-02: Der Owner will das aktuelle native Select so lassen. Nichts ist umzubauen (Kriterium 3); die Begründung steht oben.

### Open

- Der Owner hat nicht gesagt, ob er beide Varianten in der App in Hell und Dunkel nebeneinander gesehen hat (Kriterium 1). Der Abschluss steht deshalb beim Owner.
