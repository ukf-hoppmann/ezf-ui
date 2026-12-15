import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { molecularDataApi } from "../../../../../src/plugins/molecular-data/api";
import type { SnvColumns, SnvState, SnvTablePage } from "../../../../../src/plugins/molecular-data/types";
import { useVariantPage } from "../../../../../src/plugins/molecular-data/variants/useVariantPage";
import { LocationProbe } from "../../../../helpers/LocationProbe";
import { fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { jsonAnswer } from "../../../../helpers/patientHost";

const config: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true, variants: true } } } };

const stateOf = (generation: number, count = 120): SnvState => ({
	status: "loaded", loading: false, load_id: `load-${generation}`, generation, patients: [{ patient_id: "p-1", analysis_id: "a-1" }],
	variant_count: count, annotation_names: [], loaded_at: "2026-12-03T10:00:00Z", warnings: [], filter: null,
});
const columnsOf = (generation: number): SnvColumns => ({ generation, columns: [{ path: ["variant", "chromosome"], group: "variant", label: "chromosome", type: "text" }] });
/** A page as the backend answers it: rows `startRow` to `endRow`, capped at `total`. */
const pageOf = (generation: number, total: number, startRow: number, endRow: number): SnvTablePage => ({
	source: "loaded", total, offset: startRow, generation,
	rows: Array.from({ length: Math.max(Math.min(endRow, total) - startRow, 0) }, (_, index) => ({ variant_id: `v-${startRow + index}`, variant: { chromosome: "1" }, general: {}, specific: {} })),
});
const rangeOf = (request: Request) => {
	const bytes = Uint8Array.from(atob(new URL(request.url).searchParams.get("filter")!), (char) => char.charCodeAt(0));
	const { startrow, endrow } = JSON.parse(new TextDecoder().decode(bytes)).tablefilterquery.properties;
	return { startRow: startrow.minimum === 0 ? 0 : startrow.minimum - 1, endRow: endrow.maximum as number };
};
const errorAnswer = (status: number, code: string) => new Response(JSON.stringify({ status, code, user_message: `m ${code}` }), { status, headers: { "Content-Type": "application/json" } });

function Probe() {
	const variants = useVariantPage();
	return (
		<div>
			<span data-testid="status">{variants.status}</span>
			{variants.status === "ready" && (
				<>
					<span data-testid="ids">{variants.rows.map((row) => row.variant_id).join(",")}</span>
					<span data-testid="total">{variants.total}</span>
					<span data-testid="page">{variants.page}</span>
					<span data-testid="size">{variants.size}</span>
					<span data-testid="pages">{variants.pageCount}</span>
					<span data-testid="busy">{String(variants.loading)}</span>
					<span data-testid="columns">{variants.columns.length}</span>
					<button data-testid="to-3" onClick={() => variants.setPage(3)} />
					<button data-testid="size-50" onClick={() => variants.setSize(50)} />
				</>
			)}
			{variants.status === "error" && <button data-testid="retry" onClick={variants.retry} />}
		</div>
	);
}

async function start(entry: string, answers: Record<string, FakeAnswer>) {
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection(answers);
	const store = createAppStore({ registry, connection: backend.connection });
	await act(async () => {
		render(
			<PluginRegistryProvider registry={registry}>
				<StoreProvider store={store}>
					<MemoryRouter initialEntries={[entry]}>
						<Probe />
						<LocationProbe testId="url" />
					</MemoryRouter>
				</StoreProvider>
			</PluginRegistryProvider>,
		);
	});
	return { backend, store };
}

/** The usual backend: `total` variants, the state of `generation`. */
const backendOf = (generation = 3, total = 120): Record<string, FakeAnswer> => ({
	"/getSnvState": () => jsonAnswer(stateOf(generation, total)),
	"/getSnvColumns": () => jsonAnswer(columnsOf(generation)),
	"/getSnvTable": (request) => {
		const { startRow, endRow } = rangeOf(request);
		return jsonAnswer(pageOf(generation, total, startRow, endRow));
	},
});
const text = (id: string) => screen.getByTestId(id).textContent;
const ready = () => waitFor(() => expect(text("status")).toBe("ready"));
const tableCalls = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getSnvTable");

describe("useVariantPage", () => {
	afterEach(cleanup);

	it("shows the first page of 25 without parameters", async () => {
		const { backend } = await start("/x", backendOf());
		await ready();

		expect([text("page"), text("size"), text("total"), text("pages"), text("columns")]).toEqual(["1", "25", "120", "5", "1"]);
		expect(text("ids")!.split(",")).toHaveLength(25);
		expect(rangeOf(tableCalls(backend.requests)[0]!)).toEqual({ startRow: 0, endRow: 25 });
	});

	it("reads page and size from the URL and asks for exactly that range", async () => {
		const { backend } = await start("/x?page=2&size=10", backendOf());
		await ready();

		expect([text("page"), text("size"), text("pages")]).toEqual(["2", "10", "12"]);
		expect(text("ids")!.split(",")[0]).toBe("v-10");
		expect(rangeOf(tableCalls(backend.requests)[0]!)).toEqual({ startRow: 10, endRow: 20 });
	});

	it.each(["7", "0", "abc", ""])("takes the size 25 for the invalid size '%s'", async (size) => {
		await start(`/x?size=${size}`, backendOf());
		await ready();

		expect(text("size")).toBe("25");
	});

	it.each(["0", "-2", "abc", "1.5"])("takes page 1 for the invalid page '%s'", async (page) => {
		await start(`/x?page=${page}`, backendOf());
		await ready();

		expect(text("page")).toBe("1");
	});

	it("moves to the last page when the page is too large", async () => {
		await start("/x?page=99", backendOf());

		await waitFor(() => expect(text("url")).toBe("/x?page=5"));
		await waitFor(() => expect(text("ids")!.split(",")[0]).toBe("v-100"));
		expect(text("page")).toBe("5");
	});

	it("moves to page 1 and drops the parameter when nothing is loaded in the range", async () => {
		await start("/x?page=4", backendOf(3, 0));

		await waitFor(() => expect(text("url")).toBe("/x"));
		await ready();
		expect([text("total"), text("pages")]).toEqual(["0", "1"]);
	});

	it("changes the page by navigating and asks for the new range", async () => {
		const { backend } = await start("/x", backendOf());
		await ready();

		await act(async () => screen.getByTestId("to-3").click());

		await waitFor(() => expect(text("url")).toBe("/x?page=3"));
		await waitFor(() => expect(text("ids")!.split(",")[0]).toBe("v-50"));
		expect(rangeOf(tableCalls(backend.requests).at(-1)!)).toEqual({ startRow: 50, endRow: 75 });
	});

	it("keeps the first visible variant visible when the size changes", async () => {
		await start("/x?page=3", backendOf()); // variants 50 to 74
		await ready();

		await act(async () => screen.getByTestId("size-50").click());

		await waitFor(() => expect(text("url")).toBe("/x?page=2&size=50")); // variants 50 to 99
		await waitFor(() => expect(text("ids")!.split(",")[0]).toBe("v-50"));
	});

	it("is pending while the state is asked for and none when nothing is loaded", async () => {
		await start("/x", { "/getSnvState": () => jsonAnswer({ status: "none", loading: false }) });

		await waitFor(() => expect(text("status")).toBe("none"));
	});

	it("is none on 404 snv_cache_not_found of the columns or the page", async () => {
		await start("/x", { ...backendOf(), "/getSnvColumns": () => errorAnswer(404, "snv_cache_not_found") });
		await waitFor(() => expect(text("status")).toBe("none"));
		cleanup();

		await start("/x", { ...backendOf(), "/getSnvTable": () => errorAnswer(404, "snv_cache_not_found") });
		await waitFor(() => expect(text("status")).toBe("none"));
	});

	it("is an error with a retry for another error, and recovers", async () => {
		let failing = true;
		const working = backendOf();
		const { backend } = await start("/x", {
			...working,
			"/getSnvTable": (request) => (failing ? errorAnswer(503, "variant_filter_cache_capacity") : (working["/getSnvTable"] as (request: Request) => Response)(request)),
		});
		await waitFor(() => expect(text("status")).toBe("error"));
		const calls = tableCalls(backend.requests).length;

		failing = false;
		await act(async () => screen.getByTestId("retry").click());

		await ready();
		expect(tableCalls(backend.requests).length).toBeGreaterThan(calls);
	});

	it("asks for columns and page anew for a new generation and keeps the page", async () => {
		let generation = 3;
		const { backend, store } = await start("/x?page=2", {
			"/getSnvState": () => jsonAnswer(stateOf(generation)),
			"/getSnvColumns": () => jsonAnswer(columnsOf(generation)),
			"/getSnvTable": (request) => jsonAnswer(pageOf(generation, 120, rangeOf(request).startRow, rangeOf(request).endRow)),
		});
		await ready();
		const before = backend.requests.length;

		generation = 4;
		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));

		await waitFor(() => {
			const later = backend.requests.slice(before).map((request) => new URL(request.url).pathname);
			expect(later).toContain("/getSnvColumns");
			expect(later).toContain("/getSnvTable");
		});
		await ready();
		expect(text("page")).toBe("2");
		expect(text("url")).toBe("/x?page=2");
	});

	it("asks for the columns of the generation a page reports when it differs from the loaded state", async () => {
		const columnsAsked: number[] = [];
		await start("/x", {
			"/getSnvState": () => jsonAnswer(stateOf(3)),
			"/getSnvColumns": () => {
				columnsAsked.push(columnsAsked.length);
				return jsonAnswer(columnsOf(columnsAsked.length === 1 ? 3 : 4));
			},
			"/getSnvTable": (request) => jsonAnswer(pageOf(4, 120, rangeOf(request).startRow, rangeOf(request).endRow)),
		});

		await waitFor(() => expect(columnsAsked.length).toBe(2));
		await ready();
	});
});
