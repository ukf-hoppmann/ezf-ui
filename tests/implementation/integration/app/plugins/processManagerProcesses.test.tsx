import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, banners, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { patientTestIds, type Patient } from "../../../../../src/plugins/patient";
import { processManagerTestIds, type Process } from "../../../../../src/plugins/process-manager";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection, filterConditions, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";
import { coreContributions } from "../../../../../src/app/coreContributions";

const page = "/process-manager/processes/process-manager/processes";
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
const followUp: Process = { process_id: "t-2", process_name: "Nachsorge", current_step: 1, changed_at: "", created_at: "" };

const processesOf: Record<string, Process[]> = { [anna.id]: [annaOlder, annaNewest], [bert.id]: [bertOnly] };
const patients = [anna, bert];

// The answer shapes of getProcessById, getFormById, and getRecursiveFormById are derived from src_old; the backend documents none. getTreeByProcessValueId follows the answer of the backend.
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
/** The tree of a saved process as getTreeByProcessValueId answers it, in the names of the backend. */
function treeAnswer(param: URLSearchParams) {
	const pid = param.get("pid")!;
	const entry = { form_id: "f-child", form_label: "Vorerkrankungen : 2026-10-12 14:03", form_value_id: "e-1", parent_form_value_id: "v-a-new", active: true };
	const sub = { field_id: "sub", field_label: "Vorerkrankungen", field_type: "form", active: true, child_form_id: "f-child", child_forms: pid === "a-new" ? [entry] : [] };
	return {
		...saved(pid, ""),
		forms: [
			{ form_id: "f-a", form_label: "Aufnahme", form_position: 0, form_value_id: `v-${pid}`, active: true, form_fields: [sub] },
			{ form_id: "f-b", form_label: "Verlauf", form_position: 1, active: true },
		],
	};
}
/** The tree of the template as getTreeByProcessId answers it: every form with all its fields. */
function templateTreeAnswer() {
	return {
		...template,
		forms: [
			{ ...formMeta("f-a", 0, "Aufnahme"), form_fields: [textField("notiz", "Notiz", null), { ...textField("sub", "Vorerkrankungen", null, 2), field_type: "form", child_form_id: "f-child" }] },
			{ ...formMeta("f-b", 1, "Verlauf"), form_fields: [textField("verlauf", "Verlauf", null)] },
		],
	};
}
function formAnswer(param: URLSearchParams) {
	const [pid, fid, isTemplate] = [param.get("pid")!, param.get("fid")!, param.get("template") === "true"];
	if (fid === "f-b") return { ...formMeta("f-b", 1, "Verlauf"), form_fields: [textField("verlauf", "Verlauf", null)] };
	const subform = { ...textField("sub", "Vorerkrankungen", null, 2), field_type: "form", child_form_id: "f-child", child_forms: !isTemplate && pid === "a-new" ? [entryStub] : [] };
	return { ...formMeta("f-a", 0, "Aufnahme", isTemplate ? undefined : `v-${pid}`), form_fields: [textField("notiz", "Notiz", isTemplate ? null : `Notiz ${pid}`), subform] };
}
/** getTreeByProcessValueId takes `pid` as a plain query parameter. */
const queryOf = (request: Request) => new URL(request.url).searchParams;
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
		"/getTreeByProcessValueId": (request) => jsonAnswer(treeAnswer(queryOf(request))),
		"/getTreeByProcessId": () => jsonAnswer(templateTreeAnswer()),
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
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const { connection } = fakeConnection(backend);
	const store = createAppStore({ registry, connection });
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
	return { router, address: () => router.state.location.pathname + router.state.location.search };
}
async function reload(address: string, backend?: Record<string, FakeAnswer>) {
	cleanup();
	return startAt(address, backend);
}

const cardPrefix = "process-manager.process-card.";
const card = (id: string) => screen.getByTestId(processManagerTestIds.processCard(id));
/** The ids of the cards of the processes in the order they stand (`new` for a new process). */
const cardOrder = () => [...document.querySelectorAll(`[data-testid^='${cardPrefix}']`)].map((element) => element.getAttribute("data-testid")!.slice(cardPrefix.length));
/** The id of the card with the given state; fails if more than one has it. */
const cardWith = (attribute: string) => {
	const found = cardOrder().filter((id) => card(id).getAttribute(attribute) === "true");
	expect(found.length).toBeLessThanOrEqual(1);
	return found[0];
};
/** The `process_value_id` of the chosen process (`new` for a new one). */
const chosen = () => cardWith("aria-current");
/** The process whose forms are shown below its card; none if all cards are closed. */
const opened = () => cardWith("aria-expanded");
const sortBy = (value: "time" | "template" | "newest" | "oldest") => {
	act(() => screen.getByTestId(processManagerTestIds.processSortButton).click());
	act(() => screen.getByTestId(processManagerTestIds.processSortOption(value)).click());
};
const node = (key: string) => screen.queryByTestId(processManagerTestIds.treeNode(key));
const field = (id: string) => screen.queryByTestId(processManagerTestIds.formField(id)) as HTMLTextAreaElement | null;
const annaPage = `${page}?piz=${anna.primary_hospital_id}`;

describe("the page Prozesse", () => {
	afterEach(cleanup);

	it("chooses the newest process of the patient, shows its tree, and opens the form of current_step", async () => {
		await startAt(annaPage);

		await waitFor(() => expect(chosen()).toBe("a-new"));
		expect(opened()).toBe("a-new");
		expect((await screen.findByTestId(processManagerTestIds.treeNode("f-a"))).textContent).toContain("Aufnahme");
		expect(node("f-b")?.textContent).toContain("Verlauf");
		expect(node("e-1")?.textContent).toContain("Vorerkrankungen : 2026-10-12 14:03");
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));
		expect(node("f-a")?.hasAttribute("data-selected")).toBe(true);
		const panel = screen.getByTestId(processManagerTestIds.processListPanel);
		expect(panel.contains(node("f-a"))).toBe(true);
		expect(panel.contains(field("notiz"))).toBe(false);
		// Tree and form each stand on a paper of their own.
		const formPanel = screen.getByTestId(processManagerTestIds.formPanel);
		expect(panel.classList.contains("MuiPaper-root")).toBe(true);
		expect(formPanel.classList.contains("MuiPaper-root")).toBe(true);
		expect(formPanel.contains(field("notiz"))).toBe(true);
		expect(formPanel.contains(node("f-a"))).toBe(false);
	});

	it("shows a card per process, the newest first, with the forms below the chosen one, and the card for a new process above them", async () => {
		await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		const panel = await screen.findByTestId(processManagerTestIds.processListPanel);
		expect(cardOrder()).toEqual(["a-new", "a-old"]);
		expect(card("a-new").textContent).toContain("Aufnahme");
		expect(card("a-new").textContent).toContain("2026-10-12 14:03");
		const newProcess = screen.getByTestId(processManagerTestIds.newProcessCard);
		expect(panel.contains(newProcess)).toBe(true);
		expect(newProcess.compareDocumentPosition(card("a-new")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		// The forms of the chosen process stand between its card and the next one.
		const tree = await screen.findByTestId(processManagerTestIds.processTree);
		expect(card("a-new").compareDocumentPosition(tree) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(tree.compareDocumentPosition(card("a-old")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(card("a-old").getAttribute("aria-expanded")).toBe("false");
		// There is one tree only: no block of the chosen process and no „Alles einklappen“ any more.
		expect(screen.getAllByTestId(processManagerTestIds.processTree)).toHaveLength(1);
		expect(screen.queryByTestId("process-manager.process-root")).toBeNull();
		expect(screen.queryByTestId("process-manager.collapse-all-button")).toBeNull();
	});

	it("keeps the panels within the window and lets them scroll", async () => {
		await startAt(annaPage);
		await waitFor(() => expect(field("notiz")).toBeTruthy());

		// The room comes from the layout, nothing is measured: the panels limit themselves to their parent.
		const formPanel = getComputedStyle(screen.getByTestId(processManagerTestIds.formPanel));
		expect(formPanel.maxHeight).toBe("100%");
		expect(formPanel.overflowY).toBe("auto");
		expect(getComputedStyle(screen.getByTestId(processManagerTestIds.processListPanel)).overflow).toBe("hidden");
		expect(getComputedStyle(screen.getByTestId(processManagerTestIds.processListPanel).parentElement as HTMLElement).maxHeight).toBe("100%");
	});

	it("chooses another process by a click on its card: it opens and the chosen one closes", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		fireEvent.click(card("a-old"));

		await waitFor(() => expect(address()).toBe(`${annaPage}&processValue=a-old`));
		await waitFor(() => expect(chosen()).toBe("a-old"));
		expect(opened()).toBe("a-old");
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-old"));
	});

	it("closes the card of the chosen process by a click on it, keeps it chosen with its form, and opens it again by another click", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));

		fireEvent.click(card("a-new"));

		await waitFor(() => expect(opened()).toBeUndefined());
		expect(chosen()).toBe("a-new");
		expect(screen.queryByTestId(processManagerTestIds.processTree)).toBeNull();
		expect(field("notiz")?.value).toBe("Notiz a-new");
		expect(address()).toBe(annaPage);

		fireEvent.click(card("a-new"));

		await waitFor(() => expect(opened()).toBe("a-new"));
		expect(node("f-a")?.hasAttribute("data-selected")).toBe(true);
		expect(address()).toBe(annaPage);
	});

	it("shows the template of the chosen process in the card for a new process, and starts a new process from it with „+“", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(chosen()).toBe("a-new"));

		expect(screen.getByTestId(processManagerTestIds.newProcessTemplate).textContent).toContain("Aufnahme");
		act(() => screen.getByTestId(processManagerTestIds.newProcessAdd).click());

		await waitFor(() => expect(address()).toBe(`${annaPage}&processValue=new&processTemplate=t-1`));
		await waitFor(() => expect(chosen()).toBe("new"));
		expect(opened()).toBe("new");
		expect(cardOrder()).toEqual(["new", "a-new", "a-old"]);
		await waitFor(() => expect(node("f-a")?.hasAttribute("data-selected")).toBe(true));
		expect(screen.getByTestId(processManagerTestIds.newProcessNotice)).toBeTruthy();
	});

	it("chooses the template in the card for a new process without starting it; „+“ starts it", async () => {
		const { address } = await startAt(annaPage, answers({ "/getProcessListById": (request) => jsonAnswer(paramOf(request).get("template") === "true" ? [template, followUp] : processesOf[anna.id]) }));
		await waitFor(() => expect(chosen()).toBe("a-new"));

		act(() => screen.getByTestId(processManagerTestIds.newProcessTemplate).click());
		const option = await screen.findByTestId(processManagerTestIds.templatePickerOption("t-2"));
		act(() => option.click());

		await waitFor(() => expect(screen.getByTestId(processManagerTestIds.newProcessTemplate).textContent).toContain("Nachsorge"));
		expect(address()).toBe(annaPage);
		act(() => screen.getByTestId(processManagerTestIds.newProcessAdd).click());
		await waitFor(() => expect(address()).toBe(`${annaPage}&processValue=new&processTemplate=t-2`));
	});

	it("asks for a template while the patient has no processes, and „+“ is locked until one is chosen", async () => {
		await startAt(annaPage, answers({ "/getProcessListById": (request) => jsonAnswer(new URL(request.url).searchParams.get("param") === "template=true" ? [template] : []) }));

		await screen.findByTestId(processManagerTestIds.processesNotice("empty"));
		expect(screen.getByTestId(processManagerTestIds.processListPanel)).toBeTruthy();
		expect(screen.getByTestId(processManagerTestIds.newProcessTemplate).textContent).toContain("Vorlage wählen");
		expect((screen.getByTestId(processManagerTestIds.newProcessAdd) as HTMLButtonElement).disabled).toBe(true);

		act(() => screen.getByTestId(processManagerTestIds.newProcessTemplate).click());
		const option = await screen.findByTestId(processManagerTestIds.templatePickerOption("t-1"));
		act(() => option.click());

		await waitFor(() => expect((screen.getByTestId(processManagerTestIds.newProcessAdd) as HTMLButtonElement).disabled).toBe(false));
	});

	it("orders the cards by time, the oldest first, on request", async () => {
		await startAt(annaPage);
		await waitFor(() => expect(cardOrder()).toEqual(["a-new", "a-old"]));

		sortBy("oldest");

		expect(cardOrder()).toEqual(["a-old", "a-new"]);
		expect(chosen()).toBe("a-new");
	});

	it("groups the cards by template on request, with the name of the template above each group", async () => {
		const mid: Process = { ...saved("a-mid", "2026-05-05 10:00:00"), process_id: "t-2", process_name: "Nachsorge" };
		await startAt(annaPage, answers({ "/getProcessListById": (request) => jsonAnswer(paramOf(request).get("template") === "true" ? [template, followUp] : [annaOlder, mid, annaNewest]) }));
		await waitFor(() => expect(cardOrder()).toEqual(["a-new", "a-mid", "a-old"]));

		sortBy("template");

		expect(cardOrder()).toEqual(["a-new", "a-old", "a-mid"]);
		expect(screen.getByTestId(processManagerTestIds.processGroup("t-1")).textContent).toBe("Aufnahme");
		expect(screen.getByTestId(processManagerTestIds.processGroup("t-2")).textContent).toBe("Nachsorge");

		sortBy("oldest");

		expect(cardOrder()).toEqual(["a-old", "a-new", "a-mid"]);
	});

	it("keeps the order while the user works, and starts by time, the newest first, after a reload", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(cardOrder()).toEqual(["a-new", "a-old"]));
		sortBy("oldest");

		fireEvent.click(card("a-new"));
		fireEvent.click(card("a-old"));
		await waitFor(() => expect(address()).toBe(`${annaPage}&processValue=a-old`));
		expect(cardOrder()).toEqual(["a-old", "a-new"]);

		await reload(address());

		await waitFor(() => expect(cardOrder()).toEqual(["a-new", "a-old"]));
	});

	it("shows the processes of the new patient after a change of patient, starting at their newest", async () => {
		const { address } = await startAt(`${annaPage}&processValue=a-old`);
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
		fireEvent.click(card("a-old"));
		await waitFor(() => expect(address()).toBe(`${annaPage}&processValue=a-old`));

		await reload(address());

		await waitFor(() => expect(chosen()).toBe("a-old"));
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-old"));
	});

	it("puts a clicked node into the address, loads an empty form from the template, and keeps the node over a reload", async () => {
		const { address, router } = await startAt(annaPage);
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));

		fireEvent.click(node("f-b")!);

		await waitFor(() => expect(address()).toBe(`${annaPage}&processValue=a-new&form=f-b`));
		expect(router.state.historyAction).toBe("PUSH");
		await waitFor(() => expect(field("verlauf")?.value).toBe(""));
		expect(node("f-b")?.hasAttribute("data-selected")).toBe(true);

		await reload(address());

		await waitFor(() => expect(field("verlauf")).toBeTruthy());
		expect(node("f-b")?.hasAttribute("data-selected")).toBe(true);
	});

	it("shows the subform fields although the tree writes their ids in capitals and the form in lower case", async () => {
		const fieldId = "ee3b8185-c50d-4f2b-aeca-f04f0fb14941";
		const upperTree = (request: Request) => {
			const answer = treeAnswer(queryOf(request));
			const [main] = answer.forms;
			const [sub] = main!.form_fields!;
			return { ...answer, forms: [{ ...main!, form_fields: [{ ...sub!, field_id: fieldId.toUpperCase() }] }, ...answer.forms.slice(1)] };
		};
		const lowerForm = (request: Request) => {
			const answer = formAnswer(paramOf(request));
			return { ...answer, form_fields: answer.form_fields?.map((formField) => (formField.field_type === "form" ? { ...formField, field_id: fieldId } : formField)) };
		};
		await startAt(annaPage, answers({ "/getTreeByProcessValueId": (request) => jsonAnswer(upperTree(request)), "/getFormById": (request) => jsonAnswer(lowerForm(request)) }));

		const row = await screen.findByTestId(processManagerTestIds.subformRow(fieldId));
		expect(row.textContent).toContain("Vorerkrankungen");
		expect(screen.getByTestId(processManagerTestIds.subformCount(fieldId)).textContent).toContain("1");
		expect(screen.getByTestId(processManagerTestIds.subformAddButton(fieldId))).toBeTruthy();
	});

	it("loads a subform entry when it is clicked", async () => {
		const { address } = await startAt(annaPage);
		await waitFor(() => expect(node("e-1")).toBeTruthy());

		fireEvent.click(node("e-1")!);

		await waitFor(() => expect(field("diagnose")?.value).toBe("Asthma"));
		expect(address()).toBe(`${annaPage}&processValue=a-new&form=e-1`);
	});

	it("changes the form with what the user types", async () => {
		await startAt(annaPage);
		await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));

		fireEvent.change(field("notiz")!, { target: { value: "neu getippt" } });

		expect(field("notiz")?.value).toBe("neu getippt");
	});

	it("shows the tree and empty forms of a new process from the template", async () => {
		await startAt(`${annaPage}&processValue=new&processTemplate=t-1`);

		await waitFor(() => expect(node("f-a")).toBeTruthy());
		await waitFor(() => expect(field("notiz")?.value).toBe(""));
		expect(screen.getByTestId(processManagerTestIds.newProcessNotice)).toBeTruthy();
	});

	it("shows a notice for a form the process does not have", async () => {
		await startAt(`${annaPage}&processValue=a-new&form=f-gone`);

		expect(await screen.findByTestId(processManagerTestIds.processesNotice("unknownForm"))).toBeTruthy();
		expect(node("f-a")?.hasAttribute("data-selected")).toBe(false);
	});

	it("shows an error when the tree cannot be loaded, and loads it again on request", async () => {
		let fail = true;
		await startAt(annaPage, answers({ "/getTreeByProcessValueId": (request) => (fail ? new Response(null, { status: 500 }) : jsonAnswer(treeAnswer(queryOf(request)))) }));
		await screen.findByTestId(processManagerTestIds.processesNotice("treeError"));

		fail = false;
		act(() => screen.getByTestId(processManagerTestIds.retryTreeButton).click());

		await waitFor(() => expect(node("f-a")).toBeTruthy());
	});

	it("reports a failed load of the tree as a banner with the page's own text, and shows only the retry button", async () => {
		const show = vi.spyOn(banners, "show");
		await startAt(annaPage, answers({ "/getTreeByProcessValueId": () => new Response(null, { status: 404 }) }));
		const placeholder = await screen.findByTestId(processManagerTestIds.processesNotice("treeError"));

		expect(placeholder.textContent).toBe("Erneut versuchen");
		await waitFor(() => expect(show).toHaveBeenCalledWith({ severity: "error", message: "Der Prozess konnte nicht geladen werden", autoHideMs: 6000 }));
		expect(show).toHaveBeenCalledTimes(1);
		show.mockRestore();
	});

	it("shows an error when the form cannot be loaded, and loads it again on request", async () => {
		let failForm = true;
		const formOrFailure = (request: Request) => {
			const param = paramOf(request);
			const isAufnahme = param.get("fid") === "f-a" && param.get("template") === "false";
			if (isAufnahme && failForm) return new Response(null, { status: 500 });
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

		act(() => screen.getByTestId(processManagerTestIds.newProcessAdd).click());

		await waitFor(() => expect(address()).toBe(`${annaPage}&processValue=new&processTemplate=t-1`));
		expect(screen.getByTestId(processManagerTestIds.newProcessNotice).textContent).toBe("Neuer Prozess aus der Vorlage „Aufnahme“, noch nicht gespeichert");
		await waitFor(() => expect(chosen()).toBe("new"));

		await reload(address());

		expect(await screen.findByTestId(processManagerTestIds.newProcessNotice)).toBeTruthy();
		await waitFor(() => expect(chosen()).toBe("new"));
	});

	describe("an inactive process", () => {
		const inactiveNewest = (request: Request) => {
			const param = paramOf(request);
			return jsonAnswer(param.get("template") === "true" ? [template] : [{ ...annaNewest, active: false }, annaOlder]);
		};

		it("opens as usual but only to be read: disabled fields, no save button, a note that it is inactive", async () => {
			await startAt(annaPage, answers({ "/getProcessListById": inactiveNewest }));

			await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));
			expect(field("notiz")?.disabled).toBe(true);
			expect(screen.queryByTestId(processManagerTestIds.formSaveButton)).toBeNull();
			expect(screen.getByTestId(processManagerTestIds.formState).getAttribute("data-state")).toBe("readonly");
			// The tree stays usable: the other form and the entry can be opened.
			expect(node("f-b")).toBeTruthy();
			expect(node("e-1")).toBeTruthy();
		});

		it("does not offer a new entry in the form, while the number of entries is still shown", async () => {
			await startAt(annaPage, answers({ "/getProcessListById": inactiveNewest }));

			await waitFor(() => expect(field("notiz")).toBeTruthy());
			expect(screen.getByTestId(processManagerTestIds.subformCount("sub")).textContent).toContain("1");
			expect(screen.queryByTestId(processManagerTestIds.subformAddButton("sub"))).toBeNull();
		});

		it("leaves an active process editable", async () => {
			await startAt(annaPage);

			await waitFor(() => expect(field("notiz")?.value).toBe("Notiz a-new"));
			expect(field("notiz")?.disabled).toBe(false);
			expect(screen.getByTestId(processManagerTestIds.formSaveButton)).toBeTruthy();
		});
	});

	describe("the list with inactive processes", () => {
		/** A backend that remembers which processes are inactive; the request to change it is recorded. */
		function withInactive(inactive: string[]) {
			const states = new Set(inactive);
			const changes: unknown[] = [];
			const list = (request: Request) => {
				const param = paramOf(request);
				if (param.get("template") === "true") return jsonAnswer([template]);
				return jsonAnswer((processesOf[param.get("pid")!] ?? []).map((process) => ({ ...process, active: !states.has(process.process_value_id!) })));
			};
			const set = async (request: Request) => {
				const body = (await request.json()) as { process_value_id: string; active: boolean };
				changes.push(body);
				if (body.active) states.delete(body.process_value_id);
				else states.add(body.process_value_id);
				return jsonAnswer(body);
			};
			return { changes, backend: answers({ "/getProcessListById": list, "/setProcessValueActiveState": set }) };
		}
		const card = (id: string) => screen.getByTestId(processManagerTestIds.processCard(id));
		const button = (id: string) => screen.getByTestId(processManagerTestIds.processActiveButton(id));
		const toggle = () => screen.getByTestId(processManagerTestIds.showInactiveToggle);

		it("greys out an inactive card and offers „wiederherstellen“ there, „inaktivieren“ on an active one", async () => {
			const { backend } = withInactive(["a-old"]);
			await startAt(annaPage, backend);

			await waitFor(() => expect(card("a-old")).toBeTruthy());

			expect(card("a-old").getAttribute("data-active")).toBe("false");
			expect(card("a-new").getAttribute("data-active")).toBe("true");
			expect(button("a-old").getAttribute("aria-label")).toBe("Prozess wiederherstellen");
			expect(button("a-new").getAttribute("aria-label")).toBe("Prozess inaktivieren");
		});

		it("shows the inactive processes by default and hides them with the toggle, except the open one", async () => {
			const { backend } = withInactive(["a-old", "a-new"]);
			await startAt(annaPage, backend);
			await waitFor(() => expect(card("a-old")).toBeTruthy());
			expect(toggle().getAttribute("aria-pressed")).toBe("true");

			act(() => toggle().click());

			expect(toggle().getAttribute("aria-pressed")).toBe("false");
			expect(screen.queryByTestId(processManagerTestIds.processCard("a-old"))).toBeNull();
			// a-new is open (the newest), so it stays although it is inactive.
			expect(card("a-new")).toBeTruthy();

			act(() => toggle().click());

			expect(card("a-old")).toBeTruthy();
		});

		it("keeps the toggle off when another process is chosen: the state belongs to the list, not to the open process", async () => {
			const { backend } = withInactive(["a-old"]);
			await startAt(`${annaPage}&processValue=a-old`, backend);
			await waitFor(() => expect(chosen()).toBe("a-old"));

			act(() => toggle().click());
			// a-old is open, so it stays although it is inactive.
			expect(card("a-old")).toBeTruthy();

			fireEvent.click(card("a-new"));

			await waitFor(() => expect(chosen()).toBe("a-new"));
			expect(toggle().getAttribute("aria-pressed")).toBe("false");
			expect(screen.queryByTestId(processManagerTestIds.processCard("a-old"))).toBeNull();
		});

		it("inactivates a process with its button: one request, the card turns grey, and the choice does not change", async () => {
			const { backend, changes } = withInactive([]);
			await startAt(annaPage, backend);
			await waitFor(() => expect(chosen()).toBe("a-new"));

			act(() => button("a-old").click());

			await waitFor(() => expect(card("a-old").getAttribute("data-active")).toBe("false"));
			expect(changes).toEqual([{ process_value_id: "a-old", active: false }]);
			expect(chosen()).toBe("a-new");
		});

		it("keeps the open process open when it is inactivated, and it turns read only", async () => {
			const { backend, changes } = withInactive([]);
			await startAt(annaPage, backend);
			await waitFor(() => expect(field("notiz")?.disabled).toBe(false));

			act(() => button("a-new").click());

			await waitFor(() => expect(field("notiz")?.disabled).toBe(true));
			expect(changes).toEqual([{ process_value_id: "a-new", active: false }]);
			expect(chosen()).toBe("a-new");
			expect(screen.queryByTestId(processManagerTestIds.formSaveButton)).toBeNull();
		});

		it("restores an inactive process: the card turns normal and, when open, the form editable", async () => {
			const { backend, changes } = withInactive(["a-new"]);
			await startAt(annaPage, backend);
			await waitFor(() => expect(field("notiz")?.disabled).toBe(true));

			act(() => button("a-new").click());

			await waitFor(() => expect(field("notiz")?.disabled).toBe(false));
			expect(changes).toEqual([{ process_value_id: "a-new", active: true }]);
			expect(card("a-new").getAttribute("data-active")).toBe("true");
		});
	});

	it("shows „Noch keine Prozesse“ for a patient without processes, and the template can be chosen", async () => {
		await startAt(annaPage, answers({ "/getProcessListById": (request) => jsonAnswer(new URL(request.url).searchParams.get("param") === "template=true" ? [template] : []) }));

		expect((await screen.findByTestId(processManagerTestIds.processesNotice("empty"))).textContent).toContain("Noch keine Prozesse");
		expect((screen.getByTestId(processManagerTestIds.newProcessTemplate) as HTMLButtonElement).disabled).toBe(false);
	});

	it.each([
		["a process the patient does not have", "processValue=gone", "unknownProcess"],
		["an unknown template", "processValue=new&processTemplate=t-9", "unknownTemplate"],
		["a new process without a template", "processValue=new", "unknownTemplate"],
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
