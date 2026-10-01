import { CssBaseline, ThemeProvider } from "@mui/material";
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import {
	createRootErrorHandlers,
	ErrorBoundary,
	initI18n,
	installGlobalErrorHandlers,
	loadAppConfig,
	ModalHost,
	PluginRegistryProvider,
	RootLayout,
	theme,
} from "../core";
import { isDialogDemoRequested } from "./dev/demoRoute";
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
if (config) backendLogging.markLoggedIn();
// Only the plugins that are switched on and whose requirements are met are loaded.
const registry = config ? await startPlugins({ config, catalogue, i18n }) : undefined;

let page: ReactNode = <RootLayout />;
// Developer page `?demo=dialogs`. The condition is fixed at build time, so
// production builds contain neither the page nor its chunk.
if (import.meta.env.DEV && isDialogDemoRequested(window.location.search)) {
	const { DialogDemo } = await import("./dev/DialogDemo");
	page = <DialogDemo />;
}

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
					{registry && <PluginRegistryProvider registry={registry}>{page}</PluginRegistryProvider>}
				</ErrorBoundary>
			</ThemeProvider>
		</I18nextProvider>
	</StrictMode>,
);
