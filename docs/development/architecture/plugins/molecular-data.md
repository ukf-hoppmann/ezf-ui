# Scope: plugins/molecular-data

<!-- Rules only for the plugin `molecular-data`, the area for molecular (at
first genetic) data. It talks to the backend plugin `VariantFilter`
(repository `EZF-VariantFilter`). Applies in addition to
../../architecture.md and ../plugins.md. What it offers others is listed in
the responsibilities of ../plugins.md. Approved by the project owner on
2026-11-25; revised for backend 0.13.1 and approved on 2026-11-30; rule 4.1
and the state table extended for STORY-035, approved on 2026-12-10; state
table extended for TASK-154, approved on 2026-12-15. -->

## Responsibilities

What the plugin owns and offers. Others use it only with `molecular-data` in
`requires` (rule 5.3 of `../../architecture.md`). Defined with STORY-026; the
code follows it.

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|
| Loaded state of the session (patients with analysis, generation, annotation names, number of variants, load running, applied filter) | molecular-data | `useLoadedState`; react to its changes themselves | call `getSnvState` or `loadSnvData` themselves, keep a copy of the state | [catalog molecular-data](../../interfaces/plugins/molecular-data.md) |
| Endpoints of the backend plugin `VariantFilter` | molecular-data (`molecular-data.api`) | use them only through the public API of the plugin | own calls to these endpoints | [catalog molecular-data](../../interfaces/plugins/molecular-data.md) |
| Area "Genetics" (main route `genetics`, slot `molecular-data.genetics`) | molecular-data | hang views into the slot | own main route for molecular data | [catalog molecular-data](../../interfaces/plugins/molecular-data.md) |

## Rules

### 1. Structure

1. `molecular-data` is built like `process-manager`: it owns the main route
   `genetics` ("Genetics") with header and sidebar and its slot
   `molecular-data.genetics`; its own pages are
   sidebar entries, each one a feature. Extension plugins that require it
   hang further entries into the slot.
2. Selecting patients and loading their data is the base of all pages and
   belongs to `molecular-data`, not to a single feature.

### 2. Backend boundary

1. The endpoints of the backend plugin `VariantFilter` belong to
   `molecular-data` (rule 5.1 of `../../architecture.md`). Other plugins use
   them only through its public API. Paths and formats are in the interface
   docs, not here.
2. Filtering, sorting, and paging of variants happen in the backend. The UI
   sends the settings and shows the answer; it does not evaluate filters,
   inheritance modes, or table filters itself.
3. The order of the calls is load, then table pages; a filter run is optional
   and sits between them. Without an applied filter the table shows all
   loaded variants (source `loaded`); `POST /filterSnvData` with the body
   `null` drops the filter and returns to that source. The source follows the
   session state of the backend; the UI does not choose it. The answer
   `snv_cache_not_found` is a state of this order (load again), not a
   failure.
4. Warnings and errors of the backend are told apart by their `code`; their
   text is only shown, never interpreted.

### 3. Patient data

1. Data of the backend contains personal data of patients (name, date of
   birth). It is shown only where the view needs it and is never logged.

### 4. Where state lives

1. Domain state (what the data means) lives in the backend session cache;
   the UI reads it from there and keeps no copy that survives a reload. All
   tabs and windows of a session therefore show the same state. View state
   lives in the URL, in the plugin's store slice (memory only, gone after a
   reload), or is not kept. The slice holds no copy of domain state, only
   what the view adds to it (e.g. differences from the loaded state).
2. When the app starts and when a tab comes back to the foreground, the UI
   asks the backend for the current state.
3. No state of this plugin is kept in browser storage (`sessionStorage`,
   `localStorage`, IndexedDB).
4. A new kind of state is added to this table before it is implemented:

| State | Kind | Lives in |
|---|---|---|
| Loaded patients, generation of the loaded data | domain | backend |
| Roles (index, father, mother) and filter settings | domain | backend, as part of the last applied `FilterSettings` |
| Applied filter and with it the source of the table (`loaded` or `filtered`) | domain | backend (`getSnvState`, `filter`) |
| Load in progress | domain | backend (`getSnvState`, `loading`) |
| Active page | view | URL (path) |
| Sorting and filter of the result table | view | URL or not kept |
| Analyses of a patient (offered for the next load) | domain, read only | backend (`getPatientAnalyses`), API cache per patient, no `refetchOnFocus` |
| Draft of the next load (new patients, chosen analysis per patient, patients to remove) | view | store slice of `molecular-data`, only differences from the loaded state, gone after a reload |
| Answer of the last load of this tab (for telling the own load from a change by another tab) | view | memory of the API cache (`molecular-data.load`), gone after a reload |
| Columns of the variant table (`getSnvColumns`) | domain, read only | backend, API cache per generation |
| Page and page size of the variant list | view | URL (view parameters `page`, `size`) |
| Layout of the variant papers | configuration | plugin settings `variantPaper`, read only through the layout adapter |

## Open

- Backend, not built yet: check whether patients have variant data
  (backend STORY-008, so loading is unchecked), no inheritance mode (`NONE`,
  backend STORY-010).
