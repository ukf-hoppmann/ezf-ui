# Interface: plugins

## Purpose

How a plugin is built and registered: manifest, definition, features,
settings, and the registry that decides which plugins are active. Rules:
[plugins scope](../../architecture/plugins.md). Owner: `core`,
`src/core/plugins/`; catalogue and start: `src/app/plugins/`.

## Use

```
src/plugins/<id>/
  plugin.json   manifest: data only, read only by src/app
  index.ts      export `plugin` (definition) + public API for dependent plugins
```

- Manifest: `{ "requires": ["patient"], "features": ["table"] }`; `requires`
  required (may be empty), `features` optional, both unique and kebab-case,
  no other fields. Schema: `src/core/plugins/pluginManifest.schema.json`.
- Definition: exactly one named export `plugin = definePlugin({ … })`;
  importing has no side effects; pages and large components only through
  `() => import(...)`.

| Field | Required | Meaning |
|---|---|---|
| `i18n` | yes | texts in `de`, `en`, `fr`; namespace `<id>`, used with `useTranslation("<id>")` |
| `contributions` | no | tabs and sidebar entries ([navigation](navigation.md)) |
| `actionSlots` | no | names (kebab-case, without prefix) of the action slots the plugin offers; full name `<id>.<name>` ([action slots](#action-slots)) |
| `actions` | no | contributions to action slots of the plugin itself or of a plugin it requires ([action slots](#action-slots)) |
| `contextParameters` | no | query parameters the plugin owns, e.g. `["piz"]` |
| `reducer` | no | the plugin's slice ([store](store.md)) |
| `api` | no | the plugin's API from `createPluginApi` ([connection](connection.md)) |
| `settingsSchema` | no | JSON Schema (Draft-07, `type: "object"`) of `plugins.<id>.settings`, with defaults |

- In components of the own plugin: `useFeature("<feature>")` (only features
  of the own plugin; an undeclared one returns `false` and logs a warning),
  `usePluginSettings<T>()` (checked settings, defaults filled in).
- The ids `core` and `dev` are reserved. Template: `src/plugins/example/`;
  `example-addon` hangs an entry into its sidebar; `layout-*` show the layout
  variants.
- Only `src/app`: `createPluginRegistry({ config, catalogue, i18n, logger })`,
  `PluginRegistryProvider`, `usePluginRegistry()`, `reportFeatureFindings`,
  `PluginErrorNotice`.

## Action slots

An action slot is a place in the UI of a plugin where other plugins add
actions (icons, buttons). It creates no route and no navigation entry; the
owner of the slot decides how the actions look and what extra fields they have.

- Offer: `actionSlots: ["row-actions"]` in the definition of `patient` offers
  `patient.row-actions`. A name must be kebab-case, unique, and not the name of
  an own main route with a sidebar (that would be the same slot name).
- Contribute: `actions: [{ slot: "patient.row-actions", name, title, icon,
  feature?, …extra }]`. `name` is kebab-case and unique per contributor and
  slot; `title` is a translation key in the namespace of the contributor;
  `feature` is a feature of the contributor (as for navigation
  contributions). The slot owner must be the plugin itself or in its
  `requires`, and must offer the slot. `core` checks and passes on only
  `ActionContribution`; the owner types the extra fields (`Extra`), checks them
  on use, and ignores invalid ones with a log entry.
- Check: a wrong form gives `definition-invalid`; an owner that is not
  required or a slot the owner does not offer gives `failed` with
  `contribution-invalid`. An action of an inactive feature is left out, the
  plugin stays active. Without the owner the contributor is blocked anyway.
- Read: `useSlotActions<Extra>(slot)` (or `registry.actions(slot)`) returns
  `SlotAction<Extra>[]` (`{ ownerId, action }`, `ownerId` = contributor, for
  the namespace of `title` and test ids). Order: actions of the slot owner
  first, then the other plugins by id, each in definition order. The list is
  frozen and has a stable identity per registry and slot; unknown slot: empty.

```ts
// patient/index.ts
export interface RowAction extends ActionContribution { primary?: boolean }
plugin = definePlugin({ i18n, actionSlots: ["row-actions"] });
// process-manager/index.ts (requires patient)
plugin = definePlugin({ i18n, actions: [{ slot: "patient.row-actions", name: "open-processes",
  title: "action.openProcesses", icon: AccountTreeIcon, feature: "processes", primary: true }] });
// in patient: const actions = useSlotActions<{ primary?: boolean }>("patient.row-actions");
```

## Behavior

- Activation from `plugins.json` and manifests alone, before any plugin code
  loads; then parallel dynamic import, registration in topological order of
  `requires`.
- Statuses: `active`, `disabled`, `blocked` (a required plugin is missing),
  `failed`. Codes for `failed`: `id-invalid`, `manifest-invalid`,
  `definition-missing`, `requires-unknown`, `requires-cycle`,
  `import-failed`, `definition-invalid`, `contribution-invalid`,
  `context-parameter-invalid`, `settings-invalid`, `settings-file-unreachable`,
  `settings-file-not-json`, `settings-file-conflict` (a file of
  `plugins.<id>.settingsFiles`, see [config](config.md)); for `blocked`:
  `requires-failed`, `requires-disabled`. Failures are logged and shown once
  after the start in one notice; an unknown plugin id in the config stops the
  start.
- Features: active only with `true` in `plugins.<id>.features`; only
  `resolveFeatures` knows that format. Contributions of inactive features are
  removed before registration. Unknown entries give one state banner and a
  log entry; declared but not entered features only a log entry.
- The registry does not change at runtime; a changed config applies after a
  reload.

## Related

- [Catalog core](../core.md), [navigation](navigation.md),
  [config](config.md), [store](store.md).
