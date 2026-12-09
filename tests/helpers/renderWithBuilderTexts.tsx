import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { initI18n } from "../../src/core";
import { plugin } from "../../src/plugins/process-builder";

/** Renders `ui` with the core texts and the texts of the plugin `process-builder`, for components that need nothing else. */
export async function renderWithBuilderTexts(ui: ReactNode, lng = "en") {
	const i18n = await initI18n({ lng });
	for (const code of ["de", "en", "fr"] as const) i18n.addResourceBundle(code, "process-builder", plugin.i18n[code], true, true);
	return { i18n, ...render(<I18nextProvider i18n={i18n}>{ui}</I18nextProvider>) };
}
