import { mainSlot, parseSlot } from "./contributions";
import { isComponent, isObject, kebabCase } from "./formChecks";

interface CheckActionsInput {
	actionSlots?: unknown;
	actions?: unknown;
	/** The contributions of the same plugin, to find main routes with a sidebar; not checked here (see `checkContributions`). */
	contributions?: unknown;
}

/** The names of the main routes with a sidebar; their slot is `<id>.<name>`, so an action slot must not use the same name. */
function sidebarNames(contributions: unknown): string[] {
	if (!Array.isArray(contributions)) return [];
	return contributions.flatMap((contribution: unknown) => {
		if (!isObject(contribution) || contribution.slot !== mainSlot || typeof contribution.name !== "string") return [];
		const { layout } = contribution;
		return isObject(layout) && layout.sidebar === true ? [contribution.name] : [];
	});
}

function checkActionSlots(actionSlots: unknown, contributions: unknown): string[] {
	if (actionSlots === undefined) return [];
	if (!Array.isArray(actionSlots)) return ["`actionSlots` is no list"];

	const problems: string[] = [];
	const seen = new Set<string>();
	const reserved = sidebarNames(contributions);

	actionSlots.forEach((slot: unknown, index) => {
		if (typeof slot !== "string") {
			problems.push(`action slot #${index} is no string`);
			return;
		}
		if (!kebabCase.test(slot)) problems.push(`action slot '${slot}' is not kebab-case`);
		else if (seen.has(slot)) problems.push(`action slot '${slot}' is listed twice`);
		else if (reserved.includes(slot)) problems.push(`action slot '${slot}' is also the name of a main route with a sidebar`);
		seen.add(slot);
	});

	return problems;
}

/** A slot of an action is `<owner id>.<name>`, both parts kebab-case; `core.main` has no actions, the registry rejects it. */
function isActionSlot(value: unknown): value is string {
	if (typeof value !== "string") return false;
	const parts = parseSlot(value);
	return parts !== undefined && kebabCase.test(parts.hostId) && kebabCase.test(parts.hostName);
}

/**
 * Checks the action slots a plugin offers and the actions it contributes at
 * runtime; the types of `definePlugin` do not reach a plugin that was built
 * wrong. `features` are those the manifest declares. Returns the problems,
 * English, each naming the action or slot; an empty list means the form is
 * valid. Fields of an action beyond the general ones are not looked at. Whether
 * the slot exists and the plugin may use it is checked by the registry.
 */
export function checkActions({ actionSlots, actions, contributions }: CheckActionsInput, features: readonly string[] = []): string[] {
	const problems = checkActionSlots(actionSlots, contributions);
	if (actions === undefined) return problems;
	if (!Array.isArray(actions)) return [...problems, "`actions` is no list"];

	const seen = new Set<string>();

	actions.forEach((action: unknown, index) => {
		if (!isObject(action)) {
			problems.push(`action #${index} is no object`);
			return;
		}
		const { slot, name, title, icon, feature } = action;
		const label = typeof name === "string" && name !== "" ? `action '${name}'` : `action #${index}`;
		const problem = (message: string) => problems.push(`${label}: ${message}`);

		if (!isActionSlot(slot)) problem(`the slot '${String(slot)}' is not of the form <owner id>.<name>`);
		if (typeof name !== "string" || name === "") problem("`name` is missing");
		else if (!kebabCase.test(name)) problem("`name` is not kebab-case");
		if (typeof title !== "string" || title === "") problem("`title` is missing");
		if (!isComponent(icon)) problem("`icon` is no component");
		if (feature !== undefined) {
			if (typeof feature !== "string" || !kebabCase.test(feature)) problem("`feature` is not a kebab-case name");
			else if (!features.includes(feature)) problem(`the feature '${feature}' is not declared in plugin.json`);
		}

		if (typeof slot === "string" && typeof name === "string") {
			const key = `${slot}/${name}`;
			if (seen.has(key)) problem(`the name is used twice in '${slot}'`);
			seen.add(key);
		}
	});

	return problems;
}
