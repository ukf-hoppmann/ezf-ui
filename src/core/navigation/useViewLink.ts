import { useCallback, useMemo } from "react";
import { useLocation } from "react-router";
import { usePluginRegistry } from "../plugins/usePluginRegistry";
import { contextParameterNames, withContext } from "./contextParameters";
import { viewPath } from "./paths";

/** A view: a main route, or an entry of the sidebar of `host`; see `viewPath`. */
export interface ViewTarget {
	ownerId: string;
	name: string;
	host?: { ownerId: string; name: string };
}

/** Context parameters to set (a string replaces the current value) or to remove (`undefined`). */
export type ContextChanges = Readonly<Record<string, string | undefined>>;

/**
 * Builds links to views for plugins (architecture rule plugins 2.3): the path of
 * `target` (the current view if missing) with the context parameters of the
 * current address, view parameters dropped. `context` sets or removes single
 * context parameters; it may name only parameters that an active plugin
 * declares, otherwise the link throws. By convention only the owner of a
 * parameter sets it; everyone else uses the owner's public API. Needs a
 * `PluginRegistryProvider` and a router above it.
 */
export function useViewLink(): (target?: ViewTarget, context?: ContextChanges) => string {
	const registry = usePluginRegistry();
	const { pathname, search } = useLocation();
	const names = useMemo(() => contextParameterNames(registry.active()), [registry]);

	return useCallback(
		(target, context) => {
			const path = target ? viewPath(target.ownerId, target.name, target.host) : pathname;
			return withContext(path, search, names, context);
		},
		[names, pathname, search],
	);
}
