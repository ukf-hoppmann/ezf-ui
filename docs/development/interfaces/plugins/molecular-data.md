# Catalog: molecular-data

<!-- Public API of `molecular-data` (`src/plugins/molecular-data`, requires
`patient`, feature `filter`). Others use it only with `molecular-data` in
`requires`. Rules: ../../architecture/plugins/molecular-data.md. Defined with
STORY-026 (spec `docs/todo/items/STORY-026/STORY-026_spec.md`); rows marked
"planned" are not built yet. Backend: plugin `VariantFilter` 0.13.1,
repository `EZF-VariantFilter`, its `docs/techdocs/interfaces.md`. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `useLoadedState` (planned) | the loaded state of the session as the backend reports it: patients with analysis, generation, annotation names, number of variants, `loading`, applied filter; `none` when nothing is loaded | a view needs to know what is loaded | spec STORY-026 |
| main route `genetics`, slot `molecular-data.genetics` | area "Genetics" with header and sidebar; the plugin's own entries are the features (first `filter`) | adding a view that works with the loaded data | spec TASK-127 |
| `molecularDataTestIds` | test ids (so far `filterPage`) | tests | spec TASK-127 |

Endpoints (relative to `api.url`, registered under `molecular-data.api`, used
only inside the plugin): `POST loadSnvData`, `GET getSnvState`,
`POST filterSnvData`, `GET getSnvTable`.
