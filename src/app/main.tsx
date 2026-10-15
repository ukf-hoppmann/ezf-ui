import { CssBaseline, ThemeProvider } from "@mui/material";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import {
	AppRouter,
	AuthProvider,
	createRootErrorHandlers,
	ErrorBoundary,
	initI18n,
	installGlobalErrorHandlers,
	LoginPage,
	ModalHost,
	PluginRegistryProvider,
	StoreProvider,
	theme,
} from "../core";
import { coreContributions } from "./coreContributions";
import { devRoutes } from "./dev/devRoutes";
import { syncDocumentLanguage } from "./documentLanguage";
import { installBackendLogging } from "./logging/installBackendLogging";
import { catalogue } from "./plugins/catalogue";
import { startApp } from "./startApp";

// Composition root: prepares the core and renders the application.
// First of all, so that every entry passes the backend output; it sends only for a logged-in user.
const backendLogging = installBackendLogging();
const i18n = await initI18n();
// The page names the language it is shown in, not the fixed one of index.html.
syncDocumentLanguage(i18n);
// Before the first render, so that errors during start-up are reported as well.
installGlobalErrorHandlers();
// Once per start, in a fixed order: app config, login check, and only for a logged-in user the plugin
// selection, the plugins, and the router. A problem is reported as a dialog and the application stays away.
const started = await startApp({ backendLogging, i18n, catalogue, coreContributions, devRoutes });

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
					{started.kind !== "stopped" && (
						<AuthProvider auth={started.auth}>
							{started.kind === "login" ? (
								<LoginPage />
							) : (
								<PluginRegistryProvider registry={started.registry}>
									<StoreProvider store={started.store}>
										<AppRouter router={started.router} />
									</StoreProvider>
								</PluginRegistryProvider>
							)}
						</AuthProvider>
					)}
				</ErrorBoundary>
			</ThemeProvider>
		</I18nextProvider>
	</StrictMode>,
);
