import { cleanup, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { coreTestIds, initI18n, PluginRegistryProvider, RootLayout } from "../../../../../src/core";

async function renderLayout(lng: string) {
	const i18n = await initI18n({ lng });
	render(
		<I18nextProvider i18n={i18n}>
			<PluginRegistryProvider registry={{ active: () => [], statuses: () => [] }}>
				<RootLayout />
			</PluginRegistryProvider>
		</I18nextProvider>,
	);
}

describe("RootLayout", () => {
	afterEach(cleanup);

	it("renders root, app bar and main area with their test ids", async () => {
		await renderLayout("de");

		expect(screen.getByTestId(coreTestIds.rootLayout)).toBeDefined();
		expect(screen.getByTestId(coreTestIds.appBar)).toBeDefined();
		expect(screen.getByTestId(coreTestIds.main)).toBeDefined();
	});

	it("shows the app title in the app bar", async () => {
		await renderLayout("de");

		expect(screen.getByTestId(coreTestIds.appBar).textContent).toBe("ET");
	});

	it("labels the main area in the active language", async () => {
		await renderLayout("en");

		expect(screen.getByTestId(coreTestIds.main).getAttribute("aria-label")).toBe("Main content");
	});
});
