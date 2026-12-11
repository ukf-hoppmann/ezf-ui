# NEW-formfeld-aus-formular — Formular-Feld „Form“ nur aus dem Formular anzeigen

## State

- Goal/Status: Ursache geklärt, Grundsatz entschieden, Spec steht; noch nicht begonnen (2026-12-11)
- Next step: Umsetzung planen und dem Owner vorlegen (2026-12-11)
- Open:
  - keine
- Decided:
  - Formular und Baum sind unabhängige UI-Teile mit eigenen Abfragen; jeder zeigt nur, was seine Abfrage liefert, und leitet nichts aus dem anderen ab (2026-12-11)
  - Das Form-Feld zeigt Name, Anzahl und Knopf allein aus dem Feld im Formular; Anzahl aus `child_forms` (fehlt/`null` = 0, sonst Länge) (2026-12-11)
  - Fehlt einem Teil etwas, liefert das Backend es nach; für den Baum siehe NEW-baum-leere-formfelder (2026-12-11)
  - Das Formular darüber wird nach dem Speichern eines neuen Untereintrags neu geladen (2026-12-11)
  - Kopieren übernimmt Untereinträge weiterhin bewusst nicht (2026-12-11)
- References: Spec NEW-formfeld-aus-formular_spec.md; STORY-014; NEW-baum-leere-formfelder

State confirmed after entry 2026-12-11 — Form-Feld verschwindet ohne Einträge (a32e7a71ab6b)

## 2026-12-11 — Form-Feld verschwindet ohne Einträge

### Discussed

- Meldung des Owners: Beim Kopieren oder Neuanlegen eines Eintrags von „Aliquots“ fehlt im Formular das innere Form-Feld „Passage Form“, im Baum der Ordner.
- Ursache im Code: `SubformField` sucht sein Feld im Baum-Knoten (`node.form_fields`) und zeigt nichts, wenn es dort fehlt. Ein vorläufiger Eintrag (`newProvisionalEntry`) bekommt keine `form_fields`.
- Owner: Auch nach dem Speichern fehlt das Feld. Seine Antwort von `getTreeByProcessValueId` zeigt: Das Backend lässt Form-Felder ohne Einträge im Baum ganz weg (kein `form_fields`, nicht `child_forms: null`). Dasselbe gilt für das Hauptformular: Ein neuer Prozess zeigt „Aliquots · 0“ (der Baum kommt aus der Vorlage, `getTreeByProcessId`), nach dem Speichern fehlen Ordner und Feld.
- Owner-Antworten von `getFormById` (vor und nach dem Speichern): Das Form-Feld bringt `field_label`, `field_type: form`, `field_order`, `child_form_id` und `field_options` mit; `child_forms` fehlt ohne Einträge. Laut aufgezeichneten Daten (`tests/fixtures/backend/06-prozess-rekursiv.json`) kommt es mit Einträgen als Liste mit deren IDs. Damit sind alle Angaben zum Anzeigen im Formular vorhanden.
- Optionen für leere Ordner im Baum: A) UI ergänzt aus der Vorlage, B) Backend liefert leere Form-Felder immer mit.
- Kopieren: `copyOfEntryForm` lässt Untereinträge bewusst weg.

### Decided

- Grundsatz des Owners: Es wird gerendert, was da ist, nichts wird anderswo abgeleitet. Formular und Baum sind unabhängige UI-Elemente mit eigenen APIs; was einem fehlt, liefert das Backend.
- Das Formular wird komplett aus dem Formular aufgebaut, das Form-Feld eingeschlossen. Der Baum dient nur der Navigation.
- Weg B für den Baum (Backend); Weg A ist verworfen, weil er den Baum aus der Vorlage ableiten würde. Eigener Eintrag NEW-baum-leere-formfelder unter EPIC-005.
- Bei vorläufigen, ungespeicherten Einträgen zeigt der Baum keinen Unterordner; nach dem Speichern den Ordner mit 0 bzw. mit seinen Einträgen.
- Untereinträge werden beim Kopieren nicht mitkopiert (unverändert).

### Open

- keine
