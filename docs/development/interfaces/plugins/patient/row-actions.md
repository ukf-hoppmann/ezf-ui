# patient: row actions

<!-- Slot `patient.row-actions` of the patient table. Public API of `patient`. -->

## Use

`patient` offers the action slot `patient.row-actions` (`patientRowActionsSlot`).
Plugins that list `patient` in `requires` contribute actions in their
definition (field `actions`, not `contributions`). The patient table shows
each action as an icon link in a first column (no header, not sortable or
filterable; the column is missing without actions). The column starts as wide
as its icons need (one small icon button, 34 px, per action, plus the cell
padding) and the user can resize it, down to the width of one icon; icons
never wrap. A double click on a row
runs the first action with `primary: true`; without such an action it only
selects (the click already did).

```ts
import { patientRowActionsSlot, type PatientRowAction } from "../patient";

actions: [
	{
		slot: patientRowActionsSlot,
		name: "open-processes", // kebab-case, unique per contributor and slot
		title: "action.openProcesses", // key in the namespace of the contributor
		icon: AccountTreeIcon,
		feature: "processes", // optional
		target: { ownerId: "process-manager", name: "processes" }, // page; the current page if missing
		view: { tab: "a" }, // optional view parameters of the target page
		primary: true, // optional, double click
	} satisfies ActionContribution & PatientRowAction,
],
```

## Behavior

- Type `PatientRowAction`: `target?: ViewTarget`, `view?: ViewParameters`,
  `primary?: boolean`. `core` checks only the general fields; `patient`
  checks these three (`target`: strings `ownerId`/`name`, optional `host`
  `{ ownerId, name }`; `view`: only string values; `primary`: boolean). An
  invalid contribution is left out and logged once (`useLogger().warn`).
- Link: `usePatientActions().linkToPatient(target, piz, view)` with the PIZ of
  the row, so it carries the context parameters of the current address.
  Icons are `<a href>`: a plain click navigates through the router (guarded
  by `UnsavedChangesGuard`), middle click and "new tab" use the `href`. The
  `href` is built when the row is drawn; the click uses the address of that
  moment.
- Order: the actions of `patient` first (the pencil `edit`), then the others
  by plugin id (`useSlotActions`). The double click takes the first
  `primary` in that order.
- `patient` contributes the pencil itself: `name: "edit"`, no `target`,
  `view: { edit: "1" }`, not `primary`; it opens the master data form of the
  row's patient on the same page.
- Title and `aria-label` of an icon: `t(action.title, { ns: ownerId })`.
- Test id: `patientTestIds.rowAction(ownerId, name, piz)`
  (`patient.row-action.<ownerId>.<name>.<piz>`).

## Related

- [Catalog patient](../patient.md), [pages](pages.md),
  [current patient](current-patient.md).
