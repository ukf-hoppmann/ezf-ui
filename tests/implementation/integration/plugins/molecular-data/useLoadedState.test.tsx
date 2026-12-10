import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { createAppStore, initI18n, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { useLoadedState } from "../../../../../src/plugins/molecular-data";
import { molecularDataApi } from "../../../../../src/plugins/molecular-data/api";
import type { SnvState } from "../../../../../src/plugins/molecular-data/types";
import { fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { jsonAnswer } from "../../../../helpers/patientHost";

const config: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true } } } };

const none: SnvState = { status: "none", loading: false };
const loadedState: SnvState = {
	status: "loaded",
	loading: false,
	load_id: "load-1",
	generation: 1,
	patients: [{ patient_id: "a1b2", analysis_id: "c3d4" }],
	variant_count: 10,
	annotation_names: ["gnomad"],
	loaded_at: "2026-12-03T10:00:00Z",
	warnings: [],
	filter: null,
};

function Probe() {
	const state = useLoadedState();
	return (
		<div>
			<span data-testid="status">{state.status}</span>
			{state.status === "loaded" && <span data-testid="count">{state.variant_count}</span>}
			{state.status === "error" && <button data-testid="retry" onClick={state.retry} />}
		</div>
	);
}

async function start(answers: Record<string, FakeAnswer>, mountProbe = true) {
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection(answers);
	const store = createAppStore({ registry, connection: backend.connection });
	if (mountProbe) {
		await act(async () => {
			render(
				<StoreProvider store={store}>
					<Probe />
				</StoreProvider>,
			);
		});
	}
	return { store, backend };
}

const status = () => screen.getByTestId("status").textContent;
const stateCalls = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getSnvState").length;
const later = <T,>() => {
	let resolve!: (value: T) => void;
	const promise = new Promise<T>((done) => (resolve = done));
	return { promise, resolve };
};

describe("useLoadedState", () => {
	afterEach(cleanup);

	it("is pending while the first request runs, then none", async () => {
		const answer = later<Response>();
		await start({ "/getSnvState": () => answer.promise });
		expect(status()).toBe("pending");

		await act(async () => answer.resolve(jsonAnswer(none)));

		await waitFor(() => expect(status()).toBe("none"));
	});

	it("shows the loaded state with the fields of the backend", async () => {
		await start({ "/getSnvState": () => jsonAnswer(loadedState) });

		await waitFor(() => expect(status()).toBe("loaded"));
		expect(screen.getByTestId("count").textContent).toBe("10");
	});

	it("is error when the request fails, and retry asks again", async () => {
		let failing = true;
		const { backend } = await start({ "/getSnvState": () => (failing ? new Response(null, { status: 403 }) : jsonAnswer(loadedState)) });
		await waitFor(() => expect(status()).toBe("error"));

		failing = false;
		await act(async () => screen.getByTestId("retry").click());

		await waitFor(() => expect(status()).toBe("loaded"));
		expect(stateCalls(backend.requests)).toBe(2);
	});

	it("keeps the known state while a load makes it fetch again", async () => {
		const second = later<Response>();
		let calls = 0;
		const { store } = await start({ "/getSnvState": () => (++calls === 1 ? jsonAnswer(loadedState) : second.promise), "/loadSnvData": () => jsonAnswer({ generation: 2 }) });
		await waitFor(() => expect(status()).toBe("loaded"));

		await act(async () => void (await store.dispatch(molecularDataApi.endpoints.loadSnvData.initiate([{ patient_id: "a1b2", analysis_id: "c3d4" }]))));

		await waitFor(() => expect(calls).toBe(2));
		expect(status()).toBe("loaded");
		await act(async () => second.resolve(jsonAnswer(none)));
		await waitFor(() => expect(status()).toBe("none"));
	});

	it("asks again when the browser tab comes back to the foreground", async () => {
		const { backend } = await start({ "/getSnvState": () => jsonAnswer(loadedState) });
		await waitFor(() => expect(status()).toBe("loaded"));
		expect(stateCalls(backend.requests)).toBe(1);

		await act(async () => void window.dispatchEvent(new Event("focus")));

		await waitFor(() => expect(stateCalls(backend.requests)).toBe(2));
	});

	it("does not ask the backend while no view uses it", async () => {
		const { backend } = await start({ "/getSnvState": () => jsonAnswer(none) }, false);

		await new Promise((resolve) => setTimeout(resolve, 50));
		act(() => void window.dispatchEvent(new Event("focus")));

		expect(stateCalls(backend.requests)).toBe(0);
	});
});
