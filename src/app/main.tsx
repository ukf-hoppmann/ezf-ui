import { CssBaseline, ThemeProvider } from "@mui/material";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { initI18n, ModalHost, RootLayout, theme } from "../core";

// Composition root: prepares the core and renders the application.
const i18n = await initI18n();

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<I18nextProvider i18n={i18n}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				{/* Above everything else, so dialogs work before login and before plugins load. */}
				<ModalHost />
				<RootLayout />
			</ThemeProvider>
		</I18nextProvider>
	</StrictMode>,
);
