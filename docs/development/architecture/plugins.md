# Scope: plugins

<!-- Rules for the plugin contract, navigation and slots, and activation.
Applies to the plugins and to the parts of `core` and `src/app` that implement
the contract. Rules for a single plugin are in plugins/<id>.md. Applies in
addition to ../architecture.md. Rules 1–3 were rules 3, 4, and 6 of
../architecture.md. Rule 3.2 extended for settings files (NEW-settings-files),
approved by the project owner on 2026-12-15 with the spec. -->

## Responsibilities

What plugins offer each other. A plugin uses it only if it lists the owner in
`requires` (rule 5.3 of `../architecture.md`).

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|
| Current patient (`piz`) | patient | `useCurrentPatient`, `usePatientActions`, `RequirePatient`, `PatientField`; `PatientSearch` to pick a patient without making it current; contribute row actions through `patient.row-actions` | read or set `piz` themselves, own patient search or "no patient" notices, own icons or double-click handlers in the patient table | [catalog patient](../interfaces/plugins/patient.md) |
| Loaded molecular data of the session | molecular-data | `useLoadedState`; hang views into `molecular-data.genetics` | call the endpoints of `VariantFilter` themselves, keep a copy of the loaded state | [catalog molecular-data](../interfaces/plugins/molecular-data.md) |
| Form engine and process tree | process-manager | `FormView`, `fieldRegister`, `validateForm`, `ProcessTreeView`, `useGetProcessTreeQuery`, `TemplatePicker`; hang views into `process-manager.processes` | own form rendering, validation, or tree of a process | [catalog process-manager](../interfaces/plugins/process-manager.md) |

## Rules

### 1. Plugin contract

1. Each plugin has a manifest `plugin.json` at its root that declares
   `requires`. It holds data only and is validated against a JSON schema of
   `core`. Each plugin exports exactly one plugin definition from its
   `index.ts`: store slices, its own API (endpoints and cache, built on the
   connection `core` provides), route and slot contributions, action contributions (`actions`), slots it
   provides (`actionSlots`), context parameters it owns, i18n resources, optional settings
   schema.
2. Importing a plugin has no side effects. Registration happens only through
   the definition.
3. The plugin id is the name of its folder, unique, and kebab-case.
4. The app MUST work with any plugin disabled. If a required plugin is
   inactive or fails to load, the dependent plugin is inactive too.
5. Whether a plugin is active is decided from the configuration and the
   manifests alone, before any plugin code is loaded. Plugin code is loaded
   (dynamic import) only when the plugin is active. The definition stays
   light: it references heavy parts (pages, large components) through lazy
   imports.
6. A plugin MAY declare features in its manifest: independently switchable
   parts of the plugin (for example an overview table and an entry form). A
   feature is not a plugin: it shares store slices, endpoints, and owner with
   its plugin, and features do not depend on each other. Route and slot
   contributions of the definition MAY name the feature they belong to; a
   contribution of an inactive feature is not registered, so it is neither
   shown nor reachable by URL. A component asks whether a feature of its own
   plugin is active through `useFeature`; other plugins extend the UI of a
   plugin only through its slots (rule 2).

### 2. Navigation and slots

1. Contributions to the UI of `core` or another plugin happen only through
   slots. The owner declares a slot as `<owner-id>.<name>` with a typed
   contribution shape.
2. First navigation level: `core` main routes. Second level (sidebar):
   sub-routes of the host plugin. Every navigable view MUST be reachable by
   URL.
3. The path of a URL selects the view only. Query parameters are either view
   parameters or context parameters. A view parameter belongs to the page
   that reads it and is dropped when the view changes. A context parameter is
   declared by exactly one plugin in its definition; `core` carries it over on
   every navigation without interpreting it. Only its owner reads and sets a
   context parameter; others use the owner's public API.
4. The start page of a plugin is its first active sub-route. A main route
   whose own page belongs to an inactive feature is not registered. A main
   route with a sidebar stays even when no entry is left; it shows the notice
   for an empty sidebar, so that a misconfiguration is noticed.
5. The URL is the truth for what is shown: selecting something that must
   survive a reload or be shared as a link means navigating, not setting
   state.

Enforced by: the check of the plugin definition and the registry (a name
declared twice, or a name `core` reads itself, makes the plugins concerned
`failed`; `tests/implementation/unit/core/plugins/checkContextParameters.test.ts`,
`createPluginRegistry.contextParameters.test.ts`) and the tests of carrying
over (`tests/implementation/unit/core/navigation/contextParameters.test.ts`,
`createAppRouter.context.test.tsx`). That only the owner reads a context
parameter is not checked mechanically.

### 3. Activation

1. Active plugins are decided at runtime from configuration validated against
   a JSON schema. `core` MUST treat the source as replaceable (file now, API
   or per-user later).
2. Plugin settings live under `plugins.<id>.settings` and are validated
   against the plugin's own schema. A setting MAY instead be kept in a file
   of its own: `plugins.<id>.settingsFiles` maps the name of a setting to the
   path of a file next to `plugins.json`, whose content is the value. Only
   `core` loads these files and puts the values into `settings` before the
   schema check; a plugin sees no difference and never reads such a file
   itself. A setting is in `settings` or in `settingsFiles`, not in both. A
   file that cannot be used fails only its plugin.
3. The active features of a plugin are decided from the configuration
   (`plugins.<id>.features`, a map of feature id to boolean) and the manifest.
   A feature that is not entered with `true` is off, also when `features` is
   missing. An entry the manifest does not declare counts as `false`; it never
   stops the app or a plugin. Unknown entries are shown as a state banner
   (rule 1 of `core.md`) and reported to the backend; declared features that
   are not entered are reported to the backend only. Exactly one function of
   `core` evaluates configuration and manifest; everything else uses its
   result, so the configuration format can change without touching registry,
   hook, or plugins.

### 4. Dependencies between plugins

1. A plugin knows only the plugins it lists in `requires`, never the plugins
   that depend on it. Dependent plugins react to changes of the owner (e.g.
   a change of patient) themselves.

### 5. Folder layout

1. A plugin's root holds only `index.ts`, `plugin.json`, `api.ts`, `types.ts`,
   `testIds.ts`, and the folders `locales` and `pages`. Everything else lives
   in a subfolder named after the feature or concern it belongs to (for
   example `tree`, `form`, `fields`, `overview`). Subfolders MAY import each
   other within the plugin; the public API stays the root `index.ts`
   (`../architecture.md` rule 2).

Not checked mechanically.

## Required on use

| Uses | Read |
|---|---|
| `useCurrentPatient`, `usePatientActions`, `RequirePatient`, `PatientField`, `PatientSearch` | `docs/development/interfaces/plugins/patient/current-patient.md` |
| `patientRowActionsSlot`, `PatientRowAction` | `docs/development/interfaces/plugins/patient/row-actions.md` |
| `useLoadedState` | `docs/development/interfaces/plugins/molecular-data.md` |
| `FormView`, `fieldRegister`, `validateForm`, `replaceFieldValue`, `applyBoolPresets`, `SubformOpenProvider` | `docs/development/interfaces/plugins/process-manager/form-engine.md` |
| `useGetProcessTreeQuery`, `findFormNode`, `ProcessTreeView` | `docs/development/interfaces/plugins/process-manager/process-tree.md` |
| `TemplatePicker`, `invalidateTemplateList` | `docs/development/interfaces/plugins/process-manager/pages.md` |
