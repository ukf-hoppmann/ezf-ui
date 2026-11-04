import type { ActivePlugin, PluginDefinition, PluginRegistry, PluginStatus } from "../../src/core/plugins/types";

/** Empty texts for a plugin of a test that shows none. */
export const emptyI18n = { de: {}, en: {}, fr: {} };

/**
 * A plugin as the registry reports it as active. Without `definition` it has no
 * contributions and no texts; `features` are its active features. For tests that
 * need a plugin of their own shape (ids, slots, context parameters) that no real
 * plugin has; a real plugin is registered with its own definition,
 * `activePlugin("patient", plugin)`.
 */
export function activePlugin(id: string, definition: Partial<PluginDefinition> = {}, features: Iterable<string> = []): ActivePlugin {
	return { id, definition: { i18n: emptyI18n, ...definition }, features: new Set(features), settings: {} };
}

/**
 * A registry over `active` plugins. Their status is `active`, `others` adds the
 * statuses of plugins that are not active. The feature answers follow the
 * features of the active plugins; there are no findings.
 */
export function fakeRegistry(active: readonly ActivePlugin[] = [], others: readonly PluginStatus[] = []): PluginRegistry {
	const statuses = [...active.map(({ id }): PluginStatus => ({ id, status: "active" })), ...others];
	const featuresOf = (pluginId: string): ReadonlySet<string> => active.find(({ id }) => id === pluginId)?.features ?? new Set();
	return {
		active: () => active,
		statuses: () => statuses,
		features: featuresOf,
		featureFindings: () => ({ unknown: [], notEntered: [] }),
		declaredFeatures: featuresOf,
	};
}
