# NEW-baum-leere-formfelder — Backend: Prozess-Baum liefert Form-Felder auch ohne Einträge

## State

- Goal/Status: Änderung am Backend beschrieben, Spec steht; Umsetzung durch das Backend-Team offen (2026-12-11)
- Next step: Im Sprint-Meeting einplanen (2026-12-11)
- Open:
  - Ob `child_forms` ohne Einträge `null` oder `[]` ist; die UI kann beides (2026-12-11)
- Decided:
  - Der Baum zeigt nur, was `getTreeByProcessValueId` liefert; die UI ergänzt keine Ordner aus der Vorlage (2026-12-11)
- References: Spec NEW-baum-leere-formfelder_spec.md; NEW-formfeld-aus-formular (Besprechung und Belege)

State confirmed after entry 2026-12-11 — Leere Form-Felder fehlen im Prozess-Baum (b49eccb6affd)

## 2026-12-11 — Leere Form-Felder fehlen im Prozess-Baum

### Discussed

- Nach dem Speichern fehlen im Baum die Ordner für Form-Felder ohne Einträge, im Hauptformular („Aliquots“) wie im Eintrag („Passage Form“). Die Antworten des Owners von `getTreeByProcessValueId` zeigen: Formulare ohne Einträge in ihren Form-Feldern kommen ganz ohne `form_fields`.
- Vor dem Speichern stimmt der Baum, weil er aus `getTreeByProcessId` (Vorlage) kommt, die alle Felder liefert.
- Optionen: A) UI ergänzt aus der Vorlage, B) Backend liefert immer mit.

### Decided

- Weg B. Grundsatz des Owners: Baum und Formular sind unabhängig, jeder zeigt nur, was seine API liefert; was fehlt, liefert das Backend. Weg A verworfen, weil die UI dann ableiten würde. Details in den Notizen von NEW-formfeld-aus-formular.

### Open

- `null` oder `[]` für `child_forms` ohne Einträge.
