import type { BannerSettings } from "../banners/types";
import type { ConnectionSettings } from "../backend/types";
import type { LoggingConfig } from "../logging/types";
import type { AppLinks } from "../menu/types";

/** The switch and the settings of one plugin. */
export interface PluginConfig {
	enabled: boolean;
	/** Feature id to switch; a feature that is not entered with `true` is off. Names are not checked here. */
	features?: Record<string, boolean>;
	/** Settings of the plugin (architecture rule plugins 3.2); checked against the schema of its definition, not here. */
	settings?: Record<string, unknown>;
	/**
	 * In `plugins.json` only: setting name -> path of a file (relative to `plugins.json`) whose
	 * content is the value of that setting. `loadPluginSelection` loads the files, puts the
	 * values into `settings` and removes this field, so later code never sees it.
	 */
	settingsFiles?: Record<string, string>;
	/** Set by `loadPluginSelection`, never in the file: setting name -> file its value came from; only to name the file in a message. */
	settingsFrom?: Record<string, string>;
	/** Set by `loadPluginSelection`, never in the file: why the settings files of this plugin cannot be used; the plugin becomes `failed` with this code. */
	settingsProblem?: SettingsProblem;
}

/** A settings file that cannot be used; the codes are plugin status codes. */
export interface SettingsProblem {
	code: "settings-file-unreachable" | "settings-file-not-json" | "settings-file-conflict";
	/** For log and diagnosis; English. */
	message: string;
}

/**
 * Start view and order of the entries per slot. Views are written
 * `<owner id>/<name>`; `start` may also be a sidebar entry
 * (`<host id>/<host name>/<owner id>/<name>`). Every other key is a slot
 * (`core.main`) whose value lists the entries in order.
 */
export type NavigationConfig = { start?: string } & { [slot: string]: string[] | string | undefined };

/** The backend the application talks to. */
export interface ApiConfig {
	/** Complete address without a slash at the end; the address of an endpoint is `<url>/<endpoint>`. */
	url: string;
	/** How long the address remembered before the login is valid, in minutes; 10 if missing. */
	returnToMaxAgeMinutes?: number;
	/** What happens when the backend does not answer; the defaults apply to missing fields. */
	connection?: Partial<ConnectionSettings>;
}

/** The app config (`config.json`), loaded first; matches `appConfig.schema.json`. */
export interface AppConfig {
	api: ApiConfig;
	logging?: LoggingConfig;
	/** Settings for the banners under the app bar; the defaults apply without the section. */
	banners?: BannerSettings;
	/** Fixed links of the app menu; without a link there is no entry. */
	links?: AppLinks;
}

/** The plugin selection (`plugins.json`), loaded after the login; matches `pluginSelection.schema.json`. */
export interface PluginSelection {
	navigation?: NavigationConfig;
	/** Keyed by plugin id; a plugin that is missing is switched off. */
	plugins: Record<string, PluginConfig>;
}

/** Where a config file comes from. Returns the raw data; the core checks it. */
export interface ConfigSource {
	load(): Promise<unknown>;
}
