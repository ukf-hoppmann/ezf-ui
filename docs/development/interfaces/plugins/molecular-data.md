# Catalog: molecular-data

<!-- Public API of `molecular-data` (`src/plugins/molecular-data`, requires
`patient`, feature `filter`). Others use it only with `molecular-data` in
`requires`. Rules: ../../architecture/plugins/molecular-data.md. Defined with
STORY-026 (spec `docs/todo/items/STORY-026/STORY-026_spec.md`) and STORY-035
(spec `docs/todo/items/STORY-035/STORY-035_spec.md`); all rows describe the
built state (checked with TASK-152). Backend: plugin `VariantFilter` 0.13.1,
repository `EZF-VariantFilter`, its `docs/techdocs/interfaces.md`. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `useLoadedState`, type `LoadedState`, types `SnvPatientRef`, `SnvWarning`, `SnvFilterState` | the loaded state of the session as the backend reports it, in four `status` values: `pending` (first request runs), `error` (with `error` and `retry`; never shown as "nothing loaded"), `none` (with `loading`) and `loaded` (patients with analysis and, with a backend that sends them, `first_name`, `last_name`, `primary_hospital_id`, `generation`, `annotation_names`, `variant_count`, `loaded_at`, `loading`, `warnings`, `filter`; field names as in the backend). The known state stays while it is fetched again. The state is asked for only while a component uses the hook, and again when the browser tab returns; nothing is polled | a view needs to know what is loaded | spec TASK-128 |
| main route `genetics`, slot `molecular-data.genetics` | area "Genetics" with header and sidebar; the plugin's own entries are the features (first `filter`) | adding a view that works with the loaded data | spec TASK-127 |
| `molecularDataTestIds` | test ids: `filterPage`, `patientSearch`, `patientPapers`, `loadChanges`, `discardChanges`, `loadBlockedReason`, `loadProgress`, `nothingLoaded`, `loadedStateRetry`, and per patient `paper(id)`, `paperStatus(id)`, `paperAnalysis(id)`, `paperRemove(id)`, `paperRestore(id)`, `paperReset(id)`, `paperRetry(id)` | tests | spec STORY-035 |

The page `filter` holds the section "Patients" (`PatientPapers`: head with summary and `PatientSearch`, head row, one `PatientPaper` per patient, buttons "Load changes" and "Discard changes", the reason why loading is blocked, progress) and the banners of the state (`useStateBanners`). A paper shows the columns of `paperColumns` (patient, status, analysis date, pipeline, reference genome, samples, remove), the choice of the analysis (`AnalysisPicker`) and the status label (`PaperStatus`); the model is `patientPapers(loaded, draft, analyses)` with `loadReadiness` and `toSelections`, fed by `usePatientPapersView`. The papers replace the former chips, `LoadOutcome` and `LoadedStatePanel` (gone). Everything is used only inside the plugin; spec STORY-035 (TASK-151, TASK-152).

Endpoints of the backend plugin `VariantFilter` (relative to `api.url`).
Built and registered under `molecular-data.api`, used only inside the plugin:

- `POST loadSnvData`, body `{ selections: [{ patient_id, analysis_id }, …] }` in the order of the papers (the call takes the type `SnvSelection[]`); the answer has no `status` (`generation` is always set). After an error nothing is loaded; after `analysis_not_of_patient` or `analysis_without_snv_data` (constant `analysisErrorCodes`, read with `requestErrorCode` of `core`) the analyses are asked for again.
- `GET getSnvState`.
- `GET getPatientAnalyses` (query `patient_id`; analyses of one patient, newest first as the backend lists them; no `refetchOnFocus`; asked for when a patient is added, on "retry", and after the analysis errors of a load).

Planned, built with STORY-025 and not yet in the API: `POST filterSnvData`, `GET getSnvTable`.
