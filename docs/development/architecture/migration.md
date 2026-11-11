# Scope: migration (temporary)

Rules for the rebuild of the UI into core and plugins (`EPIC-001` to
`EPIC-004`). They apply in addition to `../architecture.md`. When the rebuild
is finished, this file and its row in the scope table are deleted.

Background and decisions: `../../todo/items/EPIC-001/EPIC-001_notes.md`.

## Rules

### 1. Branch

1. `modularRefactor` holds the most current state. `main` contains nothing
   that is missing here; nothing is ported back into `src_old`.

### 2. Porting from `src_old`

1. Code from `src_old` is copied and adapted to the rules, never taken over
   unchecked.
2. Legacy burden found while porting (outdated or duplicated dependencies,
   workarounds, violations of `../architecture.md`, unstable test selectors)
   MUST be reported to the project owner with a newer or better proposal. The
   owner decides; decided items are listed under "Legacy findings".

### 3. Staging of extension mechanisms

1. Built now, because they are expensive to retrofit: namespaces by plugin id
   for store slices and slots, dynamic loading, resolution of `requires`, the
   replaceable config source (one interface, one implementation), i18n.
2. Built only with their first real consumer (a plugin from `EPIC-002` to
   `EPIC-004`): further slot types, plugin settings, further core domains,
   further fields of the plugin contract. The example plugin tests
   infrastructure and does not justify new mechanisms.

### 4. Old tests

1. The Selenium tests in `src_old/Tests` stay there as reference and are not
   run. New tests follow the `testing` rules of the harness.

## Legacy findings

Decisions that outlast the rebuild name their lasting rule; the others hold
only for the rebuild.

| Finding | Decision |
|---|---|
| `react-router-dom` is installed but not imported; since v7 it only re-exports `react-router`. | Use `react-router` only; remove `react-router-dom`. |
| Production code imports Selenium ids from `src/Tests` (violates rule 1.4). | Test ids are defined by their owner in production code (rule 7). |
| Selenium tests select by React-generated ids such as `_r_3q_`, CSS classes, and text. | Only `data-testid` selectors (rule 7); old tests are not ported unchanged. |
| Tool configuration (`package.json`, `package-lock.json`, `tsconfig*.json`, `eslint.config.js`, `index.html`, `configs/vite/*`) carries old dependencies and paths. | Moved to `src_old/misc/` and created anew; `package.json` keeps name and version. Only dependencies the new code imports are added. |
| `script_collections.txt` holds Mocha commands for the old tests. | Moved to `src_old/misc/`; run commands are described in `tests/README.md`. |
| Root `DOCKERFILE` is an outdated nginx variant that cannot build; `.devcontainer/` builds from it. | Both deleted; `Docker/DOCKERFILE` stays. |
| `.github/workflows/Seleniumtest.yml` ran the old Selenium tests. | Deleted by the owner. |
| `.codex/agents/selenium-e2e-test-author.*` is bound to the old test paths and `data-seleniumtestid`. | Moved to `src_old/misc/.codex/`; its lasting points became rules 7.3 and 7.4. |
| `updateVersion.ts` | Stays; `01-deploy.sh` uses it for version updates. |
| `AuthorizationMiddleware` logs out on 401 and 407; 407 (Proxy Authentication Required) looks unusual. | Correct as is: a browser reported 407 in this case. Take the status codes over from `src_old` unchanged. |
| The sidebar selection lives only in component state, not in the URL; a reload always shows the first entry (violates rule 2.2 of `plugins.md`). | Every sidebar entry is a sub-route with its own URL. Lasting rule: `plugins.md` 2.2. |
| The overview path carries many optional parameters (`Overview/:newPatient?/:firstName?/…`). | The path selects the view only; view state goes into the query (`?`), prefill data for entry links into the fragment (`#`, STORY-011). Lasting rule: `plugins.md` 2.3. |
| Routes carry a `disabled` flag that switches views off in code. | Whether a view exists is decided by plugin activation in the config. |
| Routes carry an `isNavlink` flag that decides whether they show as a tab. | A tab is whatever contributes to the slot `core.main`; the login page lies outside. |
| `setHeaderView` is passed down as a prop. | The active page fills the header through a core hook; the main route switches the area on with `header`. Lasting: responsibilities of `core.md` (page header). |
| `RequireAuth` wraps every route separately. | One guard around the common router node of all views (STORY-005). |
| Views jump to other views by building paths by hand (`'/' + routeInformations.singlePatient.path` in `PatientTable.tsx`, `ProcessOverviewMainView.tsx`). | Paths to own views come from the core helper; jumps between plugins are decided with the first real case. The core builds paths, the owner sets context (rule 2.3 of `plugins.md`): links with context parameters come from `useViewLink` (TASK-046). Lasting: responsibilities of `core.md` (paths and links). |
| `redux` and `@types/react-redux` are direct dependencies next to `@reduxjs/toolkit` and `react-redux`. | Not taken over: `redux` comes transitively with `@reduxjs/toolkit`, and `react-redux` 9 ships its own types (TASK-036). |
| Three API objects with the same base query (`BaseMolgenApi`, `authApi`, `miscApi`); all endpoint names of all features in one central list (`ApiConstants`); the backend address is assembled from host, port, and path. | `core` provides one shared connection (address, cookies, 401/407, failures); every owner builds its own API with its own cache on it, registered under `<id>.api` (rule 1.1 of `plugins.md`, rule 5.1). Lasting: responsibilities of `core.md` (backend connection). The backend address is one complete URL in the app config section `api` (TASK-036). |
| The login button reads "Login with LDAP", but the login runs through Keycloak (OIDC). | Neutral labels "Anmelden"/"Abmelden" in de, en, fr (TASK-036). |
| The login invalidates the patient cache (`CleanCache`). | Dropped: the page reloads after every login and logout, nothing of the previous user stays in memory (TASK-036). Lasting rule: `core.md` 5.2. |
| The light/dark choice lives in a store slice (`ThemeSlice`). | Not in the store: MUI keeps the color scheme itself; the switch follows with TASK-019 (TASK-036). |
| `setCurPatient` also resets process, form, and subform state; patient and processes are mixed in one slice. | `patient` knows no dependent plugins; they react to a change of patient themselves (STORY-006, TASK-047). Lasting rule: `plugins.md` 4.1. |
| The table and the header bar set the patient only in the store and jump without a PIZ; a reload loses it. | The URL is the truth; selecting means navigating with `piz` (TASK-047). Lasting rules: `plugins.md` 2.5, `plugins/patient.md` 1.1. |
| Opening through `?piz=` searches with partial matches and takes the first hit. | Exact resolution of the PIZ; several hits are an error (TASK-047). Lasting rule: `plugins/patient.md` 1.2. |
| `isNewPatient` as global state. | An unsaved patient is not the current patient; the creation is dealt with in TASK-045. Lasting rule: `plugins/patient.md` 1.3. |
| The master data form uses form building blocks and `FieldTypes` of the ProcessManager (`EntryFields`, `IFormField`). | `patient` MUST NOT use the ProcessManager; the form gets its own simple fields in `patient`, shared with the creation (TASK-050, decided 2026-10-20). Shared building blocks in `src/shared` are assessed when the ProcessManager is rebuilt. Lasting rule: `plugins/patient.md` 2.1. |
| Entry `?newPatient=true&firstName=…` for other tools. | Dropped for now; if needed through STORY-011. |
| The validation of a form (`validateEntries.ts`) returns the labels of the invalid fields; two fields with the same label cannot be told apart. | The validation returns the reason per `field_id` (`required`, `regex`, `unique`) (TASK-064, decided 2026-10-22). Lasting rule: `plugins/process-manager.md` 1.2. |
| The regex validation also runs on an empty value (`regex.test(null)` tests the text "null"), so an optional empty field with a pattern is invalid. | The pattern is checked only for a filled value; for an empty required field the required check applies (TASK-064, decided 2026-10-22). Lasting rule: `plugins/process-manager.md` 1.3. |
| `RegExp` objects in the field data (`field_regex_restriction`, `field_regex_validation`). | The data holds the pattern as text; the engine builds the `RegExp` (TASK-064). Lasting rule: `plugins/process-manager.md` 1.4. |
| The label of a subform entry joins the raw `field_value` of the chosen fields: a choice shows its option id, `true` shows as "true", and `false` and `0` are dropped (`&& field_value`). The default label "label : created_at" keeps the seconds. | Choices show their option text (a value that is no option id stays as it is), booleans show "Ja"/"Nein", `false` and `0` stay; the default label has no seconds (TASK-066, decided 2026-10-22). Lasting rule: `plugins/process-manager.md` 2.2. |
| Labels of subform entries are built in the component (`FormRecursionField`), each entry is fetched separately for it. | The skeleton (`getProcessTree`) delivers finished labels; for now it still fetches each entry, later the backend delivers the tree in one call (TASK-066). Lasting rule: `plugins/process-manager.md` 2.1. |
| ProcessBuilder: saving treats any response with a body as an error; responses typed `any`. | Typed result "saved" or "rejected"; success as a short banner, rejection as a dialog (TASK-081, decided 2026-11-02). Lasting rule: `plugins/process-builder.md` 2.1. |
| ProcessBuilder: `console.log` in the save path. | Logging through `useLogger` (responsibilities of `core.md`; TASK-081, decided 2026-11-03). |
| ProcessBuilder: one context of 690 lines holds the template, a working copy of the current form that is written back, a navigation stack, and the preview switch. | Pure, tested functions on the template; one hook `useTemplateDraft()` with one context holds the draft, offers those functions as actions, and knows whether there are unsaved changes; the open form and the mode come from the URL; no working copy, no navigation stack (TASK-081, decided 2026-11-03). Lasting rule: `plugins/process-builder.md` 1.1. |
| ProcessBuilder: circular import (the context imports `initProcess` from the main view). | Creating templates, forms, and fields lives in a module of its own without React (TASK-081, decided 2026-11-03). Lasting rule: `plugins/process-builder.md` 1.2. |
| ProcessBuilder: drag ids are strings with a prefix (`"NewField_<id>"`) split with `split("_")`; the mouse sensor reads its delay from the prefix. | Typed drag data of `@dnd-kit` (`data: { kind, … }`); the delay is set per draggable element (TASK-081, decided 2026-11-03). Lasting rule: `plugins/process-builder.md` 3.1. |
| ProcessBuilder: new templates are named "New Process" (English, in code). | The name starts empty; it is required and checked on save like empty labels (TASK-081, decided 2026-11-03). Lasting rule: `plugins/process-builder.md` 2.3. |
| ProcessBuilder: `created_at` and `changed_at` are sent as `Date.toString()` without time. | Not sent; the backend sets them (TASK-081, decided 2026-11-03). Lasting rule: `plugins/process-builder.md` 2.2. |
| ProcessBuilder: `-1` as position or order ("none yet", inactive fields), which loses the old place of a removed element. | Every element keeps its order, inactive ones too; lists filter by `active` and sort by order; on save the active elements are numbered consecutively; a restored element returns to its old place. Applies to `field_order`, `form_position`, and `position` of options (TASK-081, decided 2026-11-03). Lasting rule: `plugins/process-builder.md` 1.3. |
| ProcessBuilder: loading a template sends one request per form and subform. | One query in the builder's API loads the whole template with one call of `getTreeByProcessId` (`includeInactives=true`); it was assembled from the older endpoints before (TASK-081 decided 2026-11-03, TASK-120 changed it 2026-11-11). |
| ProcessBuilder: fixed English texts in the UI ("Add new option", "Active option"). | i18n in de, en, fr (TASK-081, decided 2026-11-03). Lasting rule: `core.md` 6.1. |
| ProcessBuilder: the label of a subform's form is overwritten with `<field label>_child_form`. | The label is the label of the subform field; the name part stays `<field label>_child_form` (TASK-081, decided 2026-11-03). |
| ProcessBuilder: fields move to another form only through a menu, only between main forms. | Dragging onto a form in the tree, main forms and subforms alike; removed fields are restored the same way (TASK-081, decided 2026-11-03). |

## Open

- Folder structure for configuration in `configs/` (app and per plugin).
- What is taken over from `src_old` (theme, translations).
