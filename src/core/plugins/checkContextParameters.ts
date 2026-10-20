const kebabCase = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Query parameters the core reads itself; no plugin may declare them as context parameters. */
export const coreParameters: readonly string[] = ["lng"];

/**
 * Checks the field `contextParameters` of a plugin definition at runtime; the
 * types of `definePlugin` do not reach a plugin that was built wrong. Returns
 * the problems, English, each naming the parameter; an empty list means the
 * field is valid. Whether another plugin declares a name as well is checked
 * by the registry, which knows all plugins.
 */
export function checkContextParameters(value: unknown): string[] {
	if (value === undefined) return [];
	if (!Array.isArray(value)) return ["`contextParameters` is no list"];

	const problems: string[] = [];
	const seen = new Set<string>();

	value.forEach((name: unknown, index) => {
		if (typeof name !== "string") problems.push(`context parameter #${index} is no string`);
		else if (name === "") problems.push(`context parameter #${index} is empty`);
		else if (!kebabCase.test(name)) problems.push(`context parameter '${name}' is not kebab-case`);
		else if (coreParameters.includes(name)) problems.push(`context parameter '${name}' is reserved for the core`);
		else if (seen.has(name)) problems.push(`context parameter '${name}' is declared twice`);
		else seen.add(name);
	});

	return problems;
}

/**
 * Finds the names that several plugins declare. `declared` maps a plugin id to
 * the context parameters of its (valid) definition. Returns, for every plugin
 * concerned, the English message naming each such name and all plugins that
 * declare it: no plugin keeps a name another one claims, so the conflict is
 * seen on every side and the namespace gets fixed.
 */
export function findContextParameterConflicts(declared: ReadonlyMap<string, readonly string[]>): Map<string, string> {
	const owners = new Map<string, string[]>();
	for (const [id, names] of [...declared].sort(([left], [right]) => left.localeCompare(right))) {
		for (const name of new Set(names)) owners.set(name, [...(owners.get(name) ?? []), id]);
	}

	const messages = new Map<string, string[]>();
	for (const [name, ids] of owners) {
		if (ids.length < 2) continue;
		const message = `context parameter '${name}' is declared by several plugins: ${ids.join(", ")}; each name needs exactly one owner`;
		for (const id of ids) messages.set(id, [...(messages.get(id) ?? []), message]);
	}
	return new Map([...messages].map(([id, list]) => [id, list.join("; ")]));
}
