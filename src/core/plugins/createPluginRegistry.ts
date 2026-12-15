import type { i18n as I18n } from "i18next";
import type { PluginSelection } from "../config/types";
import type { Logger } from "../logging/types";
import { findContextParameterConflicts } from "./checkContextParameters";
import { checkActionSlots } from "./checkActionSlots";
import { checkDefinition } from "./checkDefinition";
import { checkSlots } from "./checkSlots";
import { resolveFeatures } from "./resolveFeatures";
import { resolvePlugins } from "./resolvePlugins";
import { resolveSettings } from "./resolveSettings";
import type {
	ActivePlugin,
	Contribution,
	FeatureFindings,
	PluginCatalogue,
	PluginRegistry,
	PluginStatus,
	SlotAction,
} from "./types";

interface PluginRegistryOptions {
	config: PluginSelection;
	catalogue: PluginCatalogue;
	i18n: I18n;
	logger: Logger;
	/** The contributions of the core, for the entries that plugins hang into its sidebars; none by default. */
	coreContributions?: readonly Contribution[];
}

/**
 * Decides, loads and registers the plugins of this start; called once by
 * `src/app`. Only plugins that may be active are loaded, in parallel, and
 * registered in topological order. A failing plugin disables only itself and
 * the plugins that require it. Throws `ConfigError` (`config-unknown-plugin`)
 * before loading anything if the config names a plugin that does not exist.
 */
export async function createPluginRegistry({
	config,
	catalogue,
	i18n,
	logger,
	coreContributions = [],
}: PluginRegistryOptions): Promise<PluginRegistry> {
	const { statuses, candidates } = resolvePlugins(config, catalogue);
	const loaded = await Promise.allSettled(candidates.map((candidate) => candidate.load()));
	const active: ActivePlugin[] = [];
	const declaredFeatures = new Map(candidates.map(({ id, features }) => [id, features]));
	const resolved = resolveFeatures(config.plugins, declaredFeatures);
	// The contributions of the registered plugins before filtering, so that the slots of a sidebar of an inactive feature are still known.
	const allContributions = new Map<string, readonly Contribution[]>();
	// The action slots each registered plugin offers, and the registered actions (of active features) by slot.
	const offeredSlots = new Map<string, readonly string[]>();
	const actionsBySlot = new Map<string, SlotAction[]>();
	const isActive = (pluginId: string, feature: string) => resolved.active.get(pluginId)?.has(feature) ?? false;

	// Context parameters are owned by exactly one plugin. Every enabled plugin with a valid definition
	// counts, also one that is blocked below, so that a conflict cannot hide behind another failure.
	const declared = new Map<string, readonly string[]>();
	candidates.forEach(({ id }, position) => {
		const result = loaded[position]!;
		if (result.status !== "fulfilled") return;
		const checked = checkDefinition(result.value, id, declaredFeatures.get(id));
		if (checked.ok) declared.set(id, checked.definition.contextParameters ?? []);
	});
	const conflicts = findContextParameterConflicts(declared);

	candidates.forEach(({ id, requires }, position) => {
		// Required plugins come earlier, so their status is final here.
		const failed = requires.map((other) => statuses.get(other)).find((status) => status && status.status !== "active");
		if (failed) {
			const cause = [failed.id, ...(failed.cause ?? [])];
			const message = `required plugin '${cause.at(-1)}' failed (via ${cause.join(" -> ")})`;
			statuses.set(id, { id, status: "blocked", code: "requires-failed", message, cause });
			return;
		}

		const result = loaded[position]!;
		if (result.status === "rejected") {
			statuses.set(id, { id, status: "failed", code: "import-failed", message: "importing index.ts failed", error: result.reason });
			return;
		}
		const checked = checkDefinition(result.value, id, declaredFeatures.get(id));
		if (!checked.ok) {
			statuses.set(id, { id, status: "failed", code: "definition-invalid", message: `the definition is invalid: ${checked.message}` });
			return;
		}

		const conflict = conflicts.get(id);
		if (conflict) {
			statuses.set(id, { id, status: "failed", code: "context-parameter-invalid", message: conflict });
			return;
		}

		// A settings file that could not be used fails the plugin before its settings are checked.
		const problem = config.plugins[id]?.settingsProblem;
		if (problem) {
			statuses.set(id, { id, status: "failed", code: problem.code, message: problem.message });
			return;
		}

		const settings = resolveSettings(checked.definition.settingsSchema, config.plugins[id]?.settings);
		if (!settings.ok) {
			const from = Object.entries(config.plugins[id]?.settingsFrom ?? {});
			const files = from.length > 0 ? ` (settings from files: ${from.map(([name, path]) => `${name} <- ${path}`).join(", ")})` : "";
			statuses.set(id, { id, status: "failed", code: "settings-invalid", message: `the settings are invalid: ${settings.message}${files}` });
			return;
		}

		const contributions = checked.definition.contributions ?? [];
		const { problems: slotProblems, dropped } = checkSlots({
			id,
			requires,
			contributions,
			registered: allContributions,
			core: coreContributions,
			isActive,
		});
		if (slotProblems.length > 0) {
			statuses.set(id, { id, status: "failed", code: "contribution-invalid", message: `the contributions are invalid: ${slotProblems.join("; ")}` });
			return;
		}

		const actionSlots = checked.definition.actionSlots ?? [];
		const actions = checked.definition.actions ?? [];
		const actionProblems = checkActionSlots({ id, requires, actionSlots, actions, registered: offeredSlots });
		if (actionProblems.length > 0) {
			statuses.set(id, { id, status: "failed", code: "contribution-invalid", message: `the actions are invalid: ${actionProblems.join("; ")}` });
			return;
		}

		// Only contributions of active features are registered; an entry for a sidebar of an inactive feature is left out, the plugin stays active (rule plugins 1.4).
		const droppedEntries = new Set<Contribution>(dropped.map((entry) => entry.contribution));
		const kept = contributions.filter(
			(contribution) => (!contribution.feature || isActive(id, contribution.feature)) && !droppedEntries.has(contribution),
		);
		for (const { contribution, hostId, hostName, feature } of dropped) {
			logger.warn({
				action: "activate-plugin",
				message: `plugin '${id}': the entry '${contribution.name}' for the slot '${hostId}.${hostName}' is left out because the feature '${feature}' of '${hostId}' is not active`,
				data: { plugin: id, entry: contribution.name, slot: `${hostId}.${hostName}`, feature },
			});
		}
		allContributions.set(id, contributions);
		offeredSlots.set(id, actionSlots);
		for (const action of actions) {
			if (action.feature && !isActive(id, action.feature)) continue;
			actionsBySlot.set(action.slot, [...(actionsBySlot.get(action.slot) ?? []), { ownerId: id, action }]);
		}

		for (const [language, texts] of Object.entries(checked.definition.i18n)) {
			i18n.addResourceBundle(language, id, texts);
		}
		active.push({
			id,
			definition: { ...checked.definition, contributions: kept },
			features: resolved.active.get(id)!,
			settings: settings.settings,
		});
		statuses.set(id, { id, status: "active" });
	});

	const all = Object.freeze(
		[...statuses.values()]
			.sort((left, right) => left.id.localeCompare(right.id))
			.map((status) => Object.freeze(log(logger, status))),
	);
	const frozenActive = Object.freeze(active);

	// Findings only for plugins that ended up active: a switched-off or failed plugin reports nothing.
	const activeIds = new Set(active.map((plugin) => plugin.id));
	const findings: FeatureFindings = Object.freeze({
		unknown: Object.freeze(resolved.findings.unknown.filter(({ plugin }) => activeIds.has(plugin))),
		notEntered: Object.freeze(resolved.findings.notEntered.filter(({ plugin }) => activeIds.has(plugin))),
	});
	const none: ReadonlySet<string> = new Set();

	// The owner of a slot first, then the others by plugin id, each in definition order (as the entries of a sidebar).
	const slotActions = new Map<string, readonly SlotAction[]>();
	for (const [slot, list] of actionsBySlot) {
		const ownerId = slot.split(".")[0];
		const byId = [...list].sort((left, right) => (left.ownerId === right.ownerId ? 0 : left.ownerId.localeCompare(right.ownerId)));
		const ordered = [...byId.filter((entry) => entry.ownerId === ownerId), ...byId.filter((entry) => entry.ownerId !== ownerId)];
		slotActions.set(slot, Object.freeze(ordered.map((entry) => Object.freeze(entry))));
	}
	const noActions: readonly SlotAction[] = Object.freeze([]);

	return {
		active: () => frozenActive,
		statuses: () => all,
		features: (pluginId) => frozenActive.find((plugin) => plugin.id === pluginId)?.features ?? none,
		declaredFeatures: (pluginId) => (activeIds.has(pluginId) ? new Set(declaredFeatures.get(pluginId)) : none),
		featureFindings: () => findings,
		actions: (slot) => slotActions.get(slot) ?? noActions,
	};
}

/**
 * Failures are reported (error), plugins blocked by a failure are noted
 * (warn), the rest is debug. A reported status keeps its log entry.
 */
function log(logger: Logger, plugin: PluginStatus): PluginStatus {
	const { id, status, code, message, cause, error } = plugin;
	const reported = status === "failed" || code === "requires-failed";
	const write = status === "failed" ? logger.error : reported ? logger.warn : logger.debug;
	const entry = write({
		action: "activate-plugin",
		message: `plugin '${id}' is ${status}${message ? `: ${message}` : ""}`,
		data: { plugin: id, status, code, cause },
		error,
	});
	return reported ? { ...plugin, logEntry: entry } : plugin;
}
