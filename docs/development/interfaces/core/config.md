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
| `loadPluginSelection({ source?, errors? })` | the same for `plugins.json`; `action: "load-plugin-selection"`; returns `PluginSelection` or `undefined` |
| `loadConfig(source, validate)` | only load and check; throws `ConfigError` |
| `ConfigSource` | `{ load(): Promise<unknown> }`; a source delivers raw data, `core` checks it. Replaceable (file now, backend later) |
| `FileConfigSource(url)` | `fetch` with `cache: "no-store"` |
| `AppConfig`, `ApiConfig`, `PluginSelection`, `PluginConfig` | types matching the schemas |
| `ConfigError` | `code`, `details` (`path` as JSON pointer, `message`), `cause?` |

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
