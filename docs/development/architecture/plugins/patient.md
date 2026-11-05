# Scope: plugins/patient

<!-- Rules only for the plugin `patient`. Applies in addition to
../../architecture.md and ../plugins.md. What it offers others is listed in
the responsibilities of ../plugins.md. -->

## Rules

### 1. Current patient

1. The current patient is the context parameter `piz`; selecting a patient
   means navigating with `piz` (rule 2.5 of `../plugins.md`).
2. `piz` is resolved exactly; several hits are an error, no partial match.
3. A patient that is not saved yet is not the current patient.

### 2. Boundaries

1. `patient` MUST NOT use `process-manager`; its forms have their own simple
   fields.
