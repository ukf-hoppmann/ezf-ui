/**
 * Context parameters (architecture rule plugins 2.3): query parameters that a plugin
 * declares in its definition and the core carries over when the view changes,
 * without interpreting them. All other parameters belong to the page that
 * reads them and are dropped (view parameters).
 */
import type { ActivePlugin } from "../plugins/types";

/** The context parameters of the active plugins; each name has exactly one owner (checked by the registry). */
export function contextParameterNames(plugins: readonly ActivePlugin[]): string[] {
	return plugins.flatMap(({ definition }) => definition.contextParameters ?? []);
}

/**
 * The address of a view: `path` with the declared context parameters of the
 * current `search` (every value, in the order of the address) and nothing else.
 * `changes` sets a parameter (a string replaces all its values) or removes it
 * (`undefined`); it may name only declared parameters, so a typo does not
 * pass unnoticed. Path and `search` come as `useLocation` gives them.
 */
export function withContext(
	path: string,
	search: string,
	names: readonly string[],
	changes: Readonly<Record<string, string | undefined>> = {},
): string {
	for (const name of Object.keys(changes)) {
		if (!names.includes(name)) throw new Error(`context parameter '${name}' is not declared by an active plugin`);
	}

	const kept = [...new URLSearchParams(search)].filter(([name]) => names.includes(name) && !Object.hasOwn(changes, name));
	const set = Object.entries(changes).filter((change): change is [string, string] => change[1] !== undefined);
	const query = new URLSearchParams([...kept, ...set]).toString();
	return query === "" ? path : `${path}?${query}`;
}
