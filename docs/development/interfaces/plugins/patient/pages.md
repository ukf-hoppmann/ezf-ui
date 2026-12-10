# Interface: patient pages

## Purpose

The views of `patient`: the entry "Patienten" with the patient table,
editing of master data and creation of a patient. `patient` has no tab and
no slot of its own; the entry hangs into the tab "Übersicht" of `core`.
Internal to `patient`. Owner: `patient`.

## Use

- Page `patients`: entry in `core.overview`
  (`/core/overview/patient/patients`), the start view of the app; header with "Neuer
  Patient" left and `PatientField` right; `DataTable` (standard adapter,
  table `patients`), row id = PIZ, the current patient's row selected; a
  click selects, the pencil (row action `edit`, see
  [row actions](row-actions.md)) opens the form; a double click runs the
  first primary row action.
- View parameter `edit`: `1` edits the current patient, `new` creates one;
  anything else is closed. The form stands next to the table.

## Behavior

- `PatientForm` knows neither backend nor page (`initial`, `onSubmit`,
  `onCancel`); rules and conversion in `patientFormModel.ts`; all fields
  required, PIZ 8 digits, birth date real and not in the future. It uses no
  building blocks of `process-manager` (rule 2.1 of the patient scope).
- Saving (`usePatientSave()`, shared by edit and create): `POST
  persistPatient` with `{ is_new, patient_core }`; a 2xx answer is saved
  (event banner; a body does not matter). A rejection by the backend is an
  error status with the error contract (e.g. HTTP 500, `user_message`); every
  error answer goes to `useReportRequestError` (rule 4 of the core scope),
  which shows the backend's message, and nothing reloads. Afterwards the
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
  `rowAction(ownerId, name, piz)`, `newPatientButton`, `newPatientPanel`.

## Related

- [Catalog patient](../patient.md), [current patient](current-patient.md),
  [table](../../shared/table.md), [unsaved changes](../../core/unsaved-changes.md).
