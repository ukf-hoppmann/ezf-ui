import type { ComponentType } from "react";
import type { BackendVersion } from "./backendVersion";

/**
 * An entry of the app menu. The core builds its own (login, logout, Superset); the list is shaped
 * so that entries of plugins can join it later without a rebuild.
 */
export interface MenuEntry {
	/** `core` or, later, the id of the plugin the entry belongs to. */
	owner: string;
	/** Kebab-case, unique per owner; part of the test id. */
	name: string;
	/** Translation key in the namespace of the owner. */
	title: string;
	icon?: ComponentType;
	/** Runs when the entry is chosen; the menu closes afterwards. */
	onSelect: () => void;
}

/** Fixed links the menu offers; they come from outside, so their source can change. */
export interface AppLinks {
	/** Address of Superset; without it there is no Superset entry. */
	superset?: string;
}

/** What the app menu shows besides its entries; `src/app` provides it for every state of the start. */
export interface MenuInfo {
	/** The version of this frontend build. */
	frontendVersion?: string;
	/** Missing while the backend address is unknown (the app config could not be loaded). */
	backendVersion?: BackendVersion;
	links: AppLinks;
}
