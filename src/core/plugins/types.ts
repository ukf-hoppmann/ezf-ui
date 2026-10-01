import type { SupportedLanguage } from "../i18n/initI18n";

/** The manifest `plugin.json` of a plugin; matches `pluginManifest.schema.json`. */
export interface PluginManifest {
	/** Ids of the plugins this plugin needs. */
	requires: string[];
}

/**
 * What a plugin contributes, exported as `plugin` from its `index.ts`.
 * Routes, slots and store slices follow with STORY-004 and STORY-005.
 */
export interface PluginDefinition {
	/** Texts per language; registered in the namespace `<plugin id>`. */
	i18n: Record<SupportedLanguage, Record<string, unknown>>;
}
