import { supportedLanguages } from "../i18n/initI18n";
import { checkContributions } from "./checkContributions";
import type { PluginDefinition } from "./types";

export type DefinitionResult = { ok: true; definition: PluginDefinition } | { ok: false; message: string };

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Checks a loaded `index.ts` module at runtime: the types of `definePlugin`
 * do not reach a plugin that was built wrong. The message is English and goes
 * to the log only.
 */
export function checkDefinition(module: unknown): DefinitionResult {
	if (!isObject(module)) return { ok: false, message: "the module is no object" };
	if (!("plugin" in module)) return { ok: false, message: "the export `plugin` is missing" };
	const { plugin } = module;
	if (!isObject(plugin)) return { ok: false, message: "the export `plugin` is no object" };
	if (!isObject(plugin.i18n)) return { ok: false, message: "`i18n` is missing" };

	const problems: string[] = [];
	for (const language of supportedLanguages) {
		const texts = plugin.i18n[language];
		if (texts === undefined) problems.push(`\`i18n.${language}\` is missing`);
		else if (!isObject(texts)) problems.push(`\`i18n.${language}\` is no object`);
	}
	if (plugin.reducer !== undefined && typeof plugin.reducer !== "function") problems.push("`reducer` is no function");
	problems.push(...checkContributions(plugin.contributions));
	if (problems.length > 0) return { ok: false, message: problems.join("; ") };

	return { ok: true, definition: plugin as unknown as PluginDefinition };
}
