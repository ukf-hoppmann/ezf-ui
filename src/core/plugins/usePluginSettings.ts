import { useContext } from "react";
import { PluginIdContext } from "./PluginIdContext";
import { usePluginRegistry } from "./usePluginRegistry";

/**
 * The checked settings of the plugin the component belongs to (architecture
 * rule plugins 3.2), defaults filled in; empty for a plugin without a settings schema.
 * Only the own plugin can be asked. `T` is the shape the plugin's schema
 * describes; the core cannot check it. Throws outside the area of a plugin,
 * outside a `PluginRegistryProvider`, and for a plugin that is not active.
 */
export function usePluginSettings<T extends object = Record<string, unknown>>(): Readonly<T> {
	const pluginId = useContext(PluginIdContext);
	const registry = usePluginRegistry();
	if (pluginId === undefined) throw new Error("usePluginSettings must be used inside the area of a plugin");

	const plugin = registry.active().find((candidate) => candidate.id === pluginId);
	if (!plugin) throw new Error(`usePluginSettings: plugin '${pluginId}' is not active`);
	return plugin.settings as Readonly<T>;
}
