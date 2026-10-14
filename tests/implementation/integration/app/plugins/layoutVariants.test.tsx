import { cleanup, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, coreTestIds, createAppRouter, initI18n, PluginRegistryProvider, AuthProvider } from "../../../../../src/core";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { createErrors } from "../../../../../src/core/errors/createErrors";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { createModals } from "../../../../../src/core/modals/createModals";

/** The start as `main.tsx` does it, with one layout plugin switched on and the router at a fixed location. */
async function startAt(path: string, pluginId: string) {
	const i18n = await initI18n({ lng: "en" });
	const logging = createLogging();
	const config = { plugins: { [pluginId]: { enabled: true } } };
	const registry = await startPlugins({ config, catalogue, i18n, logging, errors: createErrors({ logging, modals: createModals() }) });
	if (!registry) throw new Error("the plugins did not start");
	render(
		<I18nextProvider i18n={i18n}>
			<AuthProvider auth={fakeAuth()}>
				<PluginRegistryProvider registry={registry}>
					<AppRouter router={createAppRouter({ registry, initialEntries: [path], logger: logging.forOrigin("core") })} />
				</PluginRegistryProvider>
			</AuthProvider>
		</I18nextProvider>,
	);
}

describe("the layout example plugins", () => {
	afterEach(cleanup);

	it("layout-plain: only the global header, no sub header and no sidebar", async () => {
		await startAt("/layout-plain/main", "layout-plain");

		expect(await screen.findByText("Layout: global header only.")).toBeTruthy();
		expect(screen.getByTestId(coreTestIds.appBar)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.pageHeader)).toBeNull();
		expect(screen.queryByTestId(coreTestIds.sidebar)).toBeNull();
	});

	it("layout-header: global header and sub header, no sidebar", async () => {
		await startAt("/layout-header/main", "layout-header");

		const header = await screen.findByText("Sub header: global header and sub header");
		expect(header.closest(`[data-testid="${coreTestIds.pageHeader}"]`)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.sidebar)).toBeNull();
	});

	it("layout-sidebar: global header and sidebar, no sub header", async () => {
		await startAt("/layout-sidebar/main", "layout-sidebar");

		expect(await screen.findByText("Entry 1: global header and sidebar.")).toBeTruthy();
		expect(screen.getByTestId(coreTestIds.sidebar)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.pageHeader)).toBeNull();
	});

	it("layout-header-sidebar: global header, sub header and sidebar", async () => {
		await startAt("/layout-header-sidebar/main/layout-header-sidebar/second", "layout-header-sidebar");

		const header = await screen.findByText("Sub header: global header, sub header and sidebar (2)");
		expect(header.closest(`[data-testid="${coreTestIds.pageHeader}"]`)).toBeTruthy();
		expect(screen.getByTestId(coreTestIds.sidebar)).toBeTruthy();
	});
});
