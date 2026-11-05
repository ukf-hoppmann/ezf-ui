import type { PluginConfig } from "../config/types";
import type { FeatureFinding, FeatureFindings } from "./types";

export interface FeatureResolution {
	/** For every plugin in `declared`: its active features. */
	active: Map<string, ReadonlySet<string>>;
	findings: FeatureFindings;
}

const byPluginAndFeature = (left: FeatureFinding, right: FeatureFinding) =>
	left.plugin.localeCompare(right.plugin) || left.feature.localeCompare(right.feature);

/**
 * Decides from the config and the manifests which features are active
 * (architecture rule plugins 3.3). The only place that knows the config format of
 * the features. A declared feature is active only if its entry is `true`;
 * everything else is off. An entry the manifest does not declare is `unknown`
 * and counts as `false`, a declared feature without an entry is `notEntered`.
 * Never throws: findings are returned, the caller reports them.
 *
 * @param config `plugins` of the plugin selection.
 * @param declared Per plugin the features its manifest declares.
 */
export function resolveFeatures(
	config: Readonly<Record<string, PluginConfig>>,
	declared: ReadonlyMap<string, readonly string[]>,
): FeatureResolution {
	const active = new Map<string, ReadonlySet<string>>();
	const unknown: FeatureFinding[] = [];
	const notEntered: FeatureFinding[] = [];

	for (const [plugin, features] of declared) {
		const entries = Object.hasOwn(config, plugin) ? (config[plugin]?.features ?? {}) : {};
		const on = new Set<string>();

		for (const feature of features) {
			if (!Object.hasOwn(entries, feature)) notEntered.push({ plugin, feature });
			else if (entries[feature] === true) on.add(feature);
		}
		for (const feature of Object.keys(entries)) {
			if (!features.includes(feature)) unknown.push({ plugin, feature });
		}
		active.set(plugin, on);
	}

	return { active, findings: { unknown: unknown.sort(byPluginAndFeature), notEntered: notEntered.sort(byPluginAndFeature) } };
}
