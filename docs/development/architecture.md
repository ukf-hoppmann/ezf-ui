# Architecture rules

<!-- Binding architecture of this project. Always English; MUST, SHOULD, and
MAY have their RFC 2119 meaning. Keep this file short: rules that apply to the
whole project only. Rules for one area go into a scope file. A rule that can
be checked mechanically names its test, e.g. "Enforced by:
tests/architecture/test_layers.py". -->

## Rules

The UI mirrors the backend: a small `core` plus plugins that are switched on
or off at runtime. This file holds the rules for the whole project; what
`core`, `shared`, and the plugins offer and what others must not build
themselves is in the scopes below. Rules 3, 4, 6, 10, and 11 moved to the
scopes `plugins` and `core`; their numbers are not reused.

### 0. Legacy code

1. `src_old` is a read-only reference. Nothing imports from it; code is
   copied and adapted, not referenced.

Enforced by: ESLint rule `architecture/boundaries`
(`configs/eslint/architectureBoundaries.ts`; tests in
`tests/implementation/unit/configs/eslint/`).

### 1. Layers and dependency direction

1. Code lives in exactly one layer: `src/app` (composition root),
   `src/core`, `src/shared`, `src/plugins/<plugin-id>`.
2. Allowed imports: `shared` → third-party only; `core` → `shared`;
   `plugins` → `core`, `shared`, and the plugins listed in its `requires`;
   `app` → `core` and plugin entry points.
3. `core` MUST NOT import from any plugin. Only `src/app` knows the plugin
   catalogue.
4. Production code MUST NOT import test code.

Enforced by: ESLint rule `architecture/boundaries` (rules 1.2–1.4; see rule
0). Imports between plugins are allowed only into the public API of plugins
listed in the importer's `plugin.json` `requires`.

### 2. Public API

1. `core`, `shared`, and every plugin expose their public API only through
   the `index.ts` at their root; a plugin's manifest `plugin.json` is read
   only by `src/app`. Deep imports into another layer or plugin are
   forbidden.

Enforced by: ESLint rule `architecture/boundaries` (see rule 0). Tests are
not production code and may import internals from `src`.

### 5. State ownership

1. Every global store slice and every API endpoint has exactly one owner
   (`core` or one plugin), registered under the owner's id. Others use only
   the owner's public selectors, hooks, actions, and endpoints.
2. `src/shared` MUST NOT hold global store state; it MAY provide interaction
   mechanisms (hooks, events, factories) and local component state.
3. State and endpoints used by `core` belong to `core`. A plugin that cannot
   work without another plugin lists it in `requires` and uses that plugin's
   state and endpoints through its public API. Plugins that do not depend on
   each other but share state or endpoints get them from a shared plugin they
   all require (it MAY have no UI of its own); otherwise each plugin brings
   its own. A plugin shares state and endpoints only through its public API,
   and only with plugins that list it in `requires`.

### 7. Test ids

1. Every element that a UI test interacts with or reads MUST carry a stable
   test id in the attribute `data-testid`. Generated ids (React `useId`, MUI
   auto ids), CSS classes, visible text, and DOM position MUST NOT be used as
   selectors.
2. A test id has the form `<owner-id>.<element>` (kebab-case parts). Its owner
   (`core` or a plugin) defines it as a constant in production code and
   exports it through its public API; tests import it from there. An element
   the owner generates for each contribution (e.g. a navigation tab) appends
   the identity of the contribution as further dot-separated parts,
   `<owner-id>.<element>.<…>`; the owner exports a function that builds these
   ids.
3. If an element a test needs has no test id, the test MUST NOT fall back to
   another selector; the missing id is added to the owner's code.
4. Exception: inside third-party components that cannot carry a test id
   (e.g. AG Grid cells), their own stable attributes (`col-id`, `data-ref`)
   MAY be used, scoped below an element with a test id.

### 8. Test tools

1. Unit and integration tests use Vitest; system tests use Selenium and
   select elements only by test id (rule 7).
2. A functional test uses Vitest for a single function and Selenium for a UI
   flow.

### 9. Dependencies

1. A new direct dependency (`dependencies` or `devDependencies` in
   `package.json`) MUST be approved by the project owner before it is
   installed. The request names the package, its purpose, and whether it is
   needed at runtime or only for development. This includes type packages
   (`@types/*`) and peer dependencies that must be installed explicitly.
2. Transitive dependencies that npm installs on its own are not covered.

### 12. Reuse before building

1. Before a function, component, or helper is built, the responsibilities
   tables of the scopes are checked (`core`, `shared`, and `plugins` for what
   the plugins in `requires` offer). What exists MUST be used.
2. If it does not fit, it is extended at its owner; it is not worked around
   or copied.
3. What two owners need goes into `src/shared` if it has no domain
   knowledge, otherwise into the plugin that owns the domain (rule 5.3).
4. A change that adds, changes, or removes something others use updates the
   row in the owner's responsibilities table in the same change.

Not checked mechanically.

## Scopes

<!-- Areas with additional rules in architecture/<Scope>.md. A scope applies
in addition to this file, never instead of it. Paths: patterns relative to
the project root in backticks, comma-separated; `*` stays within one path
part, `**` spans any number of parts. Example row:
| llm-integration | `src/llm/**`, `src/prompts/*.py` | Model calls and prompts | -->

| Scope | Paths | Required reading | Covers |
|---|---|---|---|
| core | `src/**` | `docs/development/interfaces/core.md` | Services of `core` every layer uses, messages, errors of requests |
| shared | `src/**` | `docs/development/interfaces/shared.md` | What belongs into `src/shared`, its building blocks |
| plugins | `src/plugins/**`, `src/core/plugins/**`, `src/core/navigation/**`, `src/core/config/**`, `src/app/**` |  | Plugin contract, navigation and slots, activation, what plugins offer each other |
| plugins/patient | `src/plugins/patient/**` | `docs/development/interfaces/plugins/patient.md` | Current patient |
| plugins/process-manager | `src/plugins/process-manager/**`, `src/plugins/process-builder/**` | `docs/development/interfaces/plugins/process-manager.md` | Form engine and process tree, also for the builder |
| plugins/process-builder | `src/plugins/process-builder/**` | `docs/development/interfaces/plugins/process-builder.md` | Draft, saving, and dragging in the template editor |
| plugins/molecular-data | `src/plugins/molecular-data/**` | `docs/development/interfaces/plugins/molecular-data.md` | Area "Genetics": selecting and loading patients' data, filtering and showing it through the backend plugin `VariantFilter` |
| migration | `src/**`, `src_old/**`, `tests/**`, `configs/**`, `package.json` |  | Temporary rules for the rebuild into core and plugins |

## Required on use

<!-- Files that must be read in full before new code uses certain
identifiers. The tables for `core` and `shared` are in their scope files
(they apply to all of `src/**`). -->

| Uses | Read |
|---|---|

## Inherited rules

<!-- Only in a repository with subprojects: rules of another project that
apply here as well, e.g. the core's rules for a plugin. Project: a name from
[projects] of the root config, or root. Rules in backticks: architecture.md
(that project's main rules file) or scope names of that project; an inherited
scope applies regardless of its path patterns. Nothing is inherited further.
If an inherited rule contradicts a rule of this project, this project's rule
wins and the conflict is named. Example row:
| root | `architecture.md`, `plugin-api` | -->

| Project | Rules |
|---|---|

## Changing these rules

These rules are guidelines the project owner may deliberately break. If a
requirement or design does not fit them, the AI names the conflict and
proposes solutions, and the project owner decides (skill
`claude-harness:conflicts`). A change to this file or a scope file becomes
binding only after the project owner approves it.
