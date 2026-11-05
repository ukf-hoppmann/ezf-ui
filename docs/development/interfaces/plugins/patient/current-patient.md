# Interface: current patient

## Purpose

`patient` knows the patient whose PIZ is in the context parameter `piz` and
offers it to other plugins. It has no store slice: the URL is the truth, the
data lies in the cache of its own API (`patient.api`). Owner: `patient`.

## Use

From `src/plugins/patient` (`index.ts`), with `patient` in `requires`.

```tsx
const current = useCurrentPatient();                 // { status, patient? }
const { selectPatient, linkToPatient, clearPatient } = usePatientActions();
selectPatient("05687261");                           // current view with ?piz=05687261
<Link to={linkToPatient({ ownerId: "visit", name: "list" }, piz)} />
<RequirePatient>{/* only with a loaded patient */}</RequirePatient>
<PatientField />                                     // in usePageHeader(...)
```

| `status` | Meaning |
|---|---|
| `none` | no (or empty) `piz`; nothing is requested |
| `loading` | request running, also on a change of PIZ (never the previous patient) |
| `found` | exactly one patient; `patient` is set |
| `notFound` | no patient with this PIZ |
| `error` | request failed or several patients have this PIZ (logged, `action: "load-patient"`) |

- `usePatientActions()`: `selectPatient(piz)` and `clearPatient()` navigate to
  the current view and set or remove `piz` (other context parameters stay,
  view parameters drop); `linkToPatient(target?, piz)` only builds the
  address. All through `useViewLink`; `?piz=` is never built by hand. The
  object is stable across renders.
- `RequirePatient`: children only for `found`; otherwise a spinner or the
  notices "Kein Patient gewählt", "Patient nicht gefunden", "Patient konnte
  nicht geladen werden" (`patient:requirePatient.*`).
- `PatientField` (prop `disabled`): shows "First Last (PIZ)" or the state;
  typing searches partial matches in PIZ, first and last name (max 100,
  after 300 ms rest); a choice calls `selectPatient`.
- `Patient` (backend names): `id` (UUID), `first_name`, `last_name`,
  `date_of_birth`, `sex` (`m`, `f`, `u`), `primary_hospital_id` (PIZ),
  `identifiers`.

## Behavior

- Users of the same PIZ share one request (cache). The PIZ is resolved with
  the filter `primary_hospital_id` **equals** through `createStandardAdapter`.
- Not built yet: `refreshPatient()` and `invalidatePatient(id)` for other
  plugins; there is no action to open the creation of a patient from other
  plugins.
- Test ids: `patientTestIds.requirePatientMessage(status)`, `patientField`,
  `patientFieldOption(piz)`.

## Related

- [Catalog patient](../patient.md), [pages](pages.md),
  [navigation](../../core/navigation.md) (context parameters).
