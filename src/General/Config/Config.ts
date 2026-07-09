

// src/General/Config/Config.ts
import packageJson from "../../../package.json" with { type: "json" };
import type { LogLevels } from "../Logging/logger";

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

export function getConfig(): AppConfig {
  if (!config) {
    throw new Error("Config was accessed before loadConfig() completed.");
  }

  return config;
}




// /**
//  * Configuration for API endpoints.
//  * @typedef ApiConfig
//  * @property {string} apiBaseUrl - The base URL for the API.
//  * @property {string} apiBaseUrlExtention - The extension for the API base URL.
//  * @property {number} apiPort - The port number for the API.
//  * @property {string} apiKey - The API key used for authentication.
//  */

// /**
//  * General application configuration.
//  * @typedef GeneralConfig
//  * @property {LogLevels} logLevel - The logging level for the application.
//  * @property {boolean} debug - Flag indicating if debug mode is enabled.
//  * @property {string} env - The current environment (e.g., development, production).
//  * @property {string} curVersion - The current version of the application.
//  */


// /**
//  * Configuration for external URLs.
//  * @typedef UrlConfig
//  * @property {string} superSetUrl - The URL for the Superset service.
//  */

// /**
//  * The exported configuration object containing API, URL, and general settings.
//  * @property {ApiConfig} apiConfig - API configuration settings.
//  * @property {UrlConfig} urlConfig - External URL configuration settings.
//  * @property {GeneralConfig} generalConfig - General application configuration settings.
//  */


// import { LogLevels } from "../Logging/logger";
// import packageJson from "../../../package.json" with {type: 'json'}



// type ApiConfig = {
//     apiBaseUrl: string;
//     apiBaseUrlExtention: string;
//     apiPort: number;
//     apiKey: string;
// };

// const apiConfig: ApiConfig = {
//     apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
//     apiBaseUrlExtention: import.meta.env.VITE_API_BASE_URL_EXTENSION ,
//     apiPort: parseInt(import.meta.env.VITE_API_PORT, 10),
//     apiKey: import.meta.env.VITE_API_KEY,
// };


// type GeneralConfig = {
//     logLevel: LogLevels;
//     debug: boolean;
//     env: string;
//     curVersion: string
// }

// const generalConfig: GeneralConfig = {
//     logLevel: import.meta.env.VITE_LOG_LEVEL || "info",
//     debug: import.meta.env.VITE_DEBUG === "true",
//     env: import.meta.env.VITE_ENV || "development",
//     curVersion: packageJson.version
// }




// type MiscConfig = {
//     superSetUrl: string;
// }
// const miscConfig: MiscConfig = {
//     superSetUrl: import.meta.env.VITE_SUPERSET_URL
// }



// export default {
//     apiConfig,
//     miscConfig,
//     generalConfig
// }