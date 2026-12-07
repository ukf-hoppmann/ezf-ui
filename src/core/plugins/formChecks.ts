/** Small checks of the form of a plugin definition, shared by `checkContributions` and `checkActions`. */

export const kebabCase = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A component is a function or an object such as `memo(...)` or `forwardRef(...)` (MUI icons). */
export function isComponent(value: unknown): boolean {
	return typeof value === "function" || isObject(value);
}
