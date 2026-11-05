import { hasSidebar, isMainContribution, isSidebarEntry, parseSlot } from "./contributions";
import type { Contribution, SidebarContribution } from "./types";

interface CheckSlotsInput {
	/** The plugin whose entries are checked. */
	id: string;
	/** Ids in the `requires` of that plugin. */
	requires: readonly string[];
	/** Its contributions, all of them, whatever their feature (already valid in form, see `checkContributions`). */
	contributions: readonly Contribution[];
	/** The contributions of every plugin registered before it, by id, all of them. */
	registered: ReadonlyMap<string, readonly Contribution[]>;
	/** The contributions of the core. */
	core: readonly Contribution[];
	/** Whether the feature of a plugin is active. */
	isActive: (pluginId: string, feature: string) => boolean;
}

/** An entry that is left out because the sidebar it hangs in belongs to an inactive feature. */
export interface DroppedEntry {
	contribution: SidebarContribution;
	hostId: string;
	hostName: string;
	/** The inactive feature of the host's main route. */
	feature: string;
}

export interface SlotCheck {
	/** English, each naming the contribution; an empty list means the entries are valid. */
	problems: string[];
	dropped: DroppedEntry[];
}

/**
 * Checks the entries of a plugin against the sidebars they hang in: the host
 * of the slot is the plugin itself, a plugin it requires, or the core, and the
 * host has a main route of that name with a sidebar. A sidebar that exists but
 * belongs to an inactive feature is no mistake of the plugin: its entry is
 * returned in `dropped` (architecture rule plugins 1.4), unless the entry is off by its
 * own feature anyway.
 */
export function checkSlots({ id, requires, contributions, registered, core, isActive }: CheckSlotsInput): SlotCheck {
	const problems: string[] = [];
	const dropped: DroppedEntry[] = [];

	for (const contribution of contributions.filter(isSidebarEntry)) {
		const { slot, name } = contribution;
		const parsed = parseSlot(slot);
		if (!parsed) continue;
		const { hostId, hostName } = parsed;
		const label = `contribution '${name}'`;

		if (hostId !== id && hostId !== "core" && !requires.includes(hostId)) {
			problems.push(`${label}: the host '${hostId}' of the slot '${slot}' is not required`);
			continue;
		}

		const hostContributions = hostId === id ? contributions : hostId === "core" ? core : registered.get(hostId);
		const host = hostContributions?.find(
			(candidate) => isMainContribution(candidate) && candidate.name === hostName && hasSidebar(candidate),
		);
		if (!host) {
			problems.push(`${label}: the slot '${slot}' does not exist (no main route '${hostName}' with a sidebar at '${hostId}')`);
			continue;
		}

		const entryIsOn = !contribution.feature || isActive(id, contribution.feature);
		if (host.feature && !isActive(hostId, host.feature) && entryIsOn) {
			dropped.push({ contribution, hostId, hostName, feature: host.feature });
		}
	}

	return { problems, dropped };
}
