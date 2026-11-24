# Scope: plugins/variant-filter

<!-- Rules only for the plugin `variant-filter`, the UI of the backend plugin
`VariantFilter` (repository `EZF-VariantFilter`). Applies in addition to
../../architecture.md and ../plugins.md. What it offers others is listed in
the responsibilities of ../plugins.md. Draft: the rules below become binding
once the project owner approves them; open points are listed at the end. -->

## Responsibilities

The plugin offers nothing to other plugins yet.

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|

## Rules

### 1. Backend boundary

1. The endpoints of the backend plugin `VariantFilter` (`/loadSnvData`,
   `/filterSnvData`, `/getSnvTable`) belong to `variant-filter` (rule 5.1 of
   `../../architecture.md`). Other plugins use them only through its public
   API.
2. Filtering, sorting, and paging of variants happen in the backend. The UI
   sends the settings and shows the answer; it does not evaluate filters,
   inheritance modes, or table filters itself.
3. The order of the calls is load, then filter, then table pages. The answers
   `snv_cache_not_found` and `filtered_result_not_found` are handled as states
   of this order (load again, filter again), not as failures.
4. Warnings and errors of the backend are told apart by their `code`; their
   text is only shown, never interpreted.

### 2. Patient data

1. The data of a load contains personal data of patients (name, date of
   birth). It is shown only where the view needs it and is never logged.

## Open

- Whether the plugin `requires` `patient` (current patient as index) or
  selects index and parents itself.
- Pages, features, and sidebar entries of the plugin.
- Where the filter settings live (store slice, URL, or both) and whether a
  filter can be shared as a link (rule 2.5 of `../plugins.md`).
