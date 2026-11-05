import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
	ModalHost,
	PluginRegistryProvider,
	StoreProvider,
	unsavedChanges,
	type PluginCatalogue,
	type PluginSelection,
} from "../../../../../src/core";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";
import { coreContributions } from "../../../../../src/app/coreContributions";

const otherPageTestId = "test.other-page";
const addonPageTestId = "test.addon-page";

/** Two more plugins: one with a tab of its own, one that hangs an entry into the sidebar of `patient`. */
const withNeighbours: PluginCatalogue = {
	...catalogue,
	other: {
		manifest: { requires: [] },
		load: async () => ({
			plugin: definePlugin({
				i18n: { de: { tab: { page: "Anderes" } }, en: { tab: { page: "Other" } }, fr: { tab: { page: "Autre" } } },
				contributions: [
					{ slot: "core.main", name: "page", title: "tab.page", icon: () => null, page: async () => ({ default: () => <p data-testid={otherPageTestId}>other</p> }) },
				],
			}),
		}),
	},
	"needs-patient": {
		manifest: { requires: ["patient"] },
		load: async () => ({
			plugin: definePlugin({
				i18n: { de: { entry: { extra: "Zusatz" } }, en: { entry: { extra: "Extra" } }, fr: { entry: { extra: "Extra" } } },
				contributions: [
					{ slot: "core.overview", name: "extra", title: "entry.extra", icon: () => null, page: async () => ({ default: () => <p data-testid={addonPageTestId}>addon</p> }) },
				],
			}),
		}),
	},
};

const selection: PluginSelection = { plugins: { patient: { enabled: true }, other: { enabled: true }, "needs-patient": { enabled: true } } };
const answers = { "/getPatientList": () => jsonAnswer([anna]), "/getTableRowCount": jsonAnswer(1) };
const page = "/core/overview/patient/patients";

/** The address of the router of the running test. */
let where = () => "";

async function startAt(path: string) {
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config: selection, catalogue: withNeighbours, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection(answers);
	const store = createAppStore({ registry, connection: backend.connection });
	const router = createAppRouter({ registry, coreContributions, initialEntries: [path] });
	where = () => router.state.location.pathname + router.state.location.search;
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<AuthProvider auth={fakeAuth()}>
					<PluginRegistryProvider registry={registry}>
						<StoreProvider store={store}>
							<ModalHost />
							<AppRouter router={router} />
						</StoreProvider>
					</PluginRegistryProvider>
				</AuthProvider>
			</I18nextProvider>,
		);
	});
}

const input = (testId: string) => screen.getByTestId(testId) as HTMLInputElement;
const firstName = () => input(patientTestIds.formField("first_name"));
const type = (value: string) => fireEvent.change(firstName(), { target: { value } });
const otherTab = () => screen.getByTestId(coreTestIds.navTab("other", "page"));
const extraEntry = () => screen.getByTestId(coreTestIds.sidebarItem("core.overview", "needs-patient", "extra"));
const dialogText = async () => (await screen.findByTestId(coreTestIds.modalMessage)).textContent ?? "";
const dialogGone = () => waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());

async function openMasterDataWithChange() {
	await startAt(`${page}?piz=05687261&edit=1`);
	await waitFor(() => expect(firstName().value).toBe("Anna"));
	type("Anne");
}

async function openNewPatientWithEntry() {
	await startAt(`${page}?piz=05687261`);
	fireEvent.click(await screen.findByTestId(patientTestIds.newPatientButton));
	await screen.findByTestId(patientTestIds.newPatientPanel);
	type("Clara");
}

describe("unsaved changes of the patient plugin when the page is left", () => {
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("asks when another tab is chosen with changed master data, and stays with the entries when the user declines", async () => {
		await openMasterDataWithChange();

		fireEvent.click(otherTab());

		expect(await dialogText()).toContain("master data");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
		expect(screen.queryByTestId(otherPageTestId)).toBeNull();
		expect(where()).toBe(`${page}?piz=05687261&edit=1`);
		expect(firstName().value).toBe("Anne");
	});

	it("goes to the other tab when the user agrees to drop the changes", async () => {
		await openMasterDataWithChange();

		fireEvent.click(otherTab());
		fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));

		expect(await screen.findByTestId(otherPageTestId)).toBeTruthy();
	});

	it("asks when another sidebar entry is chosen with an unsaved new patient, and stays when the user declines", async () => {
		await openNewPatientWithEntry();

		fireEvent.click(extraEntry());

		expect(await dialogText()).toContain("new patient");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
		expect(screen.queryByTestId(addonPageTestId)).toBeNull();
		expect(where()).toBe(`${page}?piz=05687261&edit=new`);
		expect(firstName().value).toBe("Clara");
	});

	it("goes to the other sidebar entry when the user agrees to drop the new patient", async () => {
		await openNewPatientWithEntry();

		fireEvent.click(extraEntry());
		fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));

		expect(await screen.findByTestId(addonPageTestId)).toBeTruthy();
	});

	it("does not ask when the form is open but unchanged", async () => {
		await startAt(`${page}?piz=05687261&edit=1`);
		await waitFor(() => expect(firstName().value).toBe("Anna"));

		fireEvent.click(otherTab());

		expect(await screen.findByTestId(otherPageTestId)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});
});
