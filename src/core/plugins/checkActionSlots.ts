import { parseSlot } from "./contributions";
import type { ActionContribution } from "./types";

interface CheckActionSlotsInput {
	/** The plugin whose actions are checked. */
	id: string;
	/** Ids in the `requires` of that plugin. */
	requires: readonly string[];
	/** The names of the action slots it offers itself. */
	actionSlots: readonly string[];
	/** Its actions, all of them, whatever their feature (already valid in form, see `checkActions`). */
	actions: readonly ActionContribution[];
	/** The action slots of every plugin registered before it, by id. */
	registered: ReadonlyMap<string, readonly string[]>;
}

/**
 * Checks the actions of a plugin against the slots they go into: the owner of
 * the slot is the plugin itself or a plugin it requires, and the owner offers
 * a slot of that name. Returns the problems, English, each naming the action;
 * an empty list means the actions are valid. Whether the feature of an action
 * is active does not matter here: a wrong slot is a mistake in any case.
 */
export function checkActionSlots({ id, requires, actionSlots, actions, registered }: CheckActionSlotsInput): string[] {
	const problems: string[] = [];

	for (const { slot, name } of actions) {
		const parsed = parseSlot(slot);
		if (!parsed) continue;
		const { hostId: ownerId, hostName: slotName } = parsed;
		const label = `action '${name}'`;

		if (ownerId !== id && !requires.includes(ownerId)) {
			problems.push(`${label}: the owner '${ownerId}' of the slot '${slot}' is not required`);
			continue;
		}

		const offered = ownerId === id ? actionSlots : registered.get(ownerId);
		if (!offered?.includes(slotName)) problems.push(`${label}: the plugin '${ownerId}' does not offer the slot '${slot}'`);
	}

	return problems;
}
