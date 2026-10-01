import { ConfigError } from "./ConfigError";
import type { AppConfig, ConfigSource } from "./types";
import { validateAppConfig } from "./validateAppConfig";

/**
 * Loads the app config from the source and checks it. Throws `ConfigError`;
 * a source that fails in another way is reported as `config-unreachable`.
 */
export async function loadConfig(source: ConfigSource): Promise<AppConfig> {
	let raw: unknown;
	try {
		raw = await source.load();
	} catch (cause) {
		if (cause instanceof ConfigError) throw cause;
		throw new ConfigError("config-unreachable", "the config source failed", [], cause);
	}
	return validateAppConfig(raw);
}
