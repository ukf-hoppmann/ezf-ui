# TASK-120 — Spec: Prozessbaum aus getTreeByProcessValueId

## Umfang

Nur bestehende (gespeicherte) Prozesse auf der Seite „Prozesse“. Neue Prozesse
und der Builder bekommen einen eigenen Endpunkt (gesondert).

## Endpunkt

`getTreeByProcessValueId` liefert den ganzen Baum eines gespeicherten Prozesses
in einem Aufruf und ersetzt den Zusammenbau aus `getProcessById`,
`getFormById` und `getRecursiveFormById` (`buildProcessTree`).

## Antwort (Form, wie sie der Client übernimmt)

- Kopf: `process_id`, `process_value_id`, `process_name`, `current_step`,
  `forms`. `process_id` liefert das Backend künftig mit.
- Hauptformular: `form_id`, `form_label`, `form_position`, `form_value_id`,
  `active`, optional `form_fields`.
- `form_fields`: nur Felder vom Typ `form` mit `field_id`, `field_label`,
  `field_type`, `active`, `field_options`, `child_form_id`, `child_forms`.
- `field_options`: `id`, `option`, `active`, optional `value`.
- `child_forms` (Einträge): `form_id`, `form_label`, `form_value_id`,
  `parent_form_value_id`, `active`, optional `form_fields` (beliebig tief).

## Regeln

- Namen: Das Baum-Modell übernimmt die Namen des Backends (`form_fields`,
  `child_forms`, `field_label`, `form_label`) statt `subforms`, `entries`,
  `label`.
- Beschriftung: Einträge zeigen ihr `form_label`; die eigene Beschriftung im
  Client (`entryLabel`, Ersatz „Feldname : Datum“) entfällt.
- Reihenfolge: Hauptformulare und Einträge in der Reihenfolge der Antwort;
  kein Sortieren nach `created_at`, keine `field_order` im Baum.
- `active` an Formularen, Feldern und Einträgen: Das Backend filtert vor; der
  Client lässt zur Sicherheit trotzdem alles mit `active: false` weg.
- `field_options`: Eine Option zählt nur, wenn sie mitgeliefert wird und
  `active: true` hat. Eine fehlende Option gilt wie `active: false`
  (z. B. ohne `single_child_formvalue` sind mehrere Einträge erlaubt).
- `process_id`: Wird gebraucht, um das leere Formular eines neuen Eintrags
  aus der Vorlage zu laden (`getFormById`, `template=true`, `pid`,
  `fid` = `child_form_id`). Der Client liest sie aus dem Kopf der Antwort.

## Vorlagen: getTreeByProcessId (Erweiterung)

Der Endpunkt liefert eine Vorlage in einem Aufruf (Query `pid`, optional
`includeInactives`, Standard false, laut Swagger; `pid` als eigener
Query-Parameter, nicht in `param`). Er ersetzt für Vorlagen den Zusammenbau
aus `getProcessById` und `getFormById`.

- Antwort: wie der Baum eines gespeicherten Prozesses, aber ohne
  `process_value_id` und `form_value_id`; Hauptformulare mit **allen** Feldern
  (`field_name`, `field_order`, `field_type`, `enum_options`, `field_options`);
  `form_name` an jedem Formular; Unterformular-Felder tragen ihr Unterformular
  genau einmal in `child_forms` (rekursiv), `form_fields` kann `null` sein.
- Neuer Prozess: Der Baum braucht nur Hauptformulare und Unterformular-Felder.
  Der Client behält nur Felder vom Typ `form` und lässt die `child_forms` im
  Baum weg (in einer Vorlage gibt es keine Einträge; ohne `form_value_id`
  wären sie keine gültigen Knoten). `form_fields: null` zählt wie keine Felder.
  Das Formular eines Knotens kommt weiter aus `getFormById` (`template=true`).
- Process Builder: derselbe Endpunkt mit `includeInactives=true`; der Builder
  braucht die ganze Vorlage mit allen Feldern, seine Struktur (`Template`)
  bleibt gleich.
- Plugin-Grenze: Builder und Process Manager rufen den Endpunkt je mit ihrer
  eigenen Abfrage und ihrem eigenen Cache auf; es gibt keine gemeinsame
  öffentliche Abfrage.
- Übersichtsspalten (`getTemplateForms`) nutzen ebenfalls diesen Endpunkt.
- Datumsgrenze und Regex-Regeln gibt es im Backend noch nicht; der Client
  (UI) ist weiter. Sie sind hier nicht zu prüfen und gehören nicht zum Umfang.

## Offen

- keine
