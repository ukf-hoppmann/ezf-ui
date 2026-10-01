import type { LoggingConfig } from "../logging/types";

/** The switch of one plugin. Settings follow with the first plugin that needs them. */
export interface PluginConfig {
	enabled: boolean;
}

/** The app config; matches `appConfig.schema.json`. */
export interface AppConfig {
	logging?: LoggingConfig;
	/** Keyed by plugin id; a plugin that is missing is switched off. */
	plugins: Record<string, PluginConfig>;
}

/** Where the app config comes from. Returns the raw data; the core checks it. */
export interface ConfigSource {
	load(): Promise<unknown>;
}
