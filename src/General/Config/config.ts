
/**
 * Configuration for API endpoints.
 * @typedef ApiConfig
 * @property {string} apiBaseUrl - The base URL for the API.
 * @property {string} apiBaseUrlExtention - The extension for the API base URL.
 * @property {number} apiPort - The port number for the API.
 * @property {string} apiKey - The API key used for authentication.
 */

/**
 * General application configuration.
 * @typedef GeneralConfig
 * @property {LogLevels} logLevel - The logging level for the application.
 * @property {boolean} debug - Flag indicating if debug mode is enabled.
 * @property {string} env - The current environment (e.g., development, production).
 * @property {string} curVersion - The current version of the application.
 */


/**
 * Configuration for external URLs.
 * @typedef UrlConfig
 * @property {string} superSetUrl - The URL for the Superset service.
 */

/**
 * The exported configuration object containing API, URL, and general settings.
 * @property {ApiConfig} apiConfig - API configuration settings.
 * @property {UrlConfig} urlConfig - External URL configuration settings.
 * @property {GeneralConfig} generalConfig - General application configuration settings.
 */


import { LogLevels } from "../Logging/logger";
import packageJson from "../../../package.json" with {type: 'json'}



type ApiConfig = {
    apiBaseUrl: string;
    apiBaseUrlExtention: string;
    apiPort: number;
    apiKey: string;
};

const apiConfig: ApiConfig = {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost",
    apiBaseUrlExtention: import.meta.env.VITE_API_BASE_URL_EXTENSION || "",
    apiPort: parseInt(import.meta.env.VITE_API_PORT || "8080", 10),
    apiKey: import.meta.env.VITE_API_KEY || "",
};


type GeneralConfig = {
    logLevel: LogLevels;
    debug: boolean;
    env: string;
    curVersion: string
}

const generalConfig: GeneralConfig = {
    logLevel: import.meta.env.VITE_LOG_LEVEL || "info",
    debug: import.meta.env.VITE_DEBUG === "true",
    env: import.meta.env.VITE_ENV || "development",
    curVersion: packageJson.version
}




type UrlConfig = {
    superSetUrl: string;
}
const urlConfig: UrlConfig = {
    superSetUrl: import.meta.env.VITE_SUPERSET_URL
}



export default {
    apiConfig,
    urlConfig,
    generalConfig
}