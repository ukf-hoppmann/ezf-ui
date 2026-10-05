const kebabCase = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The slots that exist; `core.main` holds the tabs. Sidebar slots follow with TASK-017. */
const knownSlots: readonly string[] = ["core.main"];

const layoutSwitches = ["header", "sidebar"];

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A component is a function or an object such as `memo(...)` or `forwardRef(...)` (MUI icons). */
function isComponent(value: unknown): boolean {
	return typeof value === "function" || isObject(value);
}

export interface CheckContributionsOptions {
	/** Names the owner must not use, e.g. `link` and `login` for the core. */
	reservedNames?: readonly string[];
}

/**
 * Checks the contributions of a plugin definition (or of the core) at
 * runtime; the types of `definePlugin` do not reach a plugin that was built
 * wrong. Returns the problems, English, each naming the contribution; an empty
 * list means the contributions are valid.
 */
export function checkContributions(contributions: unknown, { reservedNames = [] }: CheckContributionsOptions = {}): string[] {
	if (contributions === undefined) return [];
	if (!Array.isArray(contributions)) return ["`contributions` is no list"];

	const problems: string[] = [];
	const seen = new Set<string>();

	contributions.forEach((contribution: unknown, index) => {
		if (!isObject(contribution)) {
			problems.push(`contribution #${index} is no object`);
			return;
		}
		const { slot, name, title, icon, page, layout } = contribution;
		const label = typeof name === "string" && name !== "" ? `contribution '${name}'` : `contribution #${index}`;
		const problem = (message: string) => problems.push(`${label}: ${message}`);

		if (typeof slot !== "string" || !knownSlots.includes(slot)) problem(`the slot '${String(slot)}' is unknown`);
		if (typeof name !== "string" || name === "") problem("`name` is missing");
		else if (!kebabCase.test(name)) problem("`name` is not kebab-case");
		else if (reservedNames.includes(name)) problem("the name is reserved");
		if (typeof title !== "string" || title === "") problem("`title` is missing");
		if (!isComponent(icon)) problem("`icon` is no component");
		if (typeof page !== "function") problem("`page` is no function");

		if (layout !== undefined) {
			if (!isObject(layout)) problem("`layout` is no object");
			else {
				for (const [key, value] of Object.entries(layout)) {
					if (!layoutSwitches.includes(key)) problem(`\`layout.${key}\` is unknown`);
					else if (typeof value !== "boolean") problem(`\`layout.${key}\` is no boolean`);
				}
				if (layout.sidebar === true) problem("`layout.sidebar` is not supported yet");
			}
		}

		if (typeof slot === "string" && typeof name === "string") {
			const key = `${slot}/${name}`;
			if (seen.has(key)) problem(`the name is used twice in '${slot}'`);
			seen.add(key);
		}
	});

	return problems;
}
