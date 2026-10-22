import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { patientTestIds, type Patient } from "../../../../../src/plugins/patient";
import { processManagerTestIds, type Process } from "../../../../../src/plugins/process-manager";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection, filterConditions, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";

const page = "/patient/overview/process-manager/processes";
const bert: Patient = { ...anna, id: "id-2", first_name: "Bert", last_name: "Beispiel", primary_hospital_id: "07000001" };
const saved = (id: string, created_at: string): Process => ({
	process_id: "t-1",
	process_name: "Aufnahme",
	process_value_id: id,
	current_step: 1,
	changed_at: created_at,
	created_at,
});
const annaNewest = saved("a-new", "2026-10-12 14:03:00");
const annaOlder = saved("a-old", "2026-01-01 08:00:00");
const bertOnly = saved("b-1", "2026-05-05 10:00:00");
const template: Process = { process_id: "t-1", process_name: "Aufnahme", current_step: 1, changed_at: "", created_at: "" };

const processesOf: Record<string, Process[]> = { [anna.id]: [annaOlder, annaNewest], [bert.id]: [bertOnly] };
const patients = [anna, bert];

function answers(overrides: Record<string, FakeAnswer> = {}): Record<string, FakeAnswer> {
	return {
		"/getPatientList": (request) => {
			const [condition] = filterConditions(request);
			if (condition?.expression.startsWith("equals+")) return jsonAnswer(patients.filter((patient) => condition.expression === `equals+${patient.primary_hospital_id}`));
			return jsonAnswer(patients);
		},
		"/getProcessListById": (request) => {
			const param = new URLSearchParams(new URL(request.url).searchParams.get("param")!);
			if (param.get("template") === "true") return jsonAnswer([template]);
			return jsonAnswer(processesOf[param.get("pid")!] ?? []);
		},
		...overrides,
	};
}

const config: PluginSelection = { plugins: { patient: { enabled: true }, "process-manager": { enabled: true, features: { processes: true, "process-overview": true } } } };

/** Starts the app at `path`; calling it again with the address of the last start is a reload. */
async function startAt(path: string, backend = answers()) {
	const i18n = await initI18n({ lng: "de" });
	const registry = await startPlugins({ config, catalogue, i18n });
	if (!registry) throw new Error("the plugins did not start");
	const { connection } = fakeConnection(backend);
	const store = createAppStore({ registry, connection });
	const router = createAppRouter({ registry, initialEntries: [path] });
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
	return { router, address: () => router.state.location.pathname + router.state.location.search };
}
async function reload(address: string, backend?: Record<string, FakeAnswer>) {
	cleanup();
	return startAt(address, backend);
}

const select = () => screen.getByTestId(processManagerTestIds.processSelect) as HTMLSelectElement;
const item = (id: string) => screen.queryByTestId(processManagerTestIds.processListItem(id));
const annaPage = `${page}?piz=${anna.primary_hospital_id}`;

describe("the page Prozesse", () => {
	afterEach(cleanup);

	it("chooses the newest process of the patient and lists all processes, the newest first", async () => {
		await startAt(annaPage);

		await waitFor(() => expect(select().value).toBe("a-new"));
		const list = screen.getByTestId(processManagerTestIds.processList);
		expect([...list.querySelectorAll("[data-testid^='process-manager.process-list-item.']")].map((element) => element.getAttribute("data-testid"))).toEqual([
			processManagerTestIds.processListItem("a-new"),
			processManagerTestIds.processListItem("a-old"),
		]);
	});

	it("shows the processes of the new patient after a change of patient, starting at their newest", async () => {
		const { address } = await startAt(`${annaPage}&process=a-old`);
		await waitFor(() => expect(select().value).toBe("a-old"));

		fireEvent.focus(screen.getByTestId(patientTestIds.patientField));
		fireEvent.change(screen.getByTestId(patientTestIds.patientField), { target: { value: "Bert" } });
		fireEvent.click(await screen.findByTestId(patientTestIds.patientFieldOption(bert.primary_hospital_id)));

		await waitFor(() => expect(select().value).toBe("b-1"));
		expect(item("a-new")).toBeNull();
		expect(address()).toBe(`${page}?piz=${bert.primary_hospital_id}`);
	});

	it("keeps the chosen process over a reload", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(select().value).toBe("a-new"));
		fireEvent.change(select(), { target: { value: "a-old" } });
		await waitFor(() => expect(address()).toBe(`${annaPage}&process=a-old`));

		await reload(address());

		await waitFor(() => expect(select().value).toBe("a-old"));
		expect(item("a-old")?.getAttribute("aria-current")).toBe("true");
	});

	it("makes a new process from a template, and shows it again as a new one from the same template after a reload", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(select().value).toBe("a-new"));

		act(() => screen.getByTestId(processManagerTestIds.templatePickerButton).click());
		const option = await screen.findByTestId(processManagerTestIds.templatePickerOption("t-1"));
		act(() => option.click());

		await waitFor(() => expect(address()).toBe(`${annaPage}&process=new&template=t-1`));
		expect(screen.getByTestId(processManagerTestIds.newProcessNotice).textContent).toBe("Neuer Prozess aus der Vorlage „Aufnahme“, noch nicht gespeichert");
		expect(select().value).toBe("new");

		await reload(address());

		expect(await screen.findByTestId(processManagerTestIds.newProcessNotice)).toBeTruthy();
		expect(select().value).toBe("new");
	});

	it("shows „Noch keine Prozesse“ for a patient without processes, and „Neuer Prozess“ stays usable", async () => {
		await startAt(annaPage, answers({ "/getProcessListById": (request) => jsonAnswer(new URL(request.url).searchParams.get("param") === "template=true" ? [template] : []) }));

		expect((await screen.findByTestId(processManagerTestIds.processesNotice("empty"))).textContent).toContain("Noch keine Prozesse");
		expect((screen.getByTestId(processManagerTestIds.templatePickerButton) as HTMLButtonElement).disabled).toBe(false);
	});

	it.each([
		["a process the patient does not have", "process=gone", "unknownProcess"],
		["an unknown template", "process=new&template=t-9", "unknownTemplate"],
		["a new process without a template", "process=new", "unknownTemplate"],
	] as const)("shows a notice for %s", async (_case, query, notice) => {
		await startAt(`${annaPage}&${query}`);

		expect(await screen.findByTestId(processManagerTestIds.processesNotice(notice))).toBeTruthy();
	});

	it("shows an error when the processes cannot be loaded, and loads them again on request", async () => {
		let fail = true;
		await startAt(annaPage, answers({ "/getProcessListById": () => (fail ? new Response(null, { status: 500 }) : jsonAnswer([annaNewest])) }));
		await screen.findByTestId(processManagerTestIds.processesNotice("error"));

		fail = false;
		act(() => screen.getByTestId(processManagerTestIds.retryButton).click());

		await waitFor(() => expect(item("a-new")).toBeTruthy());
	});
});
