/** The manifest `plugin.json` of a plugin; matches `pluginManifest.schema.json`. */
export interface PluginManifest {
	/** Ids of the plugins this plugin needs. */
	requires: string[];
}
