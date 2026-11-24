# Scope: plugins/molecular-data

<!-- Rules only for the plugin `molecular-data`, the area for molecular (at
first genetic) data. It talks to the backend plugin `VariantFilter`
(repository `EZF-VariantFilter`). Applies in addition to
../../architecture.md and ../plugins.md. What it offers others is listed in
the responsibilities of ../plugins.md. Draft: the rules below become binding
once the project owner approves them; open points are listed at the end. -->

## Responsibilities

The plugin offers nothing to other plugins yet. The loaded state (patients,
generation, annotation names) is planned as its public API (STORY-026).

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|

## Rules

### 1. Structure

1. `molecular-data` is built like `process-manager`: it owns the main route
   "Genetics" with header and sidebar and its slot; its own pages are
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
3. The order of the calls is load, then filter, then table pages. The answers
   `snv_cache_not_found` and `filtered_result_not_found` are handled as states
   of this order (load again, filter again), not as failures.
4. Warnings and errors of the backend are told apart by their `code`; their
   text is only shown, never interpreted.

### 3. Patient data

1. Data of the backend contains personal data of patients (name, date of
   birth). It is shown only where the view needs it and is never logged.

### 4. Where state lives

1. Domain state (what the data means) lives in the backend session cache;
   the UI reads it from there and keeps no copy that survives a reload. All
   tabs and windows of a session therefore show the same state. View state
   lives in the URL or is not kept.
2. When the app starts and when a tab comes back to the foreground, the UI
   asks the backend for the current state.
3. No state of this plugin is kept in browser storage (`sessionStorage`,
   `localStorage`, IndexedDB).
4. A new kind of state is added to this table before it is implemented:

| State | Kind | Lives in |
|---|---|---|
| Loaded patients, generation of the loaded data | domain | backend |
| Roles (index, father, mother) and filter settings | domain | backend, as part of the last applied `FilterSettings` |
| Active page | view | URL (path) |
| Sorting and filter of the result table | view | URL or not kept |
| Patients chosen but not loaded yet (chips) | view | not kept |

## Open

- Technical name of the main route and the slot.
- The backend endpoint for the current state (STORY-027) does not exist yet;
  the UI is built against a mock until then.
