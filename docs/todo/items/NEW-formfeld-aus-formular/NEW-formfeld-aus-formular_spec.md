# NEW-formfeld-aus-formular — Spec: Formular-Feld „Form“ nur aus dem Formular anzeigen

## Was und warum

Ein Form-Feld (Feldtyp `form`, z. B. „Aliquots“, „Passage Form“) verschwindet heute
aus dem Formular, wenn der Baum für dieses Feld keinen Ordner hat. Das ist bei
vorläufigen Einträgen (neu, kopiert) immer so und nach dem Speichern immer dann,
wenn das Feld keine Einträge hat, weil `getTreeByProcessValueId` solche Felder
weglässt. Grundsatz: Formular und Baum sind unabhängig; das Formular zeigt nur,
was die Formular-Abfrage liefert.

## Verhalten

- Das Form-Feld zeigt sich immer, wenn es im Formular steht (aktiv), mit
  `field_label`, der Anzahl der Einträge und dem Knopf „Neuer Eintrag“ bzw.
  „Eintrag öffnen“ (Option `single_child_formvalue` mit einem Eintrag).
- Anzahl = Länge von `child_forms` des Felds; fehlt es oder ist es `null`, 0.
- „Neuer Eintrag“ unter einem ungespeicherten Formular: weiterhin der Hinweis
  „erst speichern“.
- Nach dem Speichern eines neuen Untereintrags wird das Formular darüber neu
  geladen (heute invalidiert `persistForm` nur das gespeicherte Formular und den Baum).
- Kopieren: Untereinträge werden nicht mitkopiert (`copyOfEntryForm` unverändert).

## Datenquelle

- `getFormById` / `getRecursiveFormById`, Feld mit `field_type: "form"`:
  `field_id`, `field_label`, `field_order`, `child_form_id`, `field_options`,
  `child_forms?` (Einträge mit `form_value_id`).
- Vorlage (neuer Prozess, vorläufiger Eintrag): dieselbe Form ohne `child_forms` → 0.

## Umsetzung (Stand 2026-12-11)

- `form/provisionalEntries.ts`: `subformFieldState(field)` (Anzahl, `canAdd`).
- `fields/SubformField.tsx`: Anzeige nur aus dem Feld; der Baum-Knoten dient nur dem Schlüssel für `startEntry`.
- `api.ts`: `getForm` bietet zusätzlich das Tag der `form_value_id`; `persistForm` invalidiert für einen vorläufigen Eintrag das Formular darüber. Dieses wird neu angefragt, sobald es wieder angezeigt wird.

## Betroffene Stellen

- `src/plugins/process-manager/fields/SubformField.tsx`: liest heute
  `node.form_fields` aus dem Baum; künftig nur aus `field`.
- Die Klicks („Neuer Eintrag“, „Eintrag öffnen“) sind Navigation und bleiben bei
  `startEntry` in `form/useProvisionalEntries.ts` über den Baum. Der Baum gilt als
  richtig; bis zum Backend-Umbau (NEW-baum-leere-formfelder) darf „Neuer Eintrag“
  bei einem leeren Feld eines gespeicherten Formulars ohne Hinweis scheitern.
- `src/plugins/process-manager/api.ts`, `persistForm.invalidatesTags`: Formular
  des Eltern-Eintrags bzw. Hauptformulars mit neu laden.

## Nicht Teil davon

- Leere Ordner im Baum nach dem Speichern: Backend, NEW-baum-leere-formfelder.
- Der Baum wird nicht aus dem Formular oder der Vorlage ergänzt.

## Abnahme

Siehe Completion criteria des Eintrags; Fall aus der Meldung: Prozess „Organoids“,
Formular „Freeze Organoids“ → „Aliquots“ → „Passage Form“.
