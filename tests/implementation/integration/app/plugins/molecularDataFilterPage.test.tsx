import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import {
	AppRouter,
	AuthProvider,
	banners,
	coreTestIds,
	createAppRouter,
	createAppStore,
	initI18n,
	PluginRegistryProvider,
	StoreProvider,
	type PluginSelection,
} from "../../../../../src/core";
import { molecularDataTestIds } from "../../../../../src/plugins/molecular-data";
import { molecularDataApi } from "../../../../../src/plugins/molecular-data/api";
import type { PatientAnalysis, SnvLoadResponse, SnvState, SnvWarning } from "../../../../../src/plugins/molecular-data/types";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { jsonAnswer } from "../../../../helpers/patientHost";

const page = "/molecular-data/genetics/molecular-data/filter";
const config: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true } } } };
const t = molecularDataTestIds;

const anna = { id: "p-anna", first_name: "Anna", last_name: "Muster", date_of_birth: "1980-01-02", sex: "f", primary_hospital_id: "05687261", identifiers: [] };
const bernd = { ...anna, id: "p-bernd", first_name: "Bernd", last_name: "Beispiel", primary_hospital_id: "00000002" };

const none: SnvState = { status: "none", loading: false };
const warning = (code: string, patientId: string | null = null, message = `message ${code}`): SnvWarning => ({ code, patient_id: patientId, analysis_id: patientId ? "a-1" : null, message });
const loadedState = (generation: number, patients: object[], warnings: SnvWarning[] = []): SnvState =>
	({ status: "loaded", loading: false, load_id: `load-${generation}`, generation, patients, variant_count: 48213, annotation_names: [], loaded_at: "2026-12-03T14:07:00Z", warnings, filter: null }) as SnvState;
const loadResponse = (overrides: Partial<SnvLoadResponse> = {}): SnvLoadResponse => ({
	load_id: "load-1",
	generation: 1,
	patients: [],
	variant_count: 1,
	annotation_names: [],
	duration_ms: 1,
	warnings: [],
	...overrides,
});
const analysis = (analysis_id: string, start_of_analysis: string | null, has_snv_data = true): PatientAnalysis => ({
	analysis_id,
	created_at: start_of_analysis,
	start_of_analysis,
	date_of_report: null,
	pipeline: { name: "exome", version: "2.1" },
	reference_genome: { name: "GRCh38" },
	samples: [{ sample_id: "s1", sample_type: "germline", tissue_type: "blood", tumor_cell_content: null }],
	has_snv_data,
});
const ref = (patient: typeof anna, analysis_id: string) => ({ patient_id: patient.id, analysis_id, first_name: patient.first_name, last_name: patient.last_name, primary_hospital_id: patient.primary_hospital_id });
const errorAnswer = (status: number, code: string) =>
	new Response(JSON.stringify({ code, user_message: `Message of ${code}`, display_handling: { severity: "warning", behavior: "dismissable" } }), { status, headers: { "Content-Type": "application/json" } });

/** Analyses per patient; newest first like the backend lists them. */
const defaultAnalyses = (): Record<string, PatientAnalysis[]> => ({
	"p-anna": [analysis("a-3", "2026-11-03T08:00:00", false), analysis("a-2", "2026-11-02T08:00:00"), analysis("a-1", "2026-11-01T08:00:00")],
	"p-bernd": [analysis("b-1", "2026-10-01T08:00:00")],
});

/** The app with a backend whose state and answers the test controls; `mount` shows the page on a store. */
async function start(initial: SnvState, answers: Record<string, FakeAnswer> = {}, analyses = defaultAnalyses()) {
	const backendState = { current: initial };
	const analysesOf = { current: analyses };
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection({
		"/getSnvState": () => jsonAnswer(backendState.current),
		"/getPatientList": jsonAnswer([anna, bernd]),
		"/getPatientAnalyses": (request) => {
			const patientId = new URL(request.url).searchParams.get("patient_id") ?? "";
			return jsonAnswer({ patient_id: patientId, analyses: analysesOf.current[patientId] ?? [] });
		},
		...answers,
	});
	const store = createAppStore({ registry, connection: backend.connection });
	const mount = async () => {
		await act(async () => {
			render(
				<I18nextProvider i18n={i18n}>
					<AuthProvider auth={fakeAuth()}>
						<PluginRegistryProvider registry={registry}>
							<StoreProvider store={store}>
								<AppRouter router={createAppRouter({ registry, coreContributions, initialEntries: [page] })} />
							</StoreProvider>
						</PluginRegistryProvider>
					</AuthProvider>
				</I18nextProvider>,
			);
		});
	};
	await mount();
	return { backend, store, backendState, analysesOf, mount };
}
const open = start;

const pick = async (patient: { primary_hospital_id: string }) => {
	const input = await screen.findByTestId(t.patientSearch);
	fireEvent.focus(input);
	fireEvent.change(input, { target: { value: "x" } });
	fireEvent.click(await screen.findByTestId(`${t.patientSearch}-option.${patient.primary_hospital_id}`));
};
const loadChanges = () => screen.getByTestId(t.loadChanges) as HTMLButtonElement;
/** Clicks "load changes" once it is on: while the analyses are still asked for, the button is off. */
const clickLoad = async () => {
	await waitFor(() => expect(loadChanges().disabled).toBe(false));
	await act(async () => loadChanges().click());
};
const status = (id: string) => screen.getByTestId(t.paperStatus(id)).textContent;
const waitStatus = (id: string, text: string) => waitFor(() => expect(status(id)).toBe(text));
const choose = (id: string, optionName: RegExp) => {
	fireEvent.mouseDown(within(screen.getByTestId(t.paperAnalysis(id))).getByRole("combobox"));
	fireEvent.click(screen.getByRole("option", { name: optionName }));
};
const shownAnalysis = (id: string) => within(screen.getByTestId(t.paperAnalysis(id))).getByRole("combobox").textContent;
const bannerTexts = () => screen.queryAllByTestId(coreTestIds.banner).map((banner) => within(banner).getByTestId(coreTestIds.bannerMessage).textContent);
const loadCalls = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/loadSnvData");
const analysisCalls = (requests: Request[], patientId?: string) =>
	requests.filter((request) => new URL(request.url).pathname === "/getPatientAnalyses" && (!patientId || new URL(request.url).searchParams.get("patient_id") === patientId));
const bodyOf = async (request: Request) => JSON.parse(await request.clone().text());

afterEach(() => {
	cleanup();
	banners.clear();
});

describe("the papers of the page Filter", () => {
	it("says nothing is loaded and offers no load while there are no papers", async () => {
		await open(none);

		expect((await screen.findByTestId(t.nothingLoaded)).textContent).toBe("Nothing loaded");
		expect(screen.queryByTestId(t.loadChanges)).toBeNull();
	});

	it("adds a patient as a new paper with the newest analysis that has SNV data, and does not take the patient twice", async () => {
		await open(none);

		await pick(anna);
		await pick(anna);

		await waitStatus("p-anna", "New");
		expect(document.querySelectorAll(`[data-testid^="${t.paper("")}"]:not([data-testid$=".loading"])`)).toHaveLength(1);
		expect(shownAnalysis("p-anna")).toBe("Nov 2, 2026");
		const paper = screen.getByTestId(t.paper("p-anna"));
		expect(within(paper).getByText("Anna Muster")).toBeTruthy();
		expect(within(paper).getByText("PIZ 05687261")).toBeTruthy();
		expect(within(paper).getByText("germline (blood)")).toBeTruthy();
		expect(loadChanges().disabled).toBe(false);
		expect(screen.getByText("1 change not loaded")).toBeTruthy();
	});

	it("loads the selections of the papers, empties the draft, and shows the new state as loaded papers", async () => {
		const { backend, backendState } = await open(none, { "/loadSnvData": () => jsonAnswer(loadResponse({ generation: 1 })) });
		await pick(anna);
		await waitStatus("p-anna", "New");
		backendState.current = loadedState(1, [ref(anna, "a-2")]);

		await clickLoad();

		await waitStatus("p-anna", "Loaded");
		expect(await bodyOf(loadCalls(backend.requests)[0]!)).toEqual({ selections: [{ patient_id: "p-anna", analysis_id: "a-2" }] });
		expect(screen.getByText(/Loaded: 1 patient ·/)).toBeTruthy();
		expect(screen.queryByText(/not loaded/)).toBeNull();
		expect(loadChanges().disabled).toBe(true);
	});

	it("keeps the paper, locked, between the answer of the load and the new state, so the patient does not vanish", async () => {
		let release!: (response: Response) => void;
		let stateCalls = 0;
		await open(none, {
			"/getSnvState": () => (++stateCalls === 1 ? jsonAnswer(none) : new Promise<Response>((resolve) => (release = resolve))),
			"/loadSnvData": () => jsonAnswer(loadResponse({ generation: 1 })),
		});
		await pick(anna);
		await waitStatus("p-anna", "New");

		await clickLoad();

		await waitFor(() => expect(stateCalls).toBe(2));
		expect(status("p-anna")).toBe("Loading");
		expect(screen.getByTestId(t.paper("p-anna"))).toBeTruthy();
		expect(loadChanges().disabled).toBe(true);
		await act(async () => release(jsonAnswer(loadedState(1, [ref(anna, "a-2")]))));
		await waitStatus("p-anna", "Loaded");
		expect(screen.queryByText(/not loaded/)).toBeNull();
	});

	it("sends the selections in the order of the papers: loaded ones first, then the added ones, without those being removed", async () => {
		const old = { ...anna, id: "p-old", first_name: "Olga", last_name: "Alt", primary_hospital_id: "00000009" };
		const gone = { ...anna, id: "p-gone", first_name: "Gerd", last_name: "Weg", primary_hospital_id: "00000008" };
		const { backend } = await open(loadedState(1, [ref(old, "o-1"), ref(gone, "g-1")]), { "/loadSnvData": () => jsonAnswer(loadResponse({ generation: 2 })) }, {
			...defaultAnalyses(),
			"p-old": [analysis("o-1", "2026-01-01T08:00:00")],
			"p-gone": [analysis("g-1", "2026-01-01T08:00:00")],
		});
		await waitStatus("p-old", "Loaded");
		await pick(bernd);
		await pick(anna);
		await waitStatus("p-anna", "New");
		fireEvent.click(screen.getByTestId(t.paperRemove("p-gone")));

		await clickLoad();

		await waitFor(() => expect(loadCalls(backend.requests)).toHaveLength(1));
		expect(await bodyOf(loadCalls(backend.requests)[0]!)).toEqual({
			selections: [
				{ patient_id: "p-old", analysis_id: "o-1" },
				{ patient_id: "p-bernd", analysis_id: "b-1" },
				{ patient_id: "p-anna", analysis_id: "a-2" },
			],
		});
	});

	it("changes the analysis of a loaded patient and resets it", async () => {
		await open(loadedState(1, [ref(anna, "a-1")]));
		await screen.findByTestId(t.paperAnalysis("p-anna"));

		choose("p-anna", /Nov 2, 2026/);

		expect(status("p-anna")).toBe("Changed");
		expect(shownAnalysis("p-anna")).toBe("Nov 2, 2026");
		expect(screen.getByText(/The loaded analysis is from Nov 1, 2026/)).toBeTruthy();
		expect(loadChanges().disabled).toBe(false);
		fireEvent.click(screen.getByTestId(t.paperReset("p-anna")));
		expect(status("p-anna")).toBe("Loaded");
		expect(shownAnalysis("p-anna")).toBe("Nov 1, 2026");
		expect(loadChanges().disabled).toBe(true);
	});

	it("does not offer an analysis without SNV data", async () => {
		await open(loadedState(1, [ref(anna, "a-1")]));
		await screen.findByTestId(t.paperAnalysis("p-anna"));

		fireEvent.mouseDown(within(screen.getByTestId(t.paperAnalysis("p-anna"))).getByRole("combobox"));

		const options = screen.getAllByRole("option");
		expect(options).toHaveLength(3);
		expect(options[0]!.textContent).toContain("Nov 3, 2026");
		expect(options[0]!.textContent).toContain("no SNV data");
		expect(options[0]!.getAttribute("aria-disabled")).toBe("true");
		expect(options[2]!.textContent).toContain("(loaded)");
	});

	it("marks a loaded patient as being removed, takes it back, and drops it from the load", async () => {
		const { backend } = await open(loadedState(1, [ref(anna, "a-1"), ref(bernd, "b-1")]), { "/loadSnvData": () => jsonAnswer(loadResponse({ generation: 2 })) });
		await waitStatus("p-bernd", "Loaded");

		fireEvent.click(screen.getByTestId(t.paperRemove("p-bernd")));
		expect(status("p-bernd")).toBe("Being removed");
		expect(screen.getByText(/Drops out with the next load/)).toBeTruthy();
		fireEvent.click(screen.getByTestId(t.paperRestore("p-bernd")));
		expect(status("p-bernd")).toBe("Loaded");
		expect(loadChanges().disabled).toBe(true);

		fireEvent.click(screen.getByTestId(t.paperRemove("p-bernd")));
		await clickLoad();

		await waitFor(() => expect(loadCalls(backend.requests)).toHaveLength(1));
		expect(await bodyOf(loadCalls(backend.requests)[0]!)).toEqual({ selections: [{ patient_id: "p-anna", analysis_id: "a-1" }] });
	});

	it("does not allow to load when no patient would remain", async () => {
		await open(loadedState(1, [ref(anna, "a-1")]));
		await waitStatus("p-anna", "Loaded");

		fireEvent.click(screen.getByTestId(t.paperRemove("p-anna")));

		expect(loadChanges().disabled).toBe(true);
		expect(screen.getByTestId(t.loadBlockedReason).textContent).toBe("At least one patient must remain.");
	});

	it("blocks the load with the reason for a new patient without a loadable analysis", async () => {
		await open(none, {}, { ...defaultAnalyses(), "p-bernd": [analysis("b-1", "2026-10-01T08:00:00", false)] });

		await pick(bernd);

		await waitStatus("p-bernd", "Not loadable");
		expect(screen.getByText("No analysis with SNV data available. Please remove the patient to be able to load.")).toBeTruthy();
		expect(loadChanges().disabled).toBe(true);
		expect(screen.getByTestId(t.loadBlockedReason).textContent).toBe("No loadable analysis: Bernd Beispiel.");
		fireEvent.click(screen.getByTestId(t.paperRemove("p-bernd")));
		expect(screen.queryByTestId(t.paper("p-bernd"))).toBeNull();
	});

	it("reports a failed query of analyses once as a banner, shows only a retry, and asks again on retry", async () => {
		let failing = true;
		const { backend } = await open(none, {
			"/getPatientAnalyses": () => (failing ? errorAnswer(500, "variant_filter_analysis_list_failed") : jsonAnswer({ patient_id: "p-anna", analyses: defaultAnalyses()["p-anna"] })),
		});

		await pick(anna);

		const retry = await screen.findByTestId(t.paperRetry("p-anna"));
		await waitFor(() => expect(bannerTexts()).toEqual(["Message of variant_filter_analysis_list_failed"]));
		expect(screen.queryByTestId(t.paperAnalysis("p-anna"))).toBeNull();
		expect(loadChanges().disabled).toBe(true);
		failing = false;
		fireEvent.click(retry);

		await waitStatus("p-anna", "New");
		expect(analysisCalls(backend.requests, "p-anna")).toHaveLength(2);
		expect(bannerTexts()).toHaveLength(1);
	});

	it("shows the progress and locks the papers while the backend works", async () => {
		let answer!: (response: Response) => void;
		await open(none, { "/loadSnvData": () => new Promise<Response>((resolve) => (answer = resolve)) });
		await pick(anna);
		await waitStatus("p-anna", "New");

		await clickLoad();

		expect(screen.getByTestId(t.loadProgress)).toBeTruthy();
		expect(status("p-anna")).toBe("Loading");
		expect(loadChanges().disabled).toBe(true);
		expect((screen.getByTestId(t.paperRemove("p-anna")) as HTMLButtonElement).disabled).toBe(true);
		await act(async () => answer(jsonAnswer(loadResponse())));
		await waitFor(() => expect(screen.queryByTestId(t.loadProgress)).toBeNull());
	});

	it("keeps the draft and shows the message of the backend when the load fails", async () => {
		const { backend } = await open(none, { "/loadSnvData": () => errorAnswer(400, "duplicate_patient_ids") });
		await pick(anna);
		await waitStatus("p-anna", "New");
		const asked = analysisCalls(backend.requests).length;

		await clickLoad();

		await waitFor(() => expect(bannerTexts()).toEqual(["Message of duplicate_patient_ids"]));
		await waitStatus("p-anna", "New");
		expect(loadChanges().disabled).toBe(false);
		expect(analysisCalls(backend.requests)).toHaveLength(asked);
	});

	it.each(["analysis_not_of_patient", "analysis_without_snv_data"])("asks for the analyses of all papers again after the error %s", async (code) => {
		const { backend, analysesOf } = await open(loadedState(1, [ref(bernd, "b-1")]), { "/loadSnvData": () => errorAnswer(400, code) });
		await pick(anna);
		await waitStatus("p-anna", "New");
		const asked = analysisCalls(backend.requests).length;
		analysesOf.current = { ...analysesOf.current, "p-anna": [analysis("a-9", "2026-11-09T08:00:00")] };

		await clickLoad();

		await waitFor(() => expect(analysisCalls(backend.requests)).toHaveLength(asked + 2));
		await waitFor(() => expect(bannerTexts()).toEqual([`Message of ${code}`]));
		await waitStatus("p-anna", "New");
	});

	it("discards the draft and keeps the loaded state", async () => {
		await open(loadedState(1, [ref(bernd, "b-1")]));
		await waitStatus("p-bernd", "Loaded");
		await pick(anna);
		await waitStatus("p-anna", "New");
		fireEvent.click(screen.getByTestId(t.paperRemove("p-bernd")));

		fireEvent.click(screen.getByTestId(t.discardChanges));

		expect(screen.queryByTestId(t.paper("p-anna"))).toBeNull();
		expect(status("p-bernd")).toBe("Loaded");
	});

	it("keeps the draft when the page is left and opened again", async () => {
		const { mount } = await open(none);
		await pick(anna);
		await waitStatus("p-anna", "New");

		cleanup();
		await mount();

		await waitStatus("p-anna", "New");
		await waitFor(() => expect(loadChanges().disabled).toBe(false));
	});

	it("reckons the draft against a state loaded by another tab", async () => {
		const { store, backendState } = await open(loadedState(1, [ref(bernd, "b-1")]));
		await waitStatus("p-bernd", "Loaded");
		await pick(anna);
		await screen.findByTestId(t.paperAnalysis("p-anna"));
		choose("p-anna", /Nov 1, 2026/);
		fireEvent.click(screen.getByTestId(t.paperRemove("p-bernd")));
		expect(status("p-bernd")).toBe("Being removed");

		backendState.current = loadedState(2, [ref(anna, "a-2")]);
		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));

		await waitStatus("p-anna", "Changed");
		expect(screen.queryByTestId(t.paper("p-bernd"))).toBeNull();
		await waitFor(() => expect(bannerTexts()).toContain("The loaded data has changed"));
	});

	it("shows a failed state request with a retry instead of nothing loaded", async () => {
		await open(none, { "/getSnvState": () => new Response(null, { status: 500 }) });

		expect(await screen.findByTestId(t.loadedStateRetry)).toBeTruthy();
		expect(screen.queryByTestId(t.nothingLoaded)).toBeNull();
	});
});

describe("the banners of the page Filter", () => {
	it("shows no banner for the former temporary analysis warning", async () => {
		await open(loadedState(1, [], [warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p1")]));

		await screen.findByTestId(t.patientPapers);
		await act(async () => undefined);
		expect(bannerTexts()).toHaveLength(0);
	});

	it("shows the annotation mismatch with the message of the backend and logs the empty list without a banner", async () => {
		await open(loadedState(1, [], [warning("GENERAL_ANNOTATION_MISMATCH", null, "12 variants differ"), warning("PATIENT_SPECIFIC_ANNOTATIONS_EMPTY")]));

		await waitFor(() => expect(bannerTexts()).toEqual(["12 variants differ"]));
	});

	it("shows no second banner while one is open, and none when the state holds no warning", async () => {
		const { store, backendState } = await open(loadedState(1, [], [warning("GENERAL_ANNOTATION_MISMATCH", null, "12 variants differ")]));
		await waitFor(() => expect(bannerTexts()).toHaveLength(1));

		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));
		await act(async () => undefined);
		expect(bannerTexts()).toHaveLength(1);

		backendState.current = loadedState(1, []);
		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));
		await waitFor(() => expect(bannerTexts()).toHaveLength(0));
	});

	it("shows the banner again after the user closed it, at the next request of the state", async () => {
		const { store } = await open(loadedState(1, [], [warning("GENERAL_ANNOTATION_MISMATCH", null, "12 variants differ")]));
		await waitFor(() => expect(bannerTexts()).toHaveLength(1));
		fireEvent.click(screen.getByTestId(coreTestIds.bannerClose));
		await waitFor(() => expect(bannerTexts()).toHaveLength(0));

		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));

		await waitFor(() => expect(bannerTexts()).toHaveLength(1));
	});

	it("shows a short notice when another tab loaded other data, but not for the first answer", async () => {
		const { store, backendState } = await open(loadedState(1, [ref(anna, "a-1")]));
		await screen.findByTestId(t.paper("p-anna"));
		expect(bannerTexts()).not.toContain("The loaded data has changed");

		backendState.current = loadedState(2, [ref(bernd, "b-1")]);
		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));

		await waitFor(() => expect(bannerTexts()).toContain("The loaded data has changed"));
	});

	it("shows no notice for the load this tab started itself", async () => {
		const { backendState } = await open(none, { "/loadSnvData": () => jsonAnswer(loadResponse({ generation: 1 })) });
		await pick(anna);
		await waitStatus("p-anna", "New");
		backendState.current = loadedState(1, [ref(anna, "a-2")]);

		await clickLoad();

		await waitStatus("p-anna", "Loaded");
		expect(bannerTexts()).not.toContain("The loaded data has changed");
	});
});
