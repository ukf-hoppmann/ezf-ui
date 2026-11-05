# Interface: patient pages

## Purpose

The views of `patient`: tab "Übersicht" with the patient table, editing of
master data and creation of a patient, and tab "Details" as a host for views
of the current patient. Internal to `patient` except the slots. Owner:
`patient`.

## Use

- Slots for other plugins (with `patient` in `requires`):
  - `patient.overview`: sidebar of the tab `overview`; entry `patients` of
    `patient` is there, `process-manager` adds `process-overview`.
  - `patient.details`: sidebar of the tab `details`, no own page; views of
    the current patient (today `process-manager`'s `processes`). Without
    entries the tab shows the empty-sidebar notice.
- Page `patients` (`/patient/overview/patient/patients`): header with "Neuer
  Patient" left and `PatientField` right; `DataTable` (standard adapter,
  table `patients`), row id = PIZ, the current patient's row selected; a
  click selects, the pencil opens the form.
- View parameter `edit`: `1` edits the current patient, `new` creates one;
  anything else is closed. The form stands next to the table.

## Behavior

- `PatientForm` knows neither backend nor page (`initial`, `onSubmit`,
  `onCancel`); rules and conversion in `patientFormModel.ts`; all fields
  required, PIZ 8 digits, birth date real and not in the future. It uses no
  building blocks of `process-manager` (rule 2.1 of the patient scope).
- Saving (`usePatientSave()`, shared by edit and create): `POST
  persistPatient` with `{ is_new, patient_core }`; an empty answer is saved
  (event banner), an answer with `userMessage`/`detailedMessage` is a
  rejection (dialog, no log); a failed request is a failure on the way (rule
  4 of the core scope; until `TASK-110` only a dialog). Afterwards the
  patient and lists reload and the address follows a changed PIZ. A new
  patient gets its `id` (UUID v4) in the browser when the form opens.
- Unsaved changes: `useCoreDataEditing()` reports with
  `useUnsavedChanges(…, { scope: "query" })`; changes that lose nothing go
  through `useNavigateUnguarded`.
- Own API endpoints (not public): `getPatientByPiz`, `searchPatients`,
  `getPatientPage`, `getPatientCount`, `persistPatient`; tags `Patient`,
  `PatientList`.
- Test ids: `patientTestIds.patientsPage`, `patientTable`, `coreDataPanel`,
  `form`, `formField(field)`, `formError(field)`, `formSave`, `formCancel`,
  `editButton(piz)`, `newPatientButton`, `newPatientPanel`.

## Related

- [Catalog patient](../patient.md), [current patient](current-patient.md),
  [table](../../shared/table.md), [unsaved changes](../../core/unsaved-changes.md).
