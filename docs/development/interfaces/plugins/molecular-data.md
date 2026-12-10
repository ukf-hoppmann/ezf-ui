# Catalog: molecular-data

<!-- Public API of `molecular-data` (`src/plugins/molecular-data`, requires
`patient`, feature `filter`). Others use it only with `molecular-data` in
`requires`. Rules: ../../architecture/plugins/molecular-data.md. Defined with
STORY-026 (spec `docs/todo/items/STORY-026/STORY-026_spec.md`); all rows
describe the built state (checked with TASK-130). Backend: plugin `VariantFilter` 0.13.1,
repository `EZF-VariantFilter`, its `docs/techdocs/interfaces.md`. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `useLoadedState`, type `LoadedState`, types `SnvPatientRef`, `SnvWarning`, `SnvFilterState` | the loaded state of the session as the backend reports it, in four `status` values: `pending` (first request runs), `error` (with `error` and `retry`; never shown as "nothing loaded"), `none` (with `loading`) and `loaded` (patients with analysis and, with a backend that sends them, `first_name`, `last_name`, `primary_hospital_id`, `generation`, `annotation_names`, `variant_count`, `loaded_at`, `loading`, `warnings`, `filter`; field names as in the backend). The known state stays while it is fetched again. The state is asked for only while a component uses the hook, and again when the browser tab returns; nothing is polled | a view needs to know what is loaded | spec TASK-128 |
| main route `genetics`, slot `molecular-data.genetics` | area "Genetics" with header and sidebar; the plugin's own entries are the features (first `filter`) | adding a view that works with the loaded data | spec TASK-127 |
| `molecularDataTestIds` | test ids: `filterPage`, `patientSearch`, `loadButton`, `loadProgress`, `loadOutcome`, `loadedState`, `nothingLoaded`, `loadedStateRetry`, and per patient `chip`, `chipRemove`, `loadedPatient`, `outcomePatient` | tests | spec TASK-127, TASK-129 |

The page `filter` holds the loading area (`PatientSelection`: search with `PatientSearch`, chips, button "Laden", `LoadOutcome`), the loaded state (`LoadedStatePanel`), and the banners of the state (`useStateBanners`). They are used only inside the plugin; spec TASK-129.

Endpoints of the backend plugin `VariantFilter` (relative to `api.url`).
Built and registered under `molecular-data.api`, used only inside the plugin:
`POST loadSnvData`, `GET getSnvState`, `GET getPatientAnalyses` (query
`patient_id`; analyses of one patient, no `refetchOnFocus`; the building blocks
for the analysis choice under `selection/` are plugin-internal, spec STORY-035,
built with TASK-151, no view uses them yet). Planned, built with STORY-025 and not
yet in the API: `POST filterSnvData`, `GET getSnvTable`.
