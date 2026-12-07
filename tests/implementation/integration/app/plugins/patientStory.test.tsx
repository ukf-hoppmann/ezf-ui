import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
	definePlugin,
	initI18n,
	PluginRegistryProvider,
	StoreProvider,
	type PluginCatalogue,
	type PluginSelection,
} from "../../../../../src/core";
import { patientTestIds, type Patient } from "../../../../../src/plugins/patient";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection, filterConditions } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";
import { coreContributions } from "../../../../../src/app/coreContributions";

/**
 * The whole flow of the patient story in the running app (real router, plugin
 * registry, and store; only the backend is faked): open a patient by link,
 * reload, change the entry, change the master data and save. That the app keeps
 * running with `patient` switched off is checked in `patientPlugin.test.ts`.
 */

const addonTestId = "test.addon-page";
const withAddon: PluginCatalogue = {
	...catalogue,
	"needs-patient": {
		manifest: { requires: ["patient"] },
		load: async () => ({
			plugin: definePlugin({
				i18n: { de: { entry: { extra: "Zusatz" } }, en: { entry: { extra: "Extra" } }, fr: { entry: { extra: "Extra" } } },
				contributions: [{ slot: "core.overview", name: "extra", title: "entry.extra", icon: () => null, page: async () => ({ default: () => <p data-testid={addonTestId}>addon</p> }) }],
			}),
		}),
	},
};
const selection: PluginSelection = { plugins: { patient: { enabled: true }, "needs-patient": { enabled: true } } };
const berta: Patient = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", sex: "m", primary_hospital_id: "00000002" };
const patientsEntry = "/core/overview/patient/patients";

async function start(path: string, backend: { list: Patient[]; onSave?: () => void }) {
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config: selection, catalogue: withAddon, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const fake = fakeConnection({
		"/getPatientList": (request) => {
			const exact = filterConditions(request).find((condition) => condition.expression.startsWith("equals+"));
			return jsonAnswer(exact ? backend.list.filter((patient) => patient.primary_hospital_id === exact.expression.slice("equals+".length)) : backend.list);
		},
		"/getTableRowCount": () => jsonAnswer(backend.list.length),
		"/persistPatient": () => {
			backend.onSave?.();
			return new Response(null);
		},
	});
	const store = createAppStore({ registry, connection: fake.connection });
	const router = createAppRouter({ registry, coreContributions, initialEntries: [path] });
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
	return { router, requests: fake.requests };
}

const where = (router: { state: { location: { pathname: string; search: string } } }) => router.state.location.pathname + router.state.location.search;
const currentPatient = () => (within(screen.getByTestId(coreTestIds.pageHeader)).getByTestId(patientTestIds.patientField) as HTMLInputElement).value;
const field = (name: Parameters<typeof patientTestIds.formField>[0]) => screen.getByTestId(patientTestIds.formField(name)) as HTMLInputElement;
const cell = (rowId: string, colId: string) => screen.getByTestId(patientTestIds.patientTable).querySelector(`.ag-row[row-id="${rowId}"] [col-id="${colId}"]`)?.textContent;

afterEach(cleanup);

describe("the patient story: the whole flow", () => {
	it("opens the patient of a link and shows them again after a reload", async () => {
		const backend = { list: [anna] };
		await start(`${patientsEntry}?piz=05687261`, backend);
		await waitFor(() => expect(currentPatient()).toBe("Anna Muster (05687261)"));
		cleanup();

		// A reload starts the app anew at the same address.
		await start(`${patientsEntry}?piz=05687261`, backend);

		await waitFor(() => expect(currentPatient()).toBe("Anna Muster (05687261)"));
	});

	it("keeps the patient when the entry changes, and drops the open form with the view", async () => {
		const { router } = await start(`${patientsEntry}?piz=05687261&edit=1`, { list: [anna] });
		await waitFor(() => expect(field("first_name").value).toBe("Anna"));

		fireEvent.click(screen.getByTestId(coreTestIds.sidebarItem("core.overview", "needs-patient", "extra")));

		await screen.findByTestId(addonTestId);
		expect(where(router)).toBe("/core/overview/needs-patient/extra?piz=05687261");
		expect(screen.queryByTestId(patientTestIds.coreDataPanel)).toBeNull();
	});

	it("changes the master data of a patient chosen in the table: table and header show the new data", async () => {
		const backend = { list: [anna, berta], onSave: () => void (backend.list = [anna, { ...berta, last_name: "Neuname" }]) };
		const { router, requests } = await start(patientsEntry, backend);
		await waitFor(() => expect(cell("00000002", "last_name")).toBe("Beispiel"));

		fireEvent.click(await screen.findByTestId(patientTestIds.rowAction("patient", "edit", "00000002")));
		await waitFor(() => expect(field("last_name").value).toBe("Beispiel"));
		expect(where(router)).toBe(`${patientsEntry}?piz=00000002&edit=1`);
		fireEvent.change(field("last_name"), { target: { value: "Neuname" } });
		fireEvent.click(screen.getByTestId(patientTestIds.formSave));

		await waitFor(() => expect(screen.queryByTestId(patientTestIds.coreDataPanel)).toBeNull());
		expect(where(router)).toBe(`${patientsEntry}?piz=00000002`);
		await waitFor(() => expect(cell("00000002", "last_name")).toBe("Neuname"));
		await waitFor(() => expect(currentPatient()).toBe("Berta Neuname (00000002)"));
		expect(requests.filter((request) => new URL(request.url).pathname === "/persistPatient")).toHaveLength(1);
	});

	it("creates a patient: the new patient becomes the current one, in the address, the header, and the table", async () => {
		const clara: Patient = { ...anna, id: "id-3", first_name: "Clara", last_name: "Neu", sex: "f", primary_hospital_id: "00000003", date_of_birth: "1990-05-06" };
		const backend = { list: [anna, berta], onSave: () => void (backend.list = [anna, berta, clara]) };
		const { router, requests } = await start(`${patientsEntry}?piz=05687261`, backend);
		await waitFor(() => expect(currentPatient()).toBe("Anna Muster (05687261)"));

		fireEvent.click(within(screen.getByTestId(coreTestIds.pageHeader)).getByTestId(patientTestIds.newPatientButton));
		await screen.findByTestId(patientTestIds.newPatientPanel);
		expect(where(router)).toBe(`${patientsEntry}?piz=05687261&edit=new`);
		expect(currentPatient()).toBe("Anna Muster (05687261)");
		for (const [name, value] of [
			["first_name", "Clara"],
			["last_name", "Neu"],
			["date_of_birth", "1990-05-06"],
			["sex", "f"],
			["primary_hospital_id", "00000003"],
		] as const) {
			fireEvent.change(field(name), { target: { value } });
		}
		fireEvent.click(screen.getByTestId(patientTestIds.formSave));

		await waitFor(() => expect(screen.queryByTestId(patientTestIds.newPatientPanel)).toBeNull());
		expect(where(router)).toBe(`${patientsEntry}?piz=00000003`);
		await waitFor(() => expect(currentPatient()).toBe("Clara Neu (00000003)"));
		await waitFor(() => expect(cell("00000003", "first_name")).toBe("Clara"));
		const post = requests.find((request) => new URL(request.url).pathname === "/persistPatient")!;
		expect(await post.json()).toEqual({ is_new: true, patient_core: { ...clara, id: expect.any(String) } });
	});

	it("opens the empty form for a new patient again after a reload", async () => {
		await start(`${patientsEntry}?piz=05687261&edit=new`, { list: [anna] });

		await screen.findByTestId(patientTestIds.newPatientPanel);
		expect(field("first_name").value).toBe("");
		await waitFor(() => expect(currentPatient()).toBe("Anna Muster (05687261)"));
	});

	it("drops the form for a new patient with the view and keeps the patient", async () => {
		const { router } = await start(`${patientsEntry}?piz=05687261&edit=new`, { list: [anna] });
		await screen.findByTestId(patientTestIds.newPatientPanel);

		fireEvent.click(screen.getByTestId(coreTestIds.sidebarItem("core.overview", "needs-patient", "extra")));

		await screen.findByTestId(addonTestId);
		expect(where(router)).toBe("/core/overview/needs-patient/extra?piz=05687261");
		expect(screen.queryByTestId(patientTestIds.newPatientPanel)).toBeNull();
	});
});
