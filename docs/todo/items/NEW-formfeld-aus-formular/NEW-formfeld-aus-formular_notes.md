# NEW-formfeld-aus-formular — Formular-Feld „Form“ nur aus dem Formular anzeigen

## State

- Goal/Status: Umgesetzt und geprüft (Abschnitte 1–4 des Plans), wartet auf Bestätigung des Owners (2026-12-11)
- Next step: Bestätigung durch den Owner; Backend-Umbau NEW-baum-leere-formfelder bleibt Voraussetzung für „Neuer Eintrag“ bei leeren Feldern gespeicherter Formulare (2026-12-11)
- Open:
  - keine
- Decided:
  - Formular und Baum sind unabhängige UI-Teile mit eigenen Abfragen; jeder zeigt nur, was seine Abfrage liefert, und leitet nichts aus dem anderen ab (2026-12-11)
  - Das Form-Feld zeigt Name, Anzahl und Knopf allein aus dem Feld im Formular; Anzahl aus `child_forms` (fehlt/`null` = 0, sonst Länge) (2026-12-11)
  - Fehlt einem Teil etwas, liefert das Backend es nach; für den Baum siehe NEW-baum-leere-formfelder (2026-12-11)
  - Das Formular darüber wird nach dem Speichern eines neuen Untereintrags neu geladen (2026-12-11)
  - Kopieren übernimmt Untereinträge weiterhin bewusst nicht (2026-12-11)
  - Der Baum gilt als richtig; gebaut wird für den Stand nach dem Backend-Umbau, bis dahin darf „Neuer Eintrag“ bei leeren Feldern ohne Hinweis scheitern (2026-12-11)
  - Die Anzeige des Form-Felds kommt aus dem Feld; „Neuer Eintrag“/„Eintrag öffnen“ bleiben Navigation über den Baum (`startEntry` unverändert) (2026-12-11)
- References: Spec NEW-formfeld-aus-formular_spec.md; STORY-014; NEW-baum-leere-formfelder

State confirmed after entry 2026-12-11 — Umsetzung (90e583a36154)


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

## 2026-12-11 — Umbau des Form-Felds

### Discussed

- Alle anderen Feldtypen (`InputField`, `ChoiceField`) zeigen sich schon nur aus dem Feld von `getFormById`; nur `SubformField` liest den Baum-Knoten.
- „Gespeichert oder nicht“ steht nur am Baum-Knoten (`provisional`), nicht in den Formulardaten; ein vorläufiger Eintrag hat seine künftige `form_value_id` schon im Formular.
- Ein vorläufiger Eintrag wird heute nur gefunden, wenn er im Baum hängt; fehlt der Ordner im Baum (heutiges Backend), fände die Seite ihn nicht.

### Decided

- Der Formular-Editor gibt den Zustand „gespeichert“ des geöffneten Formulars an das Form-Feld weiter (Zustand des Formulars, keine Anzeige aus dem Baum).
- Name, Anzahl, Knopf und Ziel von „Eintrag öffnen“ kommen aus dem Feld; „Neuer Eintrag“ bekommt seine Angaben vom Formular und vom Feld statt aus dem Baum.

### Open

- Wie ein vorläufiger Eintrag geöffnet wird, wenn der Baum den Ordner noch nicht hat (Vorschlag im Umsetzungsplan).

## 2026-12-11 — Neuer Eintrag ohne Ordner im Baum

### Discussed

- Vorschlag: Die Seite findet einen vorläufigen Eintrag auch in ihrer eigenen Liste, wenn der Baum den Ordner (noch) nicht hat.
- Alternative: Seite unverändert lassen; bis zum Backend-Umbau funktioniert „Neuer Eintrag“ bei leeren Feldern gespeicherter Formulare nicht.

### Decided

- Owner: Der Baum gilt als richtig. Alles wird so gebaut, dass es nach dem Backend-Umbau (NEW-baum-leere-formfelder) passt; bis dahin darf der Fehler bestehen, ohne Hinweis. Der Vorschlag ist verworfen, weil er nur eine Übergangslösung wäre und das Backend bald so weit ist.
- Folge: „Neuer Eintrag“ und „Eintrag öffnen“ bleiben Navigation über den Baum (`startEntry` unverändert, auch der Hinweis „erst speichern“). Die Weitergabe von „gespeichert“ an das Feld entfällt damit.

### Open

- keine

## 2026-12-11 — Umsetzung

### Discussed

- Umsetzung des freigegebenen Plans in vier Abschnitten, jeweils Test zuerst.
- Beim Test „Formular wird nach dem Speichern neu angefragt“ zeigte sich: Das Formular „Freeze Organoids“ hat, während der neue Untereintrag offen ist, keinen Abonnenten. Die Invalidierung entfernt dann nur den Cache; die Neuabfrage kommt, sobald der Nutzer zum Formular zurückkehrt. Das genügt (er sieht den neuen Stand) und wurde so getestet.

### Decided

- `getForm` liefert zusätzlich das Tag `Form` mit der `form_value_id` der Antwort; `persistForm` invalidiert bei `node.provisional` das Tag der `parent_form_value_id`.
- `subformFieldState(field)` in `form/provisionalEntries.ts` liefert Anzahl und `canAdd`; `canAddEntry(SubformNode)` bleibt für `startEntry`/`copyEntry`.
- `SubformField` liest den Baum nur noch für den Schlüssel des Klicks; Label, Anzahl und Knopf kommen aus dem Feld.
- Tests: `readOnlyFields.test.tsx` bekam Testdaten, bei denen das Feld selbst Optionen und Einträge trägt (Aussage unverändert); neu `organoidsForm.test.tsx` und der Block „built from the form alone“ in `newEntry.test.tsx`.

### Open

- keine
