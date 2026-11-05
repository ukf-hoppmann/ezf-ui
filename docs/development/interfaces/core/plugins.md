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

## Behavior

- Activation from `plugins.json` and manifests alone, before any plugin code
  loads; then parallel dynamic import, registration in topological order of
  `requires`.
- Statuses: `active`, `disabled`, `blocked` (a required plugin is missing),
  `failed`. Codes for `failed`: `id-invalid`, `manifest-invalid`,
  `definition-missing`, `requires-unknown`, `requires-cycle`,
  `import-failed`, `definition-invalid`, `contribution-invalid`,
  `context-parameter-invalid`, `settings-invalid`; for `blocked`:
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
