# TASK-120 — Prozessbaum aus dem Endpunkt getTreeByProcessValueId laden

## State

- Goal/Status: 2026-11-10 Offen; für bestehende Prozesse vollständig geklärt, Spec aktuell.
- Next step: 2026-11-10 Umsetzung planen, flache Struktur zuerst.
- Open: 2026-11-10 keine
- Decided: 2026-11-10 Umfang nur gespeicherte Prozesse; neue Prozesse und Builder bekommen einen eigenen Endpunkt.
  2026-11-10 active kommt an Formularen, Feldern und Einträgen mit; Backend filtert vor, Client lässt active: false trotzdem weg.
  2026-11-10 field_options kommen mit active; fehlende Option gilt wie active: false.
  2026-11-10 Einträge zeigen form_label des Backends; entryLabel und Ersatz-Beschriftung entfallen.
  2026-11-10 field_order im Baum nicht nötig, Reihenfolge aus dem Array.
  2026-11-10 Reihenfolge der child_forms kommt aus dem Backend; created_at entfällt.
  2026-11-10 Client übernimmt die Namen des Backends.
  2026-11-10 process_id kommt später im Kopf der Antwort mit; daraus wird das leere Formular neuer Einträge geladen.
- References: 2026-11-10 TASK-120_spec.md, TASK-066 (bisheriges Gerippe), src/plugins/process-manager/processTree.ts, buildProcessTree.ts, treeLabels.ts, nodeFormRequest.ts, provisionalEntries.ts, api.ts (formUrl)

State confirmed after entry 2026-11-10 — active an Formularen und Optionen (f89905a5b94b)

## 2026-11-10 — Abgleich der Antwort von getTreeByProcessValueId mit dem Baum-Modell (ProcessTree)

### Discussed

- Grundlage: zwei Beispielantworten (Organoids mit verschachtelten Unterformularen, Modellvorhaben HumGen flach). Abgleich gegen processTree.ts, buildProcessTree.ts, treeLabels.ts, nodeFormRequest.ts. Es geht um die Seite „Prozesse“, nicht um den Builder; Baum und Formular werden getrennt betrachtet.
- Struktur: Hauptformulare (form_id, form_label, form_position, form_value_id) und die Verschachtelung über form_fields/child_forms passen; parent_form_value_id der Einträge ist schlüssig.
- active: fehlt in der Antwort. Das Backend liefert nur aktive Formulare (Filter active = true).
- Beschriftung der Einträge: Erste Einschätzung war, dass form_label der Einträge nur der Formularname ist und die Werte aus child_formvalue_label fehlen. Eigentümer: Einträge haben jetzt immer ein fertiges form_label.
- created_at: Im Client nur für die Einträge genutzt (neueste zuerst, Ersatz-Beschriftung „Feldname : Datum“), nicht für die Hauptformulare (Sortierung nach form_position).
- process_id: fehlt in der Antwort. Im Code nutzt nodeFormRequest tree.process_id, um ein leeres Formular aus der Vorlage zu laden (neuer Eintrag, Hauptformular ohne form_value_id). Das gehört zum Laden des Formulars, nicht zum Baum. Bei einem neuen Prozess kommt sie über den Knopf „Neuer Prozess“.
- field_order: wird nur beim Laden des Formulars gebraucht; der Baum folgt der Reihenfolge im Array.
- Namen: Backend form_fields/child_forms/field_label, Client subforms/entries/label. Eigentümer: die Namen im Client sind falsch und werden an das Backend angepasst.

### Decided

- active wird nicht gebraucht; das Backend filtert auf aktive Formulare.
- Einträge zeigen das form_label des Backends; die eigene Beschriftung (entryLabel) samt Ersatz „Feldname : Datum“ entfällt.
- field_order wird im Baum nicht gebraucht; die Reihenfolge kommt aus dem Array.
- Der Client übernimmt die Namen des Backends (form_fields, child_forms, field_label, form_label).
- Der Baum braucht process_id nicht; bei einem neuen Prozess kommt sie über den Knopf „Neuer Prozess“.

### Open

- created_at kann aus dem Baum raus, wenn die Einträge in der Antwort schon in der gewünschten Reihenfolge stehen (neueste zuerst?). Reihenfolge der child_forms mit dem Backend klären.
- Neuer Eintrag in einem gespeicherten Prozess: Das leere Unterformular wird heute über tree.process_id aus der Vorlage geladen. Klären, woher es künftig kommt (process_id aus der Prozessliste oder Laden über child_form_id).
- Vorlagen und neue Prozesse (template: true): Der Endpunkt gilt nur für gespeicherte Prozesse; klären, wie der Baum dort entsteht.

## 2026-11-10 — Umfang und verbleibende Lücken

### Discussed

- Für neue Einträge eines Unterformulars wird process_id gebraucht (leeres Formular aus der Vorlage: process_id + child_form_id).
- process_id ist die Vorlage des ganzen Prozesses; sie ist für alle Unterformulare eines Prozesses gleich. Eine Angabe je Prozess reicht, nicht je child_form. Möglichkeiten: im Kopf der Antwort von getTreeByProcessValueId oder aus der Prozessliste, aus der der Baum geöffnet wird.
- Für neue Prozesse und den Builder kommt ein eigener Endpunkt, der gesondert besprochen wird.

### Decided

- TASK-120 umfasst nur bestehende (gespeicherte) Prozesse.
- Außer process_id und der Reihenfolge der Einträge passt die Antwort; die Namen passt der Client an.

### Open

- Woher process_id kommt: Kopf der Antwort oder Prozessliste.
- Reihenfolge der child_forms (neueste zuerst?) – entscheidet, ob created_at entfällt.

## 2026-11-10 — process_id und Reihenfolge der Einträge

### Discussed

- Eigentümer: Die child_form_id ist in der Antwort vorhanden; damit braucht der Baum keine process_id.
- Im Code wird das leere Formular heute mit getFormById?template=true&pid=<process_id>&fid=<form_id> geladen (api.ts, formUrl). Ob das Backend pid bei template=true braucht oder die fid reicht, ist im Client nicht erkennbar.

### Decided

- Die Reihenfolge der child_forms kommt aus dem Backend und wird übernommen; created_at entfällt im Baum.
- Der Baum braucht keine process_id; für neue Einträge reicht die child_form_id (vorbehaltlich der Prüfung unten).

### Open

- Prüfen, ob getFormById mit template=true ohne pid (nur fid) das leere Formular liefert; sonst braucht das Laden des Formulars weiter eine process_id.

## 2026-11-10 — process_id im Kopf der Antwort

### Discussed

- getFormById mit template=true braucht die pid (process_id), um das leere Formular eines neuen Eintrags zu laden.

### Decided

- Das Backend liefert process_id künftig im Kopf der Antwort von getTreeByProcessValueId mit; der Client liest sie von dort (tree.process_id).

## 2026-11-10 — Spec und Optionen ohne active

### Discussed

- Spec geschrieben. Beim Schreiben aufgefallen: field_options kommen ohne active; der Client prüft single_child_formvalue mit option.active. Ohne Klärung würde die Option als aus gelten und mehrere Einträge erlaubt.

### Open

- Sind gelieferte field_options immer aktiv (wie bei den Formularen gefiltert)?

## 2026-11-10 — active an Formularen und Optionen

### Discussed

- Die Beispielantworten zeigen noch kein active; das Backend liefert es mit.

### Decided

- Formulare, Felder und Einträge bekommen active mit. Das Backend filtert vor; der Client prüft trotzdem und lässt alles mit active: false weg (Absicherung).
- field_options bekommen active mit. Eine Option, die nicht mitgeliefert wird, gilt wie active: false. Eine Option zählt nur, wenn sie vorhanden und active: true ist.
