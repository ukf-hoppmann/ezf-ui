import { ConfigError } from "./ConfigError";
import type { ConfigSource, PluginConfig, PluginSelection, SettingsProblem } from "./types";

type FileResult = { ok: true; value: unknown } | { ok: false; problem: SettingsProblem };

async function loadFile(path: string, source: ConfigSource): Promise<FileResult> {
	try {
		return { ok: true, value: await source.load() };
	} catch (error) {
		const notJson = error instanceof ConfigError && error.code === "config-not-json";
		const code = notJson ? "settings-file-not-json" : "settings-file-unreachable";
		const reason = notJson ? "does not contain JSON" : "could not be loaded";
		return { ok: false, problem: { code, message: `settings file '${path}' ${reason}` } };
	}
}

/**
 * Loads the settings files of the selection (`plugins.<id>.settingsFiles`) and
 * puts each content under `settings.<name>`. `settingsFiles` is removed; the
 * names of the files stay in `settingsFrom` for messages. A file that cannot be
 * used, or a setting in `settings` and in `settingsFiles`, is no error of the
 * whole selection: it becomes `settingsProblem` of that plugin, which then
 * fails alone. A file named by several entries is loaded once. A selection
 * without `settingsFiles` is returned as it is.
 */
export async function resolveSettingsFiles(selection: PluginSelection, sourceOf: (path: string) => ConfigSource): Promise<PluginSelection> {
	if (!Object.values(selection.plugins).some((config) => config.settingsFiles !== undefined)) return selection;

	const loads = new Map<string, Promise<FileResult>>();
	const load = (path: string) => {
		let result = loads.get(path);
		if (!result) {
			result = loadFile(path, sourceOf(path));
			loads.set(path, result);
		}
		return result;
	};

	const plugins: Record<string, PluginConfig> = {};
	for (const [id, config] of Object.entries(selection.plugins)) {
		const { settingsFiles, ...rest } = config;
		if (settingsFiles === undefined) {
			plugins[id] = config;
			continue;
		}
		const names = Object.keys(settingsFiles);
		const doubled = names.filter((name) => config.settings !== undefined && name in config.settings);
		if (doubled.length > 0) {
			plugins[id] = { ...rest, settingsProblem: { code: "settings-file-conflict", message: `setting(s) ${doubled.map((name) => `'${name}'`).join(", ")} in both 'settings' and 'settingsFiles'` } };
			continue;
		}
		const results = await Promise.all(names.map((name) => load(settingsFiles[name]!)));
		const failed = results.find((result) => !result.ok);
		if (failed && !failed.ok) {
			plugins[id] = { ...rest, settingsProblem: failed.problem };
			continue;
		}
		if (names.length === 0) {
			plugins[id] = rest;
			continue;
		}
		const values = Object.fromEntries(names.map((name, index) => [name, (results[index] as { value: unknown }).value]));
		plugins[id] = { ...rest, settings: { ...rest.settings, ...values }, settingsFrom: settingsFiles };
	}
	return { ...selection, plugins };
}
