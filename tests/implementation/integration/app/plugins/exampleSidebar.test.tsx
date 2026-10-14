import { cleanup, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, coreTestIds, createAppRouter, initI18n, PluginRegistryProvider, type PluginSelection, AuthProvider } from "../../../../../src/core";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { createErrors } from "../../../../../src/core/errors/createErrors";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { createModals } from "../../../../../src/core/modals/createModals";

/** The start as `main.tsx` does it, with the router at a fixed location (as after a reload). */
async function startAt(path: string, config: PluginSelection, lng = "de") {
	const i18n = await initI18n({ lng });
	const logging = createLogging();
	const sink = new MemorySink("console");
	logging.addSink(sink, { level: "debug" });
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
	return { registry, sink };
}

const both: PluginSelection = { plugins: { example: { enabled: true }, "example-addon": { enabled: true } } };
const hostOnly: PluginSelection = { plugins: { example: { enabled: true } } };
const addonOnly: PluginSelection = { plugins: { "example-addon": { enabled: true } } };

const entryId = (ownerId: string, name: string) => coreTestIds.sidebarItem("example.hub", ownerId, name);

describe("the example plugins in the sidebar", () => {
	afterEach(cleanup);

	it("shows the entry of the addon under its address, with the tab and the entry selected", async () => {
		await startAt("/example/hub/example-addon/panel", both);

		expect(await screen.findByText("Dieser Eintrag stammt aus einem zweiten Plugin.")).toBeTruthy();
		expect(screen.getByTestId(coreTestIds.navTab("example", "hub")).getAttribute("aria-selected")).toBe("true");
		expect(screen.getByTestId(entryId("example-addon", "panel")).getAttribute("aria-current")).toBe("page");
		expect(screen.getByTestId(entryId("example", "start"))).toBeTruthy();
	});

	it("fills the header of the main route from the page of the addon", async () => {
		await startAt("/example/hub/example-addon/panel", both);

		const header = await screen.findByText("Zusatzbereich des Beispiel-Plugins");
		expect(header.closest(`[data-testid="${coreTestIds.pageHeader}"]`)).toBeTruthy();
	});

	it("leads the main route to the first entry, the one of the host itself", async () => {
		await startAt("/example/hub", both);

		expect(await screen.findByText("Eigener Eintrag des Beispiel-Plugins.")).toBeTruthy();
		expect(screen.getByTestId(entryId("example", "start")).getAttribute("aria-current")).toBe("page");
	});

	it("shows the texts in the language of the interface", async () => {
		await startAt("/example/hub/example-addon/panel", both, "en");

		expect(await screen.findByText("This entry comes from a second plugin.")).toBeTruthy();
		expect(screen.getByTestId(entryId("example-addon", "panel")).textContent).toBe("Add-on panel");
	});

	it("has neither the tab nor the entry when the host is switched off, and blocks the addon without an error", async () => {
		const { registry, sink } = await startAt("/example/hub/example-addon/panel", addonOnly);

		expect(await screen.findByTestId(coreTestIds.unavailable)).toBeTruthy();
		expect(screen.queryAllByRole("tab")).toHaveLength(0);
		expect(registry.statuses()).toContainEqual(expect.objectContaining({ id: "example-addon", status: "blocked", code: "requires-disabled" }));
		expect(sink.entries.filter((entry) => entry.level === "error")).toEqual([]);
	});

	it("shows only the entry of the host and a notice in the content when the addon is switched off", async () => {
		await startAt("/example/hub/example-addon/panel", hostOnly);

		expect(await screen.findByTestId(coreTestIds.unavailable)).toBeTruthy();
		expect(screen.getByTestId(entryId("example", "start"))).toBeTruthy();
		expect(screen.queryByTestId(entryId("example-addon", "panel"))).toBeNull();
		expect(screen.getByTestId(coreTestIds.navTab("example", "hub")).getAttribute("aria-selected")).toBe("true");
	});
});
