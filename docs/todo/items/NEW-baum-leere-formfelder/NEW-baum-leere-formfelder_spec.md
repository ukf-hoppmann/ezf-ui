# NEW-baum-leere-formfelder — Spec: Prozess-Baum liefert Form-Felder auch ohne Einträge

## Was und warum

`GET getTreeByProcessValueId?pid=<process_value_id>` lässt heute Form-Felder
(`field_type: "form"`) weg, die keine Einträge haben. Hat ein Formular nur solche
Felder, fehlt `form_fields` ganz. Der Baum der UI kann dann keinen Ordner mit 0
Einträgen zeigen. Die UI leitet ihn bewusst nicht aus der Vorlage ab.

## Änderung

Bei jedem gespeicherten Formular im Baum (Hauptformular und Eintrag, jede Tiefe)
stehen in `form_fields` alle aktiven Form-Felder, auch ohne Einträge:

```json
{
  "active": true,
  "field_id": "99F9B45D-204B-497B-975F-74A642F80CC6",
  "field_label": "Passage Form",
  "field_type": "form",
  "child_form_id": "AB18D805-0A0D-4A8D-BF59-1D9876EB7370",
  "field_options": [{ "active": true, "id": "…", "option": "single_child_formvalue" }],
  "child_forms": null
}
```

- `child_forms`: `null` oder `[]` ohne Einträge (die UI liest beides als 0).
- Felder mit Einträgen und alles andere bleiben wie heute.

## Beispiel aus der Meldung

Prozess „Organoids“ (`process_value_id` `F711FC01-…`): „Freeze Organoids“ kommt
ohne `form_fields`; erwartet wird das Feld „Aliquots“ mit `child_forms: null`.
Ein Eintrag „Aliquots_child_form“ ohne Passage-Form-Eintrag soll „Passage Form“
mit `child_forms: null` haben.

## UI

Der Baum (`src/plugins/process-manager/tree/`) liest `child_forms` schon heute als
optional (`entriesOf` → leere Liste); zu prüfen ist die Anzeige mit 0 gegen das
geänderte Backend. Vorläufige, ungespeicherte Einträge zeigen weiterhin keinen
Unterordner.
