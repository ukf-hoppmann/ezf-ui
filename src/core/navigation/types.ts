import type { MainContribution } from "../plugins/types";

/** A tab: a contribution to `core.main` together with whoever contributed it. */
export interface NavEntry {
	/** `core` or a plugin id. */
	ownerId: string;
	name: string;
	contribution: MainContribution;
}
