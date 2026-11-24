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

## Open

- Technical name of the main route and the slot.
- What `patient` must offer for the selection of patients.
- What survives a reload of the page (URL, backend endpoint).
