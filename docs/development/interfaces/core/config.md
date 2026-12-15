# Interface: config

## Purpose

`core` loads two files through replaceable sources and checks them against
their schemas: the app config `config.json` first, the plugin selection
`plugins.json` only for a logged-in user. Plugins read only their own
settings. Fields of the files: `docs/techdocs/configuration.md`. Owner:
`core`, `src/core/config/`; plugin settings: `src/core/plugins/`.

## Use

- Plugins: `usePluginSettings<T>()` from `src/core` returns the checked
  settings of the own plugin (`plugins.<id>.settings`, defaults of the
  plugin's `settingsSchema` filled in), see [plugins](plugins.md).
- Only `src/app/startApp.ts`, in a fixed order:

| Function / type | Meaning |
|---|---|
| `loadAppConfig({ source?, logging?, errors? })` | loads and checks `config.json` (default `FileConfigSource("/config.json")`), passes `logging` to `logging.configure`, returns `AppConfig`; on a `ConfigError` reports it (`action: "load-config"`) and returns `undefined` |
| `loadPluginSelection({ source?, settingsSource?, errors? })` | the same for `plugins.json`, then loads the settings files (below); `action: "load-plugin-selection"`; returns `PluginSelection` or `undefined` |
| `loadConfig(source, validate)` | only load and check; throws `ConfigError` |
| `ConfigSource` | `{ load(): Promise<unknown> }`; a source delivers raw data, `core` checks it. Replaceable (file now, backend later) |
| `FileConfigSource(url)` | `fetch` with `cache: "no-store"` |
| `AppConfig`, `ApiConfig`, `PluginSelection`, `PluginConfig` | types matching the schemas |
| `ConfigError` | `code`, `details` (`path` as JSON pointer, `message`), `cause?` |

### Settings files

`plugins.<id>.settingsFiles` (in `plugins.json`) maps the name of a setting to
the path of a file next to `plugins.json` (relative, no leading `/`, no `..`,
characters `a-zA-Z0-9._/-`). The content of the file is the value of that
setting, without a wrapper. `loadPluginSelection({ source?, settingsSource?, errors? })`
(`resolveSettingsFiles`) loads every file once (in parallel; also for a
plugin that is switched off), puts the value under `settings.<name>`, removes
`settingsFiles` and records the file in `settingsFrom` (to name it in a
message). `settingsSource: (path) => ConfigSource` is the replaceable source
(default `FileConfigSource("/<path>")`). `startApp` passes it as
`pluginSettingsSource`.

A file that cannot be used is no error of the whole selection: the entry gets
`settingsProblem` and its plugin becomes `failed` with the code
`settings-file-unreachable` (not loadable), `settings-file-not-json`, or
`settings-file-conflict` (the setting is in `settings` and in
`settingsFiles`; no file is asked then). A value that violates the
`settingsSchema` is `settings-invalid`, its message names the file. `settingsFrom`
and `settingsProblem` are set by the core only; in the file they are rejected
as unknown fields (`config-invalid`).

## Behavior

- Error codes: `config-unreachable`, `config-not-json`, `config-invalid`,
  `config-unknown-plugin` (from the registry). The notice reads "Die Anwendung
  ist falsch konfiguriert." (`core:config.invalid`) and the start stops.
- Errors in `config.json` do not reach the backend (it accepts logs only
  after login); errors in `plugins.json` do.
- The config holds once per app start; user change, logout, and login reload
  the page.

## Related

- [Catalog core](../core.md), [plugins](plugins.md) (settings and features).
