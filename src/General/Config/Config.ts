

/**
 * Application configuration management.
 * 
 * Loads configuration from /config.json and merges it with package version.
 * Must call loadConfig() before using getConfig().
 */

import packageJson from "../../../package.json" with { type: "json" };
import type { LogLevels } from "../Logging/logger";

/**
 * Complete application configuration including API, logging, and feature settings.
 * The version is always sourced from package.json, not the config file.
 */
export type AppConfig = {
  api: {
    baseUrl: string;
    baseUrlExtension: string;
    port: number;
    apiKey: string;
  };
  general: {
    logLevel: LogLevels;
    debug: boolean;
    env: string;
    version: string;
  };
  misc: {
    supersetUrl: string;
  };
};

let config: AppConfig | undefined;

/**
 * Fetches and caches the application configuration from /config.json.
 * 
 * @returns The merged config with package version injected
 * @throws Error if the config file fetch fails
 * 
 * @side-effect Sets internal cache used by getConfig()
 */
export async function loadConfig(): Promise<AppConfig> {
  const response = await fetch("/config.json", { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Could not load config.json: ${response.status}`);
  }

  const loadedConfig = (await response.json()) as Omit<AppConfig, "general"> & {
    general: Omit<AppConfig["general"], "version">;
  };

  config = {
    ...loadedConfig,
    general: {
      ...loadedConfig.general,
      version: packageJson.version,
    },
  };

  return config;
}

/**
 * Returns the cached configuration.
 * 
 * @returns The application configuration
 * @throws Error if called before loadConfig() completes
 */
export function getConfig(): AppConfig {
  if (!config) {
    throw new Error("Config was accessed before loadConfig() completed.");
  }

  return config;
}
