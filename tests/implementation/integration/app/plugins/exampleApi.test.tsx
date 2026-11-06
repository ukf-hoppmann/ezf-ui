import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import {
	AppRouter,
	AuthProvider,
	banners,
	createAppRouter,
	createAppStore,
	initI18n,
	PluginRegistryProvider,
	StoreProvider,
	type PluginSelection,
} from "../../../../../src/core";
import { exampleTestIds } from "../../../../../src/plugins/example";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeBackendUrl, fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";

/** The start as `startApp` does it up to the store, on a fake backend, with the router at the page of the example plugin. */
async function start(config: PluginSelection, answers: Record<string, FakeAnswer>, lng = "en") {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue, i18n });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection(answers);
	const store = createAppStore({ registry, connection: backend.connection });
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
	return { store, ...backend };
}

const on: PluginSelection = { plugins: { example: { enabled: true } } };
const off: PluginSelection = { plugins: { example: { enabled: false } } };
const versionText = () => screen.getByTestId(exampleTestIds.backendVersion).textContent;

describe("the example plugin with its own endpoint", () => {
	afterEach(cleanup);

	it("shows the version of the backend, asked at <api.url>/version with the cookies", async () => {
		const { requests } = await start(on, { "/version": new Response("1.2.3") });

		await waitFor(() => expect(versionText()).toBe("1.2.3"));
		expect(requests).toHaveLength(1);
		expect(requests[0]!.url).toBe(`${fakeBackendUrl}/version`);
		expect(requests[0]!.credentials).toBe("include");
	});

	it("keeps the answer in its own cache under example.api", async () => {
		const { store } = await start(on, { "/version": new Response("1.2.3") });
		await waitFor(() => expect(versionText()).toBe("1.2.3"));

		expect(Object.keys(store.getState()).sort()).toEqual(["example", "example.api"]);
	});

	it("shows a hint while the version is loading", async () => {
		await start(on, { "/version": () => new Promise<Response>(() => {}) });

		expect(await screen.findByTestId(exampleTestIds.backendVersion)).toBeTruthy();
		expect(versionText()).toBe("Loading …");
	});

	it.each([
		["a backend that does not answer", new TypeError("Failed to fetch")],
		["the status 500", new Response(null, { status: 500 })],
		["the status 404", new Response(null, { status: 404 })],
	])("shows only a retry button instead of the version after %s", async (_name, failure) => {
		await start(on, { "/version": failure });

		await waitFor(() => expect(versionText()).toBe("Try again"));
	});

	it("reports a failed request that is not a lost connection as a banner with the text of the page, and loads again on retry", async () => {
		const show = vi.spyOn(banners, "show");
		let fail = true;
		await start(on, { "/version": () => (fail ? new Response(null, { status: 404 }) : new Response("1.2.3")) });
		await waitFor(() => expect(versionText()).toBe("Try again"));

		expect(show).toHaveBeenCalledWith({ severity: "error", message: "The version could not be loaded.", autoHideMs: 6000 });
		fail = false;
		fireEvent.click(screen.getByTestId(exampleTestIds.backendVersionRetry));

		await waitFor(() => expect(versionText()).toBe("1.2.3"));
		show.mockRestore();
	});

	it("shows the texts in the language of the interface", async () => {
		await start(on, { "/version": () => new Promise<Response>(() => {}) }, "de");

		expect(await screen.findByTestId(exampleTestIds.backendVersion)).toBeTruthy();
		expect(versionText()).toBe("Wird geladen …");
	});

	it("has no cache and asks nothing when it is switched off", async () => {
		const { store, requests } = await start(off, { "/version": new Response("1.2.3") });

		expect(Object.keys(store.getState())).toEqual([]);
		expect(screen.queryByTestId(exampleTestIds.backendVersion)).toBeNull();
		expect(requests).toHaveLength(0);
	});
});
