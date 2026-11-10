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

## Offen

- keine
