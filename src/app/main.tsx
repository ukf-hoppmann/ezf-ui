import { CssBaseline, ThemeProvider } from "@mui/material";
import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { initI18n, ModalHost, RootLayout, theme } from "../core";
import { isDialogDemoRequested } from "./dev/demoRoute";

// Composition root: prepares the core and renders the application.
const i18n = await initI18n();

let page: ReactNode = <RootLayout />;
// Developer page `?demo=dialogs`. The condition is fixed at build time, so
// production builds contain neither the page nor its chunk.
if (import.meta.env.DEV && isDialogDemoRequested(window.location.search)) {
	const { DialogDemo } = await import("./dev/DialogDemo");
	page = <DialogDemo />;
}

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<I18nextProvider i18n={i18n}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				{/* Above everything else, so dialogs work before login and before plugins load. */}
				<ModalHost />
				{page}
			</ThemeProvider>
		</I18nextProvider>
	</StrictMode>,
);
