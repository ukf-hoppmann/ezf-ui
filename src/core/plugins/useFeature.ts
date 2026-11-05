import { useContext } from "react";
import { useLogger } from "../logging/useLogger";
import { PluginIdContext } from "./PluginIdContext";
import type { PluginRegistry } from "./types";
import { usePluginRegistry } from "./usePluginRegistry";

/** Feature names already reported as unknown, per registry, so that a render does not repeat the warning. */
const reported = new WeakMap<PluginRegistry, Set<string>>();

/**
 * Whether a feature of the plugin the component belongs to is active
 * (architecture rule plugins 1.6). Only the own plugin can be asked: other plugins
 * extend the UI through slots. A feature the manifest does not declare is
 * `false` and logged once. Throws outside the area of a plugin and outside a
 * `PluginRegistryProvider`.
 */
export function useFeature(feature: string): boolean {
	const pluginId = useContext(PluginIdContext);
	const registry = usePluginRegistry();
	const logger = useLogger();
	if (pluginId === undefined) throw new Error("useFeature must be used inside the area of a plugin");

	if (registry.features(pluginId).has(feature)) return true;

	if (!registry.declaredFeatures(pluginId).has(feature)) {
		const names = reported.get(registry) ?? new Set<string>();
		const key = `${pluginId}/${feature}`;
		if (!names.has(key)) {
			names.add(key);
			reported.set(registry, names);
			logger.warn({
				action: "use-feature",
				message: `plugin '${pluginId}' asks for the feature '${feature}', which its plugin.json does not declare`,
				data: { plugin: pluginId, feature },
			});
		}
	}
	return false;
}
