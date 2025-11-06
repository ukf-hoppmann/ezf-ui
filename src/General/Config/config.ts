
/**
 * Represents the configuration settings for the application.
 * 
 * @typedef AppConfig
 * @property {string} apiBaseUrl - The base URL for the API. Defaults to "http://localhost" if not provided.
 * @property {number} apiPort - The port number for the API. Defaults to 8080 if not provided.
 * @property {string} logLevel - The logging level for the application. Defaults to "info" if not provided.
 * @property {boolean} debug - Indicates whether debug mode is enabled. Derived from the environment variable `VITE_DEBUG`.
 * @property {string} env - The current environment of the application (e.g., "development", "production"). Defaults to "development" if not provided.
 */

import { LogLevels } from "../Logging/logger";
import packageJson from "../../../package.json" with {type: 'json'}

/**
 * Retrieves the application configuration settings.
 * 
 * @function getConfig
 * @param {string} origin - The origin from which the configuration is being requested.
 * @returns {AppConfig} The application configuration object.
 * 
 * @remarks
 * This function logs the origin and the configuration settings to the console for debugging purposes.
 */



type AppConfig = {
    apiBaseUrl: string;
    apiBaseUrlExtention: string;
    apiPort: number;
    apiKey: string;
    logLevel: LogLevels;
    debug: boolean;
    env: string;
    curVersion: string
};

const appConfig: AppConfig = {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost",
    apiBaseUrlExtention: import.meta.env.VITE_API_BASE_URL_EXTENSION || "",
    apiPort: parseInt(import.meta.env.VITE_API_PORT || "8080", 10),
    apiKey: import.meta.env.VITE_API_KEY || "",
    logLevel: import.meta.env.VITE_LOG_LEVEL || "info",
    debug: import.meta.env.VITE_DEBUG === "true",
    env: import.meta.env.VITE_ENV || "development",
    curVersion: packageJson.version
};

export default function getConfig(): AppConfig {
    return appConfig;
}






