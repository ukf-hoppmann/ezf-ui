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
import type { SnvLoadResponse, SnvState, SnvWarning } from "../../../../../src/plugins/molecular-data/types";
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
	status: "loaded",
	load_id: "load-1",
	generation: 1,
	patients: [],
	variant_count: 1,
	annotation_names: [],
	duration_ms: 1,
	warnings: [],
	...overrides,
});

/** The app on the page `filter` with a backend whose state and answers the test controls. */
async function open(initial: SnvState, answers: Record<string, FakeAnswer> = {}) {
	const backendState = { current: initial };
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection({ "/getSnvState": () => jsonAnswer(backendState.current), "/getPatientList": jsonAnswer([anna, bernd]), ...answers });
	const store = createAppStore({ registry, connection: backend.connection });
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
	return { backend, store, backendState };
}

const pick = async (patient: { primary_hospital_id: string }) => {
	const input = await screen.findByTestId(t.patientSearch);
	fireEvent.focus(input);
	fireEvent.change(input, { target: { value: "x" } });
	fireEvent.click(await screen.findByTestId(`${t.patientSearch}-option.${patient.primary_hospital_id}`));
};
const loadButton = () => screen.getByTestId(t.loadButton) as HTMLButtonElement;
const bannerTexts = () => screen.queryAllByTestId(coreTestIds.banner).map((banner) => within(banner).getByTestId(coreTestIds.bannerMessage).textContent);
const loadCalls = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/loadSnvData");

afterEach(() => {
	cleanup();
	banners.clear();
});

describe("the loading area of the page Filter", () => {
	it("says nothing is loaded and keeps the button off while no patient is chosen", async () => {
		await open(none);

		expect((await screen.findByTestId(t.nothingLoaded)).textContent).toBe("Nothing loaded");
		expect(loadButton().disabled).toBe(true);
	});

	it("shows a chosen patient as a chip, turns the button on, and does not take the same patient twice", async () => {
		await open(none);

		await pick(anna);
		await pick(anna);

		expect(document.querySelectorAll(`[data-testid^="${t.chip("")}"]`)).toHaveLength(1);
		expect(screen.getByTestId(t.chip("p-anna")).textContent).toContain("Anna Muster (05687261)");
		expect(loadButton().disabled).toBe(false);
	});

	it("takes a patient out of the selection again with the X", async () => {
		await open(none);
		await pick(anna);

		fireEvent.click(screen.getByTestId(t.chipRemove("p-anna")));

		expect(screen.queryByTestId(t.chip("p-anna"))).toBeNull();
		expect(loadButton().disabled).toBe(true);
	});

	it("sends the ids of the chips, empties the chips after a load, and shows the new state with name, PIZ, and analysis", async () => {
		const { backend, backendState } = await open(none, { "/loadSnvData": () => jsonAnswer(loadResponse({ generation: 1 })) });
		await pick(anna);
		await pick(bernd);
		backendState.current = loadedState(1, [
			{ patient_id: "p-anna", analysis_id: "A-1", first_name: "Anna", last_name: "Muster", primary_hospital_id: "05687261" },
			{ patient_id: "p-bernd", analysis_id: "A-2", first_name: "Bernd", last_name: "Beispiel", primary_hospital_id: "00000002" },
		]);

		await act(async () => loadButton().click());

		await waitFor(() => expect(screen.queryByTestId(t.chip("p-anna"))).toBeNull());
		expect(JSON.parse(await loadCalls(backend.requests)[0].clone().text())).toEqual({ patient_ids: ["p-anna", "p-bernd"] });
		const row = await screen.findByTestId(t.loadedPatient("p-anna"));
		expect(row.textContent).toContain("Anna Muster");
		expect(row.textContent).toContain("05687261");
		expect(row.textContent).toContain("A-1");
		expect(screen.getByTestId(t.loadedState).textContent).toContain("48,213");
	});

	it("shows the short id when the backend sent no name", async () => {
		await open(loadedState(1, [{ patient_id: "0b9c1e52-1111-2222-3333-444444444444", analysis_id: "A-9" }]));

		const row = await screen.findByTestId(t.loadedPatient("0b9c1e52-1111-2222-3333-444444444444"));

		expect(row.textContent).toContain("0b9c1e52");
	});

	it("keeps the chips and names the patients without analysis when nothing was loaded, and keeps the old state", async () => {
		await open(loadedState(1, [{ patient_id: "p-old", analysis_id: "A-0" }]), {
			"/loadSnvData": () => jsonAnswer(loadResponse({ status: "not_loaded", generation: 0, warnings: [warning("NO_ANALYSIS_FOUND", "p-bernd")] })),
		});
		await pick(anna);
		await pick(bernd);

		await act(async () => loadButton().click());

		const outcome = await screen.findByTestId(t.loadOutcome);
		expect(within(outcome).getByTestId(t.outcomePatient("p-bernd")).textContent).toBe("Bernd Beispiel (00000002)");
		expect(screen.getByTestId(t.chip("p-anna"))).toBeTruthy();
		expect(screen.getByTestId(t.loadedPatient("p-old"))).toBeTruthy();
	});

	it("shows the progress and keeps the button off while the backend works", async () => {
		let answer!: (response: Response) => void;
		await open(none, { "/loadSnvData": () => new Promise<Response>((resolve) => (answer = resolve)) });
		await pick(anna);

		await act(async () => loadButton().click());

		expect(screen.getByTestId(t.loadProgress)).toBeTruthy();
		expect(loadButton().disabled).toBe(true);
		await act(async () => answer(jsonAnswer(loadResponse())));
		await waitFor(() => expect(screen.queryByTestId(t.loadProgress)).toBeNull());
	});

	it("keeps the chips when the backend answers with an error", async () => {
		await open(none, { "/loadSnvData": () => new Response(JSON.stringify({ userMessage: "No way", detailedMessage: "x" }), { status: 400, headers: { "Content-Type": "application/json" } }) });
		await pick(anna);

		await act(async () => loadButton().click());

		await waitFor(() => expect(loadButton().disabled).toBe(false));
		expect(screen.getByTestId(t.chip("p-anna"))).toBeTruthy();
		expect(screen.queryByTestId(t.loadOutcome)).toBeNull();
	});
});

describe("the banners of the page Filter", () => {
	it("shows one banner for the temporary analysis choice, however many patients have the warning", async () => {
		await open(loadedState(1, [], [warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p1"), warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p2")]));

		await waitFor(() => expect(bannerTexts()).toHaveLength(1));
		expect(bannerTexts()[0]).toContain("analysis was chosen automatically");
	});

	it("shows the annotation mismatch with the message of the backend and logs the empty list without a banner", async () => {
		await open(loadedState(1, [], [warning("GENERAL_ANNOTATION_MISMATCH", null, "12 variants differ"), warning("PATIENT_SPECIFIC_ANNOTATIONS_EMPTY")]));

		await waitFor(() => expect(bannerTexts()).toEqual(["12 variants differ"]));
	});

	it("shows no second banner while one is open, and none when the state holds no warning", async () => {
		const { store, backendState } = await open(loadedState(1, [], [warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p1")]));
		await waitFor(() => expect(bannerTexts()).toHaveLength(1));

		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));
		await act(async () => undefined);
		expect(bannerTexts()).toHaveLength(1);

		backendState.current = loadedState(1, []);
		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));
		await waitFor(() => expect(bannerTexts()).toHaveLength(0));
	});

	it("shows the banner again after the user closed it, at the next request of the state", async () => {
		const { store } = await open(loadedState(1, [], [warning("TEMPORARY_ANALYSIS_AUTO_SELECTION", "p1")]));
		await waitFor(() => expect(bannerTexts()).toHaveLength(1));
		fireEvent.click(screen.getByTestId(coreTestIds.bannerClose));
		await waitFor(() => expect(bannerTexts()).toHaveLength(0));

		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));

		await waitFor(() => expect(bannerTexts()).toHaveLength(1));
	});

	it("shows a short notice when another tab loaded other data, but not for the first answer", async () => {
		const { store, backendState } = await open(loadedState(1, [{ patient_id: "p1", analysis_id: "a" }]));
		await screen.findByTestId(t.loadedPatient("p1"));
		expect(bannerTexts()).not.toContain("The loaded data has changed");

		backendState.current = loadedState(2, [{ patient_id: "p2", analysis_id: "a" }]);
		await act(async () => void store.dispatch(molecularDataApi.util.invalidateTags(["SnvState"])));

		await waitFor(() => expect(bannerTexts()).toContain("The loaded data has changed"));
	});

	it("shows no notice for the load this tab started itself", async () => {
		const { backendState } = await open(none, { "/loadSnvData": () => jsonAnswer(loadResponse({ generation: 1 })) });
		await pick(anna);
		backendState.current = loadedState(1, [{ patient_id: "p-anna", analysis_id: "a" }]);

		await act(async () => loadButton().click());

		await screen.findByTestId(t.loadedPatient("p-anna"));
		expect(bannerTexts()).not.toContain("The loaded data has changed");
	});
});
