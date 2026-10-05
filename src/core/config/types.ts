import type { LoggingConfig } from "../logging/types";

/** The switch of one plugin. Settings follow with the first plugin that needs them. */
export interface PluginConfig {
	enabled: boolean;
}

/**
 * Start view and order of the entries per slot. Views are written
 * `<owner id>/<name>`; `start` may also be a sidebar entry
 * (`<host id>/<host name>/<owner id>/<name>`). Every other key is a slot
 * (`core.main`) whose value lists the entries in order.
 */
export type NavigationConfig = { start?: string } & { [slot: string]: string[] | string | undefined };

/** The app config; matches `appConfig.schema.json`. */
export interface AppConfig {
	logging?: LoggingConfig;
	navigation?: NavigationConfig;
	/** Keyed by plugin id; a plugin that is missing is switched off. */
	plugins: Record<string, PluginConfig>;
}

/** Where the app config comes from. Returns the raw data; the core checks it. */
export interface ConfigSource {
	load(): Promise<unknown>;
}
