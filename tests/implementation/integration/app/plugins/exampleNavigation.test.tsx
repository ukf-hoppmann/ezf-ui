import { cleanup, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import {
	AppRouter,
	AuthProvider,
	coreTestIds,
	createAppRouter,
	createAppStore,
	initI18n,
	PluginRegistryProvider,
	StoreProvider,
	type PluginSelection,
} from "../../../../../src/core";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";

const { connection } = fakeConnection();

/** The start as `main.tsx` does it, with the router at a fixed location (as after a reload). */
async function startAt(path: string, config: PluginSelection, lng = "de") {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue, i18n });
	if (!registry) throw new Error("the plugins did not start");
	render(
		<I18nextProvider i18n={i18n}>
			<AuthProvider auth={fakeAuth()}>
				<PluginRegistryProvider registry={registry}>
					<StoreProvider store={createAppStore({ registry, connection })}>
						<AppRouter router={createAppRouter({ registry, initialEntries: [path] })} />
					</StoreProvider>
				</PluginRegistryProvider>
			</AuthProvider>
		</I18nextProvider>,
	);
}

const on: PluginSelection = { plugins: { example: { enabled: true } } };
const off: PluginSelection = { plugins: { example: { enabled: false } } };

describe("the example plugin in the navigation", () => {
	afterEach(cleanup);

	it("shows its tab, selected, and its page under its URL", async () => {
		await startAt("/example/overview", on);

		const tab = await screen.findByTestId(coreTestIds.navTab("example", "overview"));
		expect(tab.textContent).toBe("Übersicht");
		expect(tab.getAttribute("aria-selected")).toBe("true");
		expect(await screen.findByText("Dieses Plugin enthält keine Fachlogik.")).toBeTruthy();
	});

	it("fills the header of its main route from the page", async () => {
		await startAt("/example/overview", on);

		const header = await screen.findByText("Übersicht des Beispiel-Plugins");
		expect(header.closest(`[data-testid="${coreTestIds.pageHeader}"]`)).toBeTruthy();
	});

	it("leads / to its tab, being the only one", async () => {
		await startAt("/", on);

		expect(await screen.findByText("Dieses Plugin enthält keine Fachlogik.")).toBeTruthy();
	});

	it("shows its texts in the language of the interface", async () => {
		await startAt("/example/overview", on, "en");

		expect((await screen.findByTestId(coreTestIds.navTab("example", "overview"))).textContent).toBe("Overview");
		expect(await screen.findByText("This plugin has no business logic.")).toBeTruthy();
	});

	it("has no tab and shows 'not available' under its URL when it is switched off", async () => {
		await startAt("/example/overview", off);

		expect(await screen.findByTestId(coreTestIds.unavailable)).toBeTruthy();
		expect(screen.queryAllByRole("tab")).toHaveLength(0);
	});
});
