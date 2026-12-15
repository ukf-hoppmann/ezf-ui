import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { resolveSettingsFiles } from "../../../../../src/core/config/resolveSettingsFiles";
import { AppRouter, AuthProvider, coreTestIds, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { molecularDataTestIds } from "../../../../../src/plugins/molecular-data";
import { molecularDataApi } from "../../../../../src/plugins/molecular-data/api";
import type { SnvColumn, SnvColumns, SnvRow, SnvState, SnvTablePage } from "../../../../../src/plugins/molecular-data/types";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { jsonAnswer } from "../../../../helpers/patientHost";

const t = molecularDataTestIds;
const path = "/molecular-data/genetics/molecular-data/variants";
const filterPath = "/molecular-data/genetics/molecular-data/filter";
const both: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true, variants: true } } } };
const variantsOff: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true, variants: false } } } };
const filterOff: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: false, variants: true } } } };

const anna = { patient_id: "p-anna", analysis_id: "a-1", first_name: "Anna", last_name: "Muster", primary_hospital_id: "05687261" };
const bernd = { patient_id: "p-bernd", analysis_id: "b-1", first_name: "Bernd", last_name: "Beispiel", primary_hospital_id: "00000002" };

const stateOf = (generation: number, patients: object[] = [anna, bernd], count = 60): SnvState =>
	({ status: "loaded", loading: false, load_id: `load-${generation}`, generation, patients, variant_count: count, annotation_names: [], loaded_at: "2026-12-03T14:07:00Z", warnings: [], filter: null }) as SnvState;
const none: SnvState = { status: "none", loading: false };

const col = (p: string[], type: SnvColumn["type"] = "text"): SnvColumn => ({ path: p, group: p[0] as SnvColumn["group"], label: p[p.length - 1]!, type });
const columnsOf = (generation: number): SnvColumns => ({
	generation,
	columns: [
		col(["variant", "chromosome"]), col(["variant", "start_position"], "number"), col(["variant", "reference_allele"]), col(["variant", "alt_allele"]), col(["variant", "variant_type"]),
		col(["general", "hugo_symbol"]), col(["general", "CChange"]), col(["general", "AAChange"]), col(["general", "transcript"]), col(["general", "sequence_ontology"]),
		col(["general", "is_gene_positive_list"], "boolean"),
		col(["specific", "p-anna", "zygosity"], "enum"), col(["specific", "p-bernd", "zygosity"], "enum"),
	],
});
/** Variant `n`: carried by Anna (and by Bernd for even `n`). */
const rowOf = (n: number): SnvRow => ({
	variant_id: `v-${n}`,
	variant: { chromosome: "1", start_position: 100000 + n, reference_allele: "A", alt_allele: "G", variant_type: "germline" },
	general: { hugo_symbol: [`GENE${n}`], CChange: ["c.1A>G"], sequence_ontology: ["missense_variant"], is_gene_positive_list: [n === 1] },
	specific: { "p-anna": { zygosity: "hom" }, ...(n % 2 === 0 ? { "p-bernd": { zygosity: "het" } } : {}) },
});
const rangeOf = (request: Request) => {
	const bytes = Uint8Array.from(atob(new URL(request.url).searchParams.get("filter")!), (char) => char.charCodeAt(0));
	const { startrow, endrow } = JSON.parse(new TextDecoder().decode(bytes)).tablefilterquery.properties;
	return { startRow: startrow.minimum === 0 ? 0 : startrow.minimum - 1, endRow: endrow.maximum as number };
};
/** The backend: the state, the columns and the variants `0..total-1` of `generation`. */
const pageOf = (generation: number, total: number, request: Request): SnvTablePage => {
	const { startRow, endRow } = rangeOf(request);
	return { source: "loaded", total, offset: startRow, generation, rows: Array.from({ length: Math.max(Math.min(endRow, total) - startRow, 0) }, (_, index) => rowOf(startRow + index + 1)) };
};
const errorAnswer = (status: number, code: string) => new Response(JSON.stringify({ status, code, user_message: `Message of ${code}` }), { status, headers: { "Content-Type": "application/json" } });

async function start(entry: string, answers: Record<string, FakeAnswer> = {}, config: PluginSelection = both, lng = "en") {
	const world = { generation: 3, total: 60, state: undefined as SnvState | undefined };
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection({
		"/getSnvState": () => jsonAnswer(world.state ?? stateOf(world.generation, [anna, bernd], world.total)),
		"/getSnvColumns": () => jsonAnswer(columnsOf(world.generation)),
		"/getSnvTable": (request) => jsonAnswer(pageOf(world.generation, world.total, request)),
		...answers,
	});
	const store = createAppStore({ registry, connection: backend.connection });
	const router = createAppRouter({ registry, coreContributions, initialEntries: [entry] });
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<AuthProvider auth={fakeAuth()}>
					<PluginRegistryProvider registry={registry}>
						<StoreProvider store={store}>
							<AppRouter router={router} />
						</StoreProvider>
					</PluginRegistryProvider>
				</AuthProvider>
			</I18nextProvider>,
		);
	});
	const where = () => router.state.location.pathname + router.state.location.search;
	return { backend, store, world, where, registry };
}

const tableCalls = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getSnvTable");
const text = (id: string) => screen.getByTestId(id).textContent;
const slot = (variant: number, key: string) => screen.getByTestId(t.variantSlot(`v-${variant}`, key));
const papers = () => screen.getAllByTestId(/^molecular-data\.variant-paper\./);
const entry = (name: string) => screen.queryByTestId(coreTestIds.sidebarItem("molecular-data.genetics", "molecular-data", name));

describe("the page Varianten", () => {
	afterEach(cleanup);

	it("shows the count, the header row and one paper per variant with the slots of the default layout", async () => {
		await start(path);

		expect(await screen.findByTestId(t.variantsPage)).toBeTruthy();
		await waitFor(() => expect(papers()).toHaveLength(25));
		expect(text(t.variantsCount)).toBe("60 variants");
		expect(text(t.variantsHeader)).toBe("VariantGene · HGVSConsequenceMuster, AnnaBeispiel, Bernd");
		expect(slot(1, "variant").textContent).toBe("chr1:100,001 A>Ggermline");
		expect(slot(1, "gene").textContent).toBe("GENE1c.1A>G");
		expect(slot(1, "consequence").textContent).toBe("missense_variantPositive list");
		expect(slot(2, "consequence").textContent).toBe("missense_variant");
	});

	it("shows a patient slot per loaded patient, coloured by zygosity, and a dashed empty box for a patient who does not carry the variant", async () => {
		await start(path);
		await waitFor(() => expect(papers()).toHaveLength(25));

		expect(slot(2, "patient.p-anna").textContent).toBe("hom");
		expect(slot(2, "patient.p-bernd").textContent).toBe("het");
		expect(slot(1, "patient.p-anna").textContent).toBe("hom");
		expect(slot(1, "patient.p-bernd").textContent).toBe("");
		expect(within(slot(1, "patient.p-bernd")).getByRole("img", { name: /wild/i })).toBeTruthy();
		expect(within(slot(2, "patient.p-bernd")).queryByRole("img")).toBeNull();
		expect(slot(2, "patient.p-anna").querySelector(".MuiChip-colorPrimary.MuiChip-filled")).not.toBeNull();
		expect(slot(2, "patient.p-bernd").querySelector(".MuiChip-colorInfo.MuiChip-filled")).not.toBeNull();
	});

	it("shows the texts and number formats of the language", async () => {
		await start(path, {}, both, "de");

		await waitFor(() => expect(papers()).toHaveLength(25));
		expect(text(t.variantsCount)).toBe("60 Varianten");
		expect(text(t.variantsHeader)).toBe("VarianteGen · HGVSFolgeMuster, AnnaBeispiel, Bernd");
		expect(slot(1, "variant").textContent).toBe("chr1:100.001 A>Ggermline");
		expect(slot(1, "consequence").textContent).toBe("missense_variantPositivliste");
	});

	it("drops slots and fields the backend does not deliver", async () => {
		await start(path, { "/getSnvColumns": () => jsonAnswer({ generation: 3, columns: columnsOf(3).columns.filter((c) => c.path[0] === "variant") }) });
		await waitFor(() => expect(papers()).toHaveLength(25));

		expect(text(t.variantsHeader)).toBe("Variant");
		expect(screen.queryByTestId(t.variantSlot("v-1", "gene"))).toBeNull();
	});

	it("asks for the first 25 variants and shows one more page in the URL when turning the page", async () => {
		const { backend, where } = await start(path);
		await waitFor(() => expect(papers()).toHaveLength(25));
		expect(rangeOf(tableCalls(backend.requests)[0]!)).toEqual({ startRow: 0, endRow: 25 });

		await act(async () => fireEvent.click(screen.getByTestId(t.variantsPageNext)));

		await waitFor(() => expect(where()).toBe(`${path}?page=2`));
		await waitFor(() => expect(screen.queryByTestId(t.variantPaper("v-26"))).toBeTruthy());
		expect(rangeOf(tableCalls(backend.requests).at(-1)!)).toEqual({ startRow: 25, endRow: 50 });
		expect(screen.queryByTestId(t.variantPaper("v-1"))).toBeNull();
	});

	it("turns the page with the selection below the papers as well", async () => {
		const { where } = await start(`${path}?page=2`);
		await waitFor(() => expect(papers()).toHaveLength(25));

		await act(async () => fireEvent.click(screen.getByTestId(t.variantsPagePreviousBottom)));

		await waitFor(() => expect(where()).toBe(path));
		await waitFor(() => expect(screen.queryByTestId(t.variantPaper("v-1"))).toBeTruthy());
	});

	it("changes the page size by the URL and the request and keeps the first visible variant", async () => {
		const { backend, where } = await start(`${path}?page=3`); // variants 51 to 60 on page 3 of 25
		await waitFor(() => expect(screen.queryByTestId(t.variantPaper("v-51"))).toBeTruthy());

		fireEvent.mouseDown(within(screen.getByTestId(t.variantsPageSize)).getByRole("combobox"));
		await act(async () => fireEvent.click(await screen.findByRole("option", { name: "10" })));

		await waitFor(() => expect(where()).toBe(`${path}?page=6&size=10`));
		await waitFor(() => expect(screen.queryByTestId(t.variantPaper("v-51"))).toBeTruthy());
		expect(rangeOf(tableCalls(backend.requests).at(-1)!)).toEqual({ startRow: 50, endRow: 60 });
		expect(papers()).toHaveLength(10);
	});

	it("takes 25 for an invalid size and moves to the last page when the page is too large", async () => {
		const { where } = await start(`${path}?size=7&page=9`);

		await waitFor(() => expect(where()).toBe(`${path}?page=3`));
		await waitFor(() => expect(screen.queryByTestId(t.variantPaper("v-51"))).toBeTruthy());
		expect(papers()).toHaveLength(10);
	});

	it("shows the text 'no variants' and no page selection without variants", async () => {
		await start(path, { "/getSnvState": () => jsonAnswer(stateOf(3, [anna], 0)), "/getSnvTable": (request) => jsonAnswer(pageOf(3, 0, request)) });

		expect(await screen.findByTestId(t.variantsNone)).toBeTruthy();
		expect(text(t.variantsCount)).toBe("0 variants");
		expect(screen.queryByTestId(t.variantsPagination)).toBeNull();
		expect(screen.queryByTestId(t.variantsPaginationBottom)).toBeNull();
	});

	it("asks for columns and page anew when a new generation is loaded and keeps the page", async () => {
		const { backend, world, store, where } = await start(`${path}?page=2`);
		await waitFor(() => expect(screen.queryByTestId(t.variantPaper("v-26"))).toBeTruthy());
		const before = backend.requests.length;

		world.generation = 4;
		world.total = 40;
		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));

		await waitFor(() => expect(text(t.variantsCount)).toBe("40 variants"));
		const later = backend.requests.slice(before).map((request) => new URL(request.url).pathname);
		expect(later).toContain("/getSnvColumns");
		expect(later).toContain("/getSnvTable");
		expect(where()).toBe(`${path}?page=2`);
	});

	it("shows 'nothing loaded' with a link to the page Filter", async () => {
		const { where } = await start(path, { "/getSnvState": () => jsonAnswer(none) });

		expect(await screen.findByTestId(t.variantsNothingLoaded)).toBeTruthy();
		await act(async () => fireEvent.click(screen.getByTestId(t.variantsToFilter)));
		await waitFor(() => expect(where()).toBe(filterPath));
	});

	it("shows 'nothing loaded' after 404 snv_cache_not_found, without the link when the feature filter is off", async () => {
		await start(path, { "/getSnvColumns": () => errorAnswer(404, "snv_cache_not_found"), "/getSnvTable": () => errorAnswer(404, "snv_cache_not_found") }, filterOff);

		expect(await screen.findByTestId(t.variantsNothingLoaded)).toBeTruthy();
		expect(screen.queryByTestId(t.variantsToFilter)).toBeNull();
	});

	it("shows the loading notice while the first page loads", async () => {
		let release!: () => void;
		const gate = new Promise<void>((resolve) => (release = resolve));
		await start(path, { "/getSnvTable": async (request) => { await gate; return jsonAnswer(pageOf(3, 60, request)); } });

		expect(await screen.findByTestId(t.variantsLoading)).toBeTruthy();
		await act(async () => release());
		await waitFor(() => expect(papers()).toHaveLength(25));
		expect(screen.queryByTestId(t.variantsLoading)).toBeNull();
	});

	it("keeps the previous page while the next one loads", async () => {
		const hold: { promise?: Promise<void> } = {};
		const { where } = await start(path, { "/getSnvTable": async (request) => { await hold.promise; return jsonAnswer(pageOf(3, 60, request)); } });
		await waitFor(() => expect(papers()).toHaveLength(25));
		let release!: () => void;
		hold.promise = new Promise<void>((resolve) => (release = resolve));

		await act(async () => fireEvent.click(screen.getByTestId(t.variantsPageNext)));

		await waitFor(() => expect(where()).toBe(`${path}?page=2`));
		expect(screen.queryByTestId(t.variantPaper("v-1"))).toBeTruthy();
		expect(screen.getByTestId(t.variantsLoading)).toBeTruthy();
		await act(async () => release());
		await waitFor(() => expect(screen.queryByTestId(t.variantPaper("v-26"))).toBeTruthy());
	});

	it("shows the failed notice for another error, and loads again on retry", async () => {
		let failing = true;
		await start(path, { "/getSnvTable": (request) => (failing ? errorAnswer(503, "variant_filter_cache_capacity") : jsonAnswer(pageOf(3, 60, request))) });

		expect(await screen.findByTestId(t.variantsFailed)).toBeTruthy();
		failing = false;
		await act(async () => fireEvent.click(screen.getByTestId(t.variantsRetry)));

		await waitFor(() => expect(papers()).toHaveLength(25));
		expect(screen.queryByTestId(t.variantsFailed)).toBeNull();
	});
});

describe("the feature variants", () => {
	afterEach(cleanup);

	it("shows the sidebar entry and the page when it is on", async () => {
		await start(path);

		expect(await screen.findByTestId(t.variantsPage)).toBeTruthy();
		expect(entry("variants")?.textContent).toBe("Variants");
		expect(entry("variants")?.getAttribute("aria-current")).toBe("page");
		expect(entry("filter")).toBeTruthy();
	});

	it("has neither entry nor route when it is off, and the page Filter and the loading are unchanged", async () => {
		const off = await start(path, {}, variantsOff);

		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
		expect(screen.queryByTestId(t.variantsPage)).toBeNull();
		expect(entry("variants")).toBeNull();
		expect(tableCalls(off.backend.requests)).toHaveLength(0);
		cleanup();

		await start(filterPath, {}, variantsOff);
		expect(await screen.findByTestId(t.filterPage)).toBeTruthy();
		expect(entry("filter")).toBeTruthy();
		expect(entry("variants")).toBeNull();
		expect(screen.queryByTestId("molecular-data.debug-loaded-data")).toBeNull();
	});
});

describe("the layout from a settings file", () => {
	afterEach(cleanup);

	it("shows the papers with the slots of the file named in settingsFiles", async () => {
		const layout = { slots: [{ id: "gene", label: { en: "Gene only" }, fields: [{ path: ["general", "hugo_symbol"], display: "strong" }] }] };
		const selection = await resolveSettingsFiles(
			{ plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true, variants: true }, settingsFiles: { variantPaper: "variantPaper.json" } } } },
			() => ({ load: async () => layout }),
		);

		await start(path, {}, selection);

		await waitFor(() => expect(papers()).toHaveLength(25));
		expect(text(t.variantsHeader)).toBe("Gene only");
		expect(slot(1, "gene").textContent).toBe("GENE1");
		expect(screen.queryByTestId(t.variantSlot("v-1", "variant"))).toBeNull();
	});

	it("fails only molecular-data when its settings file is missing, and the app runs", async () => {
		const selection = await resolveSettingsFiles(
			{ plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true, variants: true }, settingsFiles: { variantPaper: "variantPaper.json" } } } },
			() => ({ load: async () => Promise.reject(new Error("404")) }),
		);

		const { registry } = await start("/core/overview", {}, selection);

		expect(registry.statuses().find((status) => status.id === "molecular-data")).toMatchObject({ status: "failed", code: "settings-file-unreachable" });
		expect(registry.statuses().find((status) => status.id === "patient")).toMatchObject({ status: "active" });
	});
});
