# Interface: form engine

## Purpose

Show, fill, and check forms without store and backend. Used by the pages of
`process-manager` and by `process-builder` (preview). Belongs to no feature;
available while the plugin is active. Owner: `process-manager`. Rules:
rule 1 of the [process-manager scope](../../../architecture/plugins/process-manager.md).

## Use

From `src/plugins/process-manager` (`index.ts`).

- Types: `Form` (`form_id`, `form_label`, `form_fields`, `form_value_id` only
  when saved), `FormField` (`field_id`, `field_label`, `field_type`,
  `field_order`, `field_value`, `active`, `field_options`, `enum_options`,
  `field_regex_restriction`, `field_regex_validation`,
  `restriction_dateField_min_date`), `FieldType` (`str`, `integer`, `float`,
  `date`, `datetime`, `enum`, `bool`, `form`), `FieldValue` (text, number,
  boolean, or `null` for empty), `FieldOption` (only active ones count),
  `EnumOption`.
- `FormView` props: `form`, `setForm(form)` (gets the new form after every
  input), optional `applyChange(form, field, value)` (default
  `replaceFieldValue`), `takenValues`, `onFieldFocus(field)`, `showAllErrors`,
  `readOnly` (default `false`: every field is disabled and offers nothing that
  changes data). It holds no form data and does not save.
- `replaceFieldValue(form, field, value)`: new form; empty input → `null`; an
  input that breaks the field's regex restriction returns the same form.
- `applyBoolPresets(form)`: sets empty yes/no fields to their preset when
  exactly one of `bool_preset_true`/`bool_preset_false` is active.
- `validateForm(form, takenValues?)` → `{ valid, errors }` with one reason per
  `field_id`, in this order: `required` (`0` and `false` count as filled),
  `regex` (only for a filled value; a pattern that does not compile blocks
  nothing), `unique` (value in `takenValues(field)`). Inactive fields and
  `form` fields are not checked.
- `fieldRegister`: field type → component (`FieldComponentProps`: `field`,
  `error`, `onChange`, `onFocus`, `onBlur`, optional `readOnly`). A new field
  type needs one entry and takes `readOnly` into account (`useFieldFrame`
  disables a `TextField` with it).
- `SubformOpenProvider` (`{ label, open(field) }`): makes `SubformField` show
  only its label and a button that calls `open`, without entries or page
  actions (used by the builder's preview).

## Behavior

- Only active fields with a register entry are shown, by `field_order`. A
  field shows its error once changed or left; with `showAllErrors` all do; a
  different form (`form_id`/`form_value_id`) resets "touched".
- `enum` and `bool` are native `select`s with "Keine Auswahl" (`TASK-076`
  decides whether they stay native). Date fields with
  `restriction_dateField_min_date` have a maximum date (`today` = local day).
- `SubformField` shows label, number of entries, and button from its own
  `field` alone (`subformFieldState(field)`: count = length of `child_forms`,
  missing or `null` = 0; `canAdd` false only for `single_child_formvalue`
  with an entry). Form and tree are independent: it reads nothing from the
  tree, so it also shows up in a new, copied, or entry form and without
  entries. Only the click is navigation: it needs `FormNodeProvider` (for the
  key) and `EntryActionsProvider` of the page and calls
  `startEntry(formNodeKey(node), field_id)`; without them it shows nothing.
  With
  `readOnly` it shows label and number of entries, but no "Neuer Eintrag";
  the button "Eintrag öffnen" of a field that takes only one entry and has it
  stays, as it only navigates.
- Texts `process-manager:form.*`. Test ids: `formView`, `formField(fieldId)`,
  `formFieldError(fieldId)`, `subformOpenButton(fieldId)`.

## Related

- [Catalog process-manager](../process-manager.md),
  [process tree](process-tree.md), [pages](pages.md).
