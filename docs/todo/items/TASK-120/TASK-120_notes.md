# TASK-120 — Prozessbaum aus dem Endpunkt getTreeByProcessValueId laden

## State

- Goal/Status: 2026-11-11 Umgesetzt, wartet auf Bestätigung: gespeicherte Prozesse, Vorlagen, neuer Prozess, Übersichtsspalten und Builder laden mit je einem Aufruf.
- Next step: 2026-11-11 Owner prüft live gegen das Backend; danach Abschluss.
- Open: 2026-11-11 4 Tests brauchen eine Anpassung an die TemplateMenu-Änderung (Vorlagen laden erst beim Öffnen).
- Decided: 2026-11-10 Umfang bisher: gespeicherte Prozesse (pid als eigener Query-Parameter).
  2026-11-11 TASK-120 erweitert (Owner); Variante A: je Plugin eigene Abfrage auf getTreeByProcessId, Builder mit includeInactives=true.
  2026-11-11 getTemplateForms nutzt ebenfalls den Endpunkt; Zusammenbau entfernt.
  2026-11-11 Template-Gerüst ohne child_forms; form_fields null zählt als keine Felder.
  2026-11-11 Unbekannte Vorlage: Backend antwortet 404 process_template_not_found (am Swagger geprüft); der Builder zeigt dann „Diese Vorlage gibt es nicht“. Ungültige ID: 400 invalid_process_id, Fehlermeldung mit Wiederholen.
  2026-11-11 Regex und Datumsgrenze nicht im Umfang (Backend kennt sie noch nicht).
- References: 2026-11-11 TASK-120_spec.md, src/plugins/process-manager/templateTree.ts, api.ts, src/plugins/process-builder/api.ts

State confirmed after entry 2026-11-11 — Unbekannte Vorlage im Builder (cf64adc95077)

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

## 2026-11-11 — Abgleich mit Beispielantwort, Parameter, Reihenfolge, Vorlagen

### Discussed

- Beispiel-JSON passt zur Spec; Abweichungen: Prozess hat selbst active, field_options.value hat nur active (kein inactive), Felder ohne child_forms/field_options, Einträge ohne form_fields.
- Parameter laut Swagger: pid={processValueId}.
- Reihenfolge: Backend-Reihenfolge, neue Einträge oben.
- Vorlagen: eigener Endpunkt getTreeByProcessId, erst danach.

### Decided

- Parameter pid; Reihenfolge des Backends, neue Einträge oben; Vorlagen später mit getTreeByProcessId.

### Open

- Schnitt der Umsetzung (ein Rutsch oder zwei Teile).

## 2026-11-11 — Umsetzung

### Discussed

- Schritt 1: Modell und Verbraucher auf Backend-Namen; Schritt 2: getTreeByProcessValueId, activeTree, treeLabels/entryLabel entfernt, Tests und Doku angepasst.

### Decided

- Vorlagen bleiben bei buildTemplateTree bis getTreeByProcessId.

### Open

- Parameterform gegen Backend prüfen.

## 2026-11-11 — Erweiterung um Vorlagen (getTreeByProcessId)

### Discussed

- Zwei Beispiel-JSONs geprüft: passen für neuen Prozess und Builder; enum_options haben die Form von EnumOption; Regex-/Datumsfelder nicht enthalten.
- Builder und neuer Prozess nutzen denselben Endpunkt, unterscheiden sich in includeInactives und Bedarf (volle Vorlage vs. Gerüst).

### Decided

- TASK-120 erweitern und wieder öffnen.
- Der Endpunkt ersetzt den Zusammenbau für Vorlagen.

### Open

- Gemeinsame oder getrennte Abfrage für Builder und neuen Prozess.
- getTemplateForms mit umstellen.

## 2026-11-11 — Entscheidungen zu Vorlagen: Plugin-Grenze, Umfang

### Discussed

- Gemeinsame öffentliche Abfrage (B) gegen je eigene Abfrage je Plugin (A); A hält die Plugin-Grenze ein und ist einfacher.
- Regex und Datumsgrenze: im Backend noch nicht vorhanden, die UI ist weiter.

### Decided

- Variante A: je Plugin eine eigene Abfrage auf getTreeByProcessId.
- getTemplateForms mit umstellen.
- Regex und Datumsgrenze nicht im Umfang.

## 2026-11-11 — Umsetzung der Vorlagen

### Discussed

- Neuer Prozess, Übersichtsspalten und Builder laden mit je einem Aufruf von getTreeByProcessId; Tests, Doku angepasst.
- 4 Tests (processBuilderEditor, processBuilderLayout, 2x processManagerProcesses) schlagen wegen der uncommitteten Änderung an TemplateMenu.tsx fehl, nicht wegen TASK-120; mit der HEAD-Fassung bestehen alle 75.

### Decided

- Status Awaiting confirmation.

### Open

- Antwort bei unbekannter process_id prüfen.
- Tests zur TemplateMenu-Änderung anpassen.

## 2026-11-11 — Unbekannte Vorlage im Builder

### Discussed

- Swagger: unbekannte UUID gibt 404 process_template_not_found, ungültige ID 400 invalid_process_id.

### Decided

- 404 mit Code process_template_not_found zeigt im Builder „Vorlage gibt es nicht“; andere Fehler bleiben Fehler.
