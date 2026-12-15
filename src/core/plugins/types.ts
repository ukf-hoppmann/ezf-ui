import type { Reducer } from "@reduxjs/toolkit";
import type { ComponentType } from "react";
import type { PluginApi } from "../api/types";
import type { SupportedLanguage } from "../i18n/initI18n";
import type { LogEntry } from "../logging/types";

/** The manifest `plugin.json` of a plugin; matches `pluginManifest.schema.json`. */
export interface PluginManifest {
	/** Ids of the plugins this plugin needs. */
	requires: string[];
	/** Ids of the independently switchable parts of the plugin; none if missing. */
	features?: string[];
}

/**
 * JSON schema (draft-07) of the settings of a plugin, `type: "object"`. `default`
 * values are filled into settings that are missing (architecture rule plugins 3.2).
 */
export type SettingsSchema = Record<string, unknown>;

/** Lazy import of a page; its default export is the component. */
export type PageLoader = () => Promise<{ default: ComponentType }>;

interface ContributionBase {
	/** Kebab-case; unique per owner and slot; part of the URL and of the test id. */
	name: string;
	/** Translation key in the namespace of the owner. */
	title: string;
	/** Icon component of the owner's choice (MUI icon or own SVG). */
	icon: ComponentType;
	/**
	 * A feature of the owner's plugin (declared in `plugin.json`) this belongs to.
	 * It is registered only while the feature is active (architecture rule plugins 1.6).
	 */
	feature?: string;
}

/**
 * A main route with a page: a tab of the app bar and the page behind it.
 * Reachable at `/<owner id>/<name>` (architecture rule plugins 2).
 */
export interface MainPageContribution extends ContributionBase {
	slot: "core.main";
	page: PageLoader;
	/** Areas of the sub layout the main route asks for; each defaults to `false`. */
	layout?: { header?: boolean; sidebar?: false };
}

/**
 * A main route with a sidebar instead of a page: it opens the slot
 * `<owner id>.<name>`, into which the owner and plugins that require the owner
 * hang entries. The page shown is that of the selected entry.
 */
export interface MainSidebarContribution extends ContributionBase {
	slot: "core.main";
	page?: undefined;
	layout: { header?: boolean; sidebar: true };
}

export type MainContribution = MainPageContribution | MainSidebarContribution;

/**
 * An entry of a sidebar: a sub-route of the main route that opens the slot
 * `<host id>.<host name>`. Reachable at `/<host id>/<host name>/<owner id>/<name>`.
 */
export interface SidebarContribution extends ContributionBase {
	slot: string;
	page: PageLoader;
	layout?: undefined;
}

/** What a plugin or the core adds to a slot. */
export type Contribution = MainContribution | SidebarContribution;

/**
 * What a plugin adds to an action slot `<owner id>.<name>` (of itself or of a
 * plugin it requires). The owner of the slot defines further fields.
 */
export interface ActionContribution {
	/** `<owner id>.<slot name>`, e.g. `patient.row-actions`. */
	slot: string;
	/** Kebab-case; unique per contributor and slot. */
	name: string;
	/** Translation key in the namespace of the contributor. */
	title: string;
	icon: ComponentType;
	/** A feature of the contributor, as for navigation contributions; the action is registered only while it is active. */
	feature?: string;
}

/** One registered action; `ownerId` is the plugin that contributed it. */
export interface SlotAction<Extra extends object = Record<string, unknown>> {
	ownerId: string;
	action: ActionContribution & Extra;
}

/**
 * What a plugin contributes, exported as `plugin` from its `index.ts`.
 */
export interface PluginDefinition {
	/** Texts per language; registered in the namespace `<plugin id>`. */
	i18n: Record<SupportedLanguage, Record<string, unknown>>;
	/** Contributions to slots, e.g. tabs; any number. */
	contributions?: readonly Contribution[];
	/** Names (kebab-case, without prefix) of the action slots this plugin offers; the full name is `<plugin id>.<name>`. */
	actionSlots?: readonly string[];
	/** Contributions to action slots; fields beyond `ActionContribution` are passed through unchecked. */
	actions?: readonly (ActionContribution & Record<string, unknown>)[];
	/**
	 * Names of the query parameters this plugin owns as context parameters
	 * (architecture rule plugins 2.3). The core carries them over when the view changes
	 * and interprets none of them. Kebab-case; each name has exactly one owner:
	 * a name that another plugin declares as well, or that the core reads itself
	 * (`lng`), makes the plugins concerned `failed`.
	 */
	contextParameters?: readonly string[];
	/**
	 * The reducer of the plugin's compartment in the global store, usually the
	 * `reducer` of its `createSlice`. At most one; a plugin that needs several
	 * combines them itself. The core puts it under the plugin id, whatever the
	 * slice is called.
	 */
	reducer?: Reducer;
	/**
	 * The plugin's own API with its cache, built with `createPluginApi` on the
	 * connection of the core. At most one. The core puts its cache and
	 * middleware into the store under `<plugin id>.api` when the plugin is
	 * active; a key that is not exactly that makes the plugin `failed`.
	 */
	api?: PluginApi;
	/**
	 * Schema of `plugins.<id>.settings` in the config. The core checks the
	 * settings against it when the plugin is loaded and fills in the defaults;
	 * invalid settings make the plugin `failed` (`settings-invalid`). Without a
	 * schema the plugin has no settings. Components read them with `usePluginSettings`.
	 */
	settingsSchema?: SettingsSchema;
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
	/** The export `plugin` is missing or invalid (including a bad `reducer`, `api`, or contribution). */
	| "definition-invalid"
	/** An entry hangs into a sidebar, or an action into an action slot, that does not exist or whose owner the plugin does not require. */
	| "contribution-invalid"
	/** Another enabled plugin declares the same context parameter; every plugin concerned fails. */
	| "context-parameter-invalid"
	/** `plugins.<id>.settings` in the config violates the settings schema of the definition. */
	| "settings-invalid"
	/** A file named in `plugins.<id>.settingsFiles` cannot be loaded (network error, status other than 200). */
	| "settings-file-unreachable"
	/** A file named in `plugins.<id>.settingsFiles` contains no JSON. */
	| "settings-file-not-json"
	/** A setting is in `plugins.<id>.settings` and in `plugins.<id>.settingsFiles`. */
	| "settings-file-conflict"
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
	/** The active features of the plugin (architecture rule plugins 1.6). */
	features: ReadonlySet<string>;
	/** The checked settings with the defaults of the schema filled in; empty without a settings schema (architecture rule plugins 3.2). */
	settings: Readonly<Record<string, unknown>>;
}

/** A feature name in the config or the manifest that does not fit the other. */
export interface FeatureFinding {
	plugin: string;
	feature: string;
}

/** What is wrong with the features of the active plugins; sorted by plugin and feature. */
export interface FeatureFindings {
	/** Entries of the config that the manifest does not declare; they count as `false`. */
	unknown: readonly FeatureFinding[];
	/** Features the manifest declares that the config does not enter; they are off. */
	notEntered: readonly FeatureFinding[];
}

/** The plugins of this start; unchangeable once created. */
export interface PluginRegistry {
	/** Active plugins in topological order of `requires`. */
	active(): readonly ActivePlugin[];
	/** Status of every plugin, sorted by id. */
	statuses(): readonly PluginStatus[];
	/** The active features of a plugin; empty for a plugin that is not active or does not exist. */
	features(pluginId: string): ReadonlySet<string>;
	/** Findings about the features of the active plugins; reporting them is up to the caller. */
	featureFindings(): FeatureFindings;
	/** The features the manifest of an active plugin declares, on or off; empty for a plugin that is not active or does not exist. */
	declaredFeatures(pluginId: string): ReadonlySet<string>;
	/**
	 * The actions of the active contributors in this slot: first those of the
	 * slot owner, then the others by plugin id, each in definition order; empty
	 * for an unknown slot.
	 */
	actions(slot: string): readonly SlotAction[];
}
