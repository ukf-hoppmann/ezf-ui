# Catalog: patient

<!-- Public API of the plugin `patient` (`src/plugins/patient`, requires
nothing). Others use it only with `patient` in `requires`. Rules:
../../architecture/plugins/patient.md. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `useCurrentPatient` | the patient whose PIZ is the context parameter `piz` | a view needs the current patient | [current patient](patient/current-patient.md) |
| `usePatientActions` | select or clear the patient, build links with `piz` | changing or linking the current patient | [current patient](patient/current-patient.md) |
| `RequirePatient` | renders children only with a loaded patient, uniform notices otherwise | a page that needs a patient | [current patient](patient/current-patient.md) |
| `PatientField` | shows the current patient and searches another, for a page header | the page header of a patient view | [current patient](patient/current-patient.md) |
| slots `patient.overview`, `patient.details` | sidebars of the tabs "Übersicht" and "Details" | adding a view for all patients or for the current patient | [pages](patient/pages.md) |
| types `Patient`, `CurrentPatient`; `patientTestIds` | backend field names; test ids | typing, tests | [current patient](patient/current-patient.md) |
