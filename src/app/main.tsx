import { CssBaseline, ThemeProvider } from "@mui/material";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import {
	AppRouter,
	createAppRouter,
	createRootErrorHandlers,
	ErrorBoundary,
	initI18n,
	installGlobalErrorHandlers,
	loadAppConfig,
	loadPluginSelection,
	ModalHost,
	PluginRegistryProvider,
	theme,
} from "../core";
import { coreContributions } from "./coreContributions";
import { devRoutes } from "./dev/devRoutes";
import { installBackendLogging } from "./logging/installBackendLogging";
import { catalogue } from "./plugins/catalogue";
import { startPlugins } from "./plugins/startPlugins";

// Composition root: prepares the core and renders the application.
// First of all, so that every entry passes the backend output; it sends only after the login.
const backendLogging = installBackendLogging();
const i18n = await initI18n();
// Before the first render, so that errors during start-up are reported as well.
installGlobalErrorHandlers();
// Once per start. A config that cannot be used is reported as a dialog and the application stays away.
const config = await loadAppConfig();
// Placeholder for the login until STORY-005: a loaded config counts as logged in.
if (config) backendLogging.connect({ url: config.api.url, canSend: () => true, onUnauthorized: () => {} });
// Placeholder until the login check: the plugin selection is loaded right after the app config.
const selection = config ? await loadPluginSelection() : undefined;
// Only the plugins that are switched on and whose requirements are met are loaded.
const registry = selection ? await startPlugins({ config: selection, catalogue, i18n, coreContributions }) : undefined;

// The views of the core and of the active plugins, built once from the registry.
const router = registry ? createAppRouter({ registry, coreContributions, navigation: selection?.navigation, devRoutes }) : undefined;

const container = document.getElementById("root")!;

createRoot(container, createRootErrorHandlers({ i18n, container })).render(
	<StrictMode>
		<I18nextProvider i18n={i18n}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				{/* Above everything else, so dialogs work before login and before plugins load. */}
				<ModalHost />
				{/* Outside of the boundary, so that the hint still appears when the application failed. */}
				<ErrorBoundary origin="core" variant="app">
					{registry && router && (
						<PluginRegistryProvider registry={registry}>
							<AppRouter router={router} />
						</PluginRegistryProvider>
					)}
				</ErrorBoundary>
			</ThemeProvider>
		</I18nextProvider>
	</StrictMode>,
);
