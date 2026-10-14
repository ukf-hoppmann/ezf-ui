import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import {
	AppRouter,
	AuthProvider,
	createAppRouter,
	createAppStore,
	initI18n,
	PluginRegistryProvider,
	StoreProvider,
	type PluginSelection,
} from "../../../../../src/core";
import { exampleTestIds } from "../../../../../src/plugins/example";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";

const { connection } = fakeConnection();

/** The start as `startApp` does it up to the store, with the router at the page of the example plugin. */
async function start(config: PluginSelection, lng = "de") {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue, i18n });
	if (!registry) throw new Error("the plugins did not start");
	const store = createAppStore({ registry, connection });
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<AuthProvider auth={fakeAuth()}>
					<PluginRegistryProvider registry={registry}>
						<StoreProvider store={store}>
							<AppRouter router={createAppRouter({ registry, initialEntries: ["/example/overview"] })} />
						</StoreProvider>
					</PluginRegistryProvider>
				</AuthProvider>
			</I18nextProvider>,
		);
	});
	return { store };
}

const on: PluginSelection = { plugins: { example: { enabled: true } } };
const off: PluginSelection = { plugins: { example: { enabled: false } } };

describe("the example plugin with its own state", () => {
	afterEach(cleanup);

	it("shows the counter at 0 and raises it with each click, in its compartment of the store", async () => {
		const { store } = await start(on);

		expect((await screen.findByTestId(exampleTestIds.counterValue)).textContent).toBe("0");
		fireEvent.click(screen.getByTestId(exampleTestIds.counterButton));
		fireEvent.click(screen.getByTestId(exampleTestIds.counterButton));

		expect(screen.getByTestId(exampleTestIds.counterValue).textContent).toBe("2");
		// Next to the compartment lies the cache of the plugin's own API (see exampleApi.test.tsx).
		expect(store.getState()).toMatchObject({ example: { count: 2 } });
		expect(Object.keys(store.getState()).sort()).toEqual(["example", "example.api"]);
	});

	it("labels the button in the language of the interface", async () => {
		await start(on, "en");

		expect((await screen.findByTestId(exampleTestIds.counterButton)).textContent).toBe("Count up");
	});

	it("has no compartment in the store when it is switched off", async () => {
		const { store } = await start(off);

		expect(store.getState()).not.toHaveProperty("example");
		expect(store.getState()).not.toHaveProperty(["example.api"]);
		expect(screen.queryByTestId(exampleTestIds.counterValue)).toBeNull();
	});
});
