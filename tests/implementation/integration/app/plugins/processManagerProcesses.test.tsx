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

const page = "/patient/details/process-manager/processes";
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

// The answer shapes of getProcessById, getFormById, and getRecursiveFormById are derived from src_old; the backend documents none.
const textField = (field_id: string, field_label: string, field_value: string | null, field_order = 1) => ({
	field_id,
	field_name: field_id,
	field_label,
	field_type: "str",
	field_order,
	field_value,
	active: true,
});
const formMeta = (form_id: string, form_position: number, form_label: string, form_value_id?: string) => ({
	form_id,
	form_name: form_id,
	form_label,
	form_position,
	active: true,
	created_at: "2026-10-01 08:00:00",
	...(form_value_id ? { form_value_id } : {}),
});
/** A saved process has „Aufnahme“ filled in (form_value_id `v-<process>`) and „Verlauf“ not yet; `a-new` has an entry below „Aufnahme“. */
function processAnswer(param: URLSearchParams) {
	const pid = param.get("pid")!;
	const isTemplate = param.get("template") === "true";
	return { ...(isTemplate ? template : saved(pid, "")), forms: [formMeta("f-a", 0, "Aufnahme", isTemplate ? undefined : `v-${pid}`), formMeta("f-b", 1, "Verlauf")] };
}
const entryStub = { ...formMeta("f-child", 0, "Vorerkrankung", "e-1"), parent_form_value_id: "v-a-new", created_at: "2026-10-12 14:03:00" };
function formAnswer(param: URLSearchParams) {
	const [pid, fid, isTemplate] = [param.get("pid")!, param.get("fid")!, param.get("template") === "true"];
	if (fid === "f-b") return { ...formMeta("f-b", 1, "Verlauf"), form_fields: [textField("verlauf", "Verlauf", null)] };
	const subform = { ...textField("sub", "Vorerkrankungen", null, 2), field_type: "form", child_form_id: "f-child", child_forms: !isTemplate && pid === "a-new" ? [entryStub] : [] };
	return { ...formMeta("f-a", 0, "Aufnahme", isTemplate ? undefined : `v-${pid}`), form_fields: [textField("notiz", "Notiz", isTemplate ? null : `Notiz ${pid}`), subform] };
}
const paramOf = (request: Request) => new URLSearchParams(new URL(request.url).searchParams.get("param")!);

function answers(overrides: Record<string, FakeAnswer> = {}): Record<string, FakeAnswer> {
	return {
		"/getPatientList": (request) => {
			const [condition] = filterConditions(request);
			if (condition?.expression.startsWith("equals+")) return jsonAnswer(patients.filter((patient) => condition.expression === `equals+${patient.primary_hospital_id}`));
			return jsonAnswer(patients);
		},
		"/getProcessListById": (request) => {
			const param = paramOf(request);
			if (param.get("template") === "true") return jsonAnswer([template]);
			return jsonAnswer(processesOf[param.get("pid")!] ?? []);
		},
		"/getProcessById": (request) => jsonAnswer(processAnswer(paramOf(request))),
		"/getFormById": (request) => jsonAnswer(formAnswer(paramOf(request))),
		"/getRecursiveFormById": () => jsonAnswer([{ ...entryStub, form_fields: [textField("diagnose", "Diagnose", "Asthma")] }]),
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

const rootPrefix = "process-manager.tree-root.";
const rootRow = (id: string) => screen.getByTestId(processManagerTestIds.treeRoot(id));
/** The `process_value_id` of the process that is open in the list of the processes (`new` for a new one), none if all are closed; fails if more than one is open. */
const chosen = () => {
	const open = [...document.querySelectorAll(`[data-testid^='${rootPrefix}']`)].filter((row) => row.closest("[role='treeitem']")?.getAttribute("aria-expanded") === "true");
	expect(open.length).toBeLessThanOrEqual(1);
	return open[0]?.getAttribute("data-testid")?.slice(rootPrefix.length);
};
const node = (key: string) => screen.queryByTestId(processManagerTestIds.treeNode(key));
const field = (id: string) => screen.queryByTestId(processManagerTestIds.formField(id)) as HTMLTextAreaElement | null;
const annaPage = `${page}?piz=${anna.primary_hospital_id}`;

describe("the page Prozesse", () => {
	afterEach(cleanup);

	it("chooses the newest process of the patient, shows its tree, and opens the form of current_step", async () => {
		await startAt(annaPage);

		await waitFor(() => expect(chosen()).toBe("a-new"));
		expect((await screen.findByTestId(processManagerTestIds.treeNode("f-a"))).textContent).toContain("Aufnahme");
		expect(node("f-b")?.textContent).toContain("Verlauf");
		expect(node("e-1")?.textContent).toContain("Vorerkrankungen : 2026-10-12 14:03");
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));
		expect(node("f-a")?.hasAttribute("data-selected")).toBe(true);
		const panel = screen.getByTestId(processManagerTestIds.treePanel);
		expect(screen.getByTestId(processManagerTestIds.treePanelHeading).textContent).toBe("Formulare");
		expect(panel.contains(node("f-a"))).toBe(true);
		expect(panel.contains(field("notiz"))).toBe(false);
		// Tree and form each stand on a paper of their own.
		const formPanel = screen.getByTestId(processManagerTestIds.formPanel);
		expect(panel.classList.contains("MuiPaper-root")).toBe(true);
		expect(formPanel.classList.contains("MuiPaper-root")).toBe(true);
		expect(formPanel.contains(field("notiz"))).toBe(true);
		expect(formPanel.contains(node("f-a"))).toBe(false);
	});

	it("lists the processes above the tree with only the chosen one open, and „Neuer Prozess“ and „Alles einklappen“ above the list", async () => {
		await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		const panel = await screen.findByTestId(processManagerTestIds.processListPanel);
		expect([...panel.querySelectorAll(`[data-testid^='${rootPrefix}']`)].map((row) => row.getAttribute("data-testid"))).toEqual([
			processManagerTestIds.treeRoot("a-new"),
			processManagerTestIds.treeRoot("a-old"),
		]);
		expect(rootRow("a-new").textContent).toContain("Aufnahme · 2026-10-12 14:03");
		expect(panel.contains(screen.getByTestId(processManagerTestIds.templatePickerButton))).toBe(true);
		expect(panel.contains(screen.getByTestId(processManagerTestIds.collapseAllButton))).toBe(true);
		// The forms of the chosen process hang below its row; the other process shows none.
		expect(panel.querySelectorAll("[role='treeitem']").length).toBeGreaterThan(2);
		expect(rootRow("a-old").closest("[role='treeitem']")?.querySelector("[role='group']")).toBeNull();
		// There is no selection field and no panel of the processes any more.
		expect(screen.queryByTestId("process-manager.process-select")).toBeNull();
		const tree = await screen.findByTestId(processManagerTestIds.treePanel);
		expect(tree.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it("keeps the form panel within the window and lets it scroll", async () => {
		await startAt(annaPage);
		await waitFor(() => expect(field("notiz")).toBeTruthy());

		const formPanel = screen.getByTestId(processManagerTestIds.formPanel);
		expect(formPanel.style.maxHeight).toMatch(/^\d+px$/);
		expect(getComputedStyle(formPanel).overflowY).toBe("auto");
		expect(screen.getByTestId(processManagerTestIds.treePanel).style.maxHeight).toMatch(/^\d+px$/);
	});

	it("chooses another process from the list: it opens and the chosen one closes", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		fireEvent.click(rootRow("a-old"));

		await waitFor(() => expect(address()).toBe(`${annaPage}&process=a-old`));
		await waitFor(() => expect(chosen()).toBe("a-old"));
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-old"));
	});

	it("closes everything with „Alles einklappen“ and opens the chosen process again by a click on it", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));

		act(() => screen.getByTestId(processManagerTestIds.collapseAllButton).click());

		await waitFor(() => expect(chosen()).toBeUndefined());
		expect(field("notiz")?.value).toBe("Notiz a-new");
		expect(address()).toBe(annaPage);

		fireEvent.click(rootRow("a-new"));

		await waitFor(() => expect(chosen()).toBe("a-new"));
		expect(address()).toBe(annaPage);
	});

	it("makes a new process with the button above the list", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		act(() => screen.getByTestId(processManagerTestIds.templatePickerButton).click());
		const option = await screen.findByTestId(processManagerTestIds.templatePickerOption("t-1"));
		act(() => option.click());

		await waitFor(() => expect(address()).toBe(`${annaPage}&process=new&template=t-1`));
		await waitFor(() => expect(chosen()).toBe("new"));
		expect(screen.getByTestId(processManagerTestIds.newProcessNotice)).toBeTruthy();
	});

	it("shows the process as a block above the tree, to choose another one or to start a new one", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		const root = await screen.findByTestId(processManagerTestIds.processRoot);
		expect(root.textContent).toContain("Aufnahme");
		act(() => root.click());
		act(() => screen.getByTestId(processManagerTestIds.processRootOption("a-old")).click());
		await waitFor(() => expect(address()).toBe(`${annaPage}&process=a-old`));

		const add = await screen.findByTestId(processManagerTestIds.processRootAdd);
		act(() => add.click());
		act(() => screen.getByTestId(processManagerTestIds.templatePickerOption("t-1")).click());
		await waitFor(() => expect(address()).toBe(`${annaPage}&process=new&template=t-1`));
	});

	it("shows the list with a usable button also while the patient has no processes", async () => {
		await startAt(annaPage, answers({ "/getProcessListById": (request) => jsonAnswer(new URL(request.url).searchParams.get("param") === "template=true" ? [template] : []) }));

		await screen.findByTestId(processManagerTestIds.processesNotice("empty"));
		expect(screen.getByTestId(processManagerTestIds.processListPanel)).toBeTruthy();
		expect((screen.getByTestId(processManagerTestIds.templatePickerButton) as HTMLButtonElement).disabled).toBe(false);
	});

	it("shows the processes of the new patient after a change of patient, starting at their newest", async () => {
		const { address } = await startAt(`${annaPage}&process=a-old`);
		await waitFor(() => expect(chosen()).toBe("a-old"));

		fireEvent.focus(screen.getByTestId(patientTestIds.patientField));
		fireEvent.change(screen.getByTestId(patientTestIds.patientField), { target: { value: "Bert" } });
		fireEvent.click(await screen.findByTestId(patientTestIds.patientFieldOption(bert.primary_hospital_id)));

		await waitFor(() => expect(chosen()).toBe("b-1"));
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz b-1"));
		expect(address()).toBe(`${page}?piz=${bert.primary_hospital_id}`);
	});

	it("keeps the chosen process over a reload", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));
		fireEvent.click(rootRow("a-old"));
		await waitFor(() => expect(address()).toBe(`${annaPage}&process=a-old`));

		await reload(address());

		await waitFor(() => expect(chosen()).toBe("a-old"));
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-old"));
	});

	it("puts a clicked node into the address, loads an empty form from the template, and keeps the node over a reload", async () => {
		const { address, router } = await startAt(annaPage);
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));

		fireEvent.click(node("f-b")!);

		await waitFor(() => expect(address()).toBe(`${annaPage}&process=a-new&form=f-b`));
		expect(router.state.historyAction).toBe("PUSH");
		await waitFor(() => expect(field("verlauf")?.value).toBe(""));
		expect(node("f-b")?.hasAttribute("data-selected")).toBe(true);

		await reload(address());

		await waitFor(() => expect(field("verlauf")).toBeTruthy());
		expect(node("f-b")?.hasAttribute("data-selected")).toBe(true);
	});

	it("loads a subform entry when it is clicked", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(node("e-1")).toBeTruthy());

		fireEvent.click(node("e-1")!);

		await waitFor(() => expect(field("diagnose")?.value).toBe("Asthma"));
		expect(address()).toBe(`${annaPage}&process=a-new&form=e-1`);
	});

	it("changes the form with what the user types", async () => {
		await startAt(annaPage);
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));

		fireEvent.change(field("notiz")!, { target: { value: "neu getippt" } });

		expect(field("notiz")?.value).toBe("neu getippt");
	});

	it("shows the tree and empty forms of a new process from the template", async () => {
		await startAt(`${annaPage}&process=new&template=t-1`);

		await waitFor(() => expect(node("f-a")).toBeTruthy());
		await waitFor(() => expect(field("notiz")?.value).toBe(""));
		expect(screen.getByTestId(processManagerTestIds.newProcessNotice)).toBeTruthy();
	});

	it("shows a notice for a form the process does not have", async () => {
		await startAt(`${annaPage}&process=a-new&form=f-gone`);

		expect(await screen.findByTestId(processManagerTestIds.processesNotice("unknownForm"))).toBeTruthy();
		expect(node("f-a")?.hasAttribute("data-selected")).toBe(false);
	});

	it("shows an error when the tree cannot be loaded, and loads it again on request", async () => {
		let fail = true;
		await startAt(annaPage, answers({ "/getProcessById": (request) => (fail ? new Response(null, { status: 500 }) : jsonAnswer(processAnswer(paramOf(request)))) }));
		await screen.findByTestId(processManagerTestIds.processesNotice("treeError"));

		fail = false;
		act(() => screen.getByTestId(processManagerTestIds.retryTreeButton).click());

		await waitFor(() => expect(node("f-a")).toBeTruthy());
	});

	it("shows an error when the form cannot be loaded, and loads it again on request", async () => {
		// The first request of „Aufnahme“ builds the tree, the second loads the form.
		let failForm = true;
		let loadsOfAufnahme = 0;
		const formOrFailure = (request: Request) => {
			const param = paramOf(request);
			const isAufnahme = param.get("fid") === "f-a" && param.get("template") === "false";
			if (isAufnahme && loadsOfAufnahme++ > 0 && failForm) return new Response(null, { status: 500 });
			return jsonAnswer(formAnswer(param));
		};
		await startAt(annaPage, answers({ "/getFormById": formOrFailure }));
		await screen.findByTestId(processManagerTestIds.processesNotice("formError"));

		failForm = false;
		act(() => screen.getByTestId(processManagerTestIds.retryFormButton).click());

		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));
	});

	it("makes a new process from a template, and shows it again as a new one from the same template after a reload", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		act(() => screen.getByTestId(processManagerTestIds.templatePickerButton).click());
		const option = await screen.findByTestId(processManagerTestIds.templatePickerOption("t-1"));
		act(() => option.click());

		await waitFor(() => expect(address()).toBe(`${annaPage}&process=new&template=t-1`));
		expect(screen.getByTestId(processManagerTestIds.newProcessNotice).textContent).toBe("Neuer Prozess aus der Vorlage „Aufnahme“, noch nicht gespeichert");
		await waitFor(() => expect(chosen()).toBe("new"));

		await reload(address());

		expect(await screen.findByTestId(processManagerTestIds.newProcessNotice)).toBeTruthy();
		await waitFor(() => expect(chosen()).toBe("new"));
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

		await waitFor(() => expect(chosen()).toBe("a-new"));
	});
});
