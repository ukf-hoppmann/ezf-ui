import { errors as defaultErrors } from "../errors/errors";
import type { Errors } from "../errors/types";
import { ConfigError } from "./ConfigError";
import { FileConfigSource } from "./FileConfigSource";
import { loadConfig } from "./loadConfig";
import { resolveSettingsFiles } from "./resolveSettingsFiles";
import type { ConfigSource, PluginSelection } from "./types";
import { validatePluginSelection } from "./validatePluginSelection";

interface LoadPluginSelectionOptions {
	/** The file `/plugins.json` by default; a later source (the backend) takes its place here. */
	source?: ConfigSource;
	/**
	 * Where a settings file comes from, by its path as written in `settingsFiles`; the file
	 * next to `/plugins.json` by default (`/<path>`). A later source (the backend) takes its place here.
	 */
	settingsSource?: (path: string) => ConfigSource;
	errors?: Errors;
}

/**
 * Loads and checks the plugin selection and the settings files it names
 * (`settingsFiles`, see `resolveSettingsFiles`); called only after the login has been
 * checked. A selection that cannot be used is reported like a bad app config
 * (log entry and a dialog for the user) and nothing is returned: the
 * application must not start. The dialog is not awaited.
 */
export async function loadPluginSelection({
	source = new FileConfigSource("/plugins.json"),
	settingsSource = (path) => new FileConfigSource(`/${path}`),
	errors = defaultErrors,
}: LoadPluginSelectionOptions = {}): Promise<PluginSelection | undefined> {
	try {
		return await resolveSettingsFiles(await loadConfig(source, validatePluginSelection), settingsSource);
	} catch (error) {
		if (!(error instanceof ConfigError)) throw error;
		void errors.forOrigin("core")({
			userMessage: { key: "config.invalid" },
			action: "load-plugin-selection",
			error,
			data: error.details,
		});
		return undefined;
	}
}
