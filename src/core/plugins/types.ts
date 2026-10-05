import type { ComponentType } from "react";
import type { SupportedLanguage } from "../i18n/initI18n";
import type { LogEntry } from "../logging/types";

/** The manifest `plugin.json` of a plugin; matches `pluginManifest.schema.json`. */
export interface PluginManifest {
	/** Ids of the plugins this plugin needs. */
	requires: string[];
}

/**
 * A main route: a tab of the app bar and the page behind it. Reachable at
 * `/<owner id>/<name>` (architecture rule 4).
 */
export interface MainContribution {
	slot: "core.main";
	/** Kebab-case; unique per owner and slot; part of the URL and of the test id. */
	name: string;
	/** Translation key in the namespace of the owner. */
	title: string;
	/** Icon component of the owner's choice (MUI icon or own SVG). */
	icon: ComponentType;
	/** Lazy import of the page; its default export is the component. */
	page: () => Promise<{ default: ComponentType }>;
	/** Areas of the sub layout the main route asks for; each defaults to `false`. */
	layout?: { header?: boolean; sidebar?: boolean };
}

/** What a plugin or the core adds to a slot. */
export type Contribution = MainContribution;

/**
 * What a plugin contributes, exported as `plugin` from its `index.ts`.
 * Store slices follow with STORY-005.
 */
export interface PluginDefinition {
	/** Texts per language; registered in the namespace `<plugin id>`. */
	i18n: Record<SupportedLanguage, Record<string, unknown>>;
	/** Contributions to slots, e.g. tabs; any number. */
	contributions?: readonly Contribution[];
}

/** One plugin as `src/app` finds it: the raw manifest and the loader of its `index.ts`. */
export interface PluginCatalogueEntry {
	/** Content of `plugin.json`; `undefined` if the file is missing. */
	manifest: unknown;
	/** Imports `index.ts`; missing if the file is missing. */
	load?: () => Promise<unknown>;
}

/** All plugins of the build, keyed by plugin id (the folder name). */
export type PluginCatalogue = Record<string, PluginCatalogueEntry>;

export type PluginStatusCode =
	/** The folder name is not kebab-case or is reserved (`core`, `dev`). */
	| "id-invalid"
	/** `plugin.json` is missing or violates its schema. */
	| "manifest-invalid"
	/** `index.ts` is missing. */
	| "definition-missing"
	/** `requires` names a plugin that does not exist. */
	| "requires-unknown"
	/** The plugin is part of a cycle in `requires`. */
	| "requires-cycle"
	/** Importing `index.ts` failed. */
	| "import-failed"
	/** The export `plugin` is missing or invalid. */
	| "definition-invalid"
	/** A required plugin failed, directly or indirectly. */
	| "requires-failed"
	/** A required plugin is switched off, directly or indirectly. */
	| "requires-disabled";

export interface PluginStatus {
	id: string;
	status: "active" | "disabled" | "blocked" | "failed";
	code?: PluginStatusCode;
	/** For log and diagnosis; English. */
	message?: string;
	/** With `blocked`: the required plugins down to the cause, e.g. `["b", "c"]`. */
	cause?: string[];
	/** With `failed`: the original error, if there is one. */
	error?: unknown;
	/** With `failed` and `requires-failed`: the log entry of the report; its id lets support find it. */
	logEntry?: LogEntry;
}

export interface ActivePlugin {
	id: string;
	definition: PluginDefinition;
}

/** The plugins of this start; unchangeable once created. */
export interface PluginRegistry {
	/** Active plugins in topological order of `requires`. */
	active(): readonly ActivePlugin[];
	/** Status of every plugin, sorted by id. */
	statuses(): readonly PluginStatus[];
}
