import { ConfigError } from "./ConfigError";
import type { ConfigSource } from "./types";

const configUrl = "/config.json";

/**
 * Loads the app config from `/config.json` next to the application. The file
 * is not bundled, so it can be changed without a build; it is requested
 * without a cache, so a change applies after the next reload.
 */
export class FileConfigSource implements ConfigSource {
	async load(): Promise<unknown> {
		let response: Response;
		try {
			response = await fetch(configUrl, { cache: "no-store" });
		} catch (cause) {
			throw new ConfigError("config-unreachable", `${configUrl} could not be requested`, [], cause);
		}
		if (response.status !== 200) {
			throw new ConfigError("config-unreachable", `${configUrl} answered with HTTP status ${response.status}`);
		}

		try {
			return await response.json();
		} catch (cause) {
			throw new ConfigError("config-not-json", `${configUrl} does not contain JSON`, [], cause);
		}
	}
}
