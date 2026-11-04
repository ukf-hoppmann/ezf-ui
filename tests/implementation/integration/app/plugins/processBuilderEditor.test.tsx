import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
	ModalHost,
	PluginRegistryProvider,
	StoreProvider,
	unsavedChanges,
	type PluginSelection,
} from "../../../../../src/core";
import { processBuilderTestIds } from "../../../../../src/plugins/process-builder";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { jsonAnswer } from "../../../../helpers/patientHost";

const editor = "/process-builder/templates/process-builder/editor";
const selection: PluginSelection = { plugins: { patient: { enabled: true }, "process-manager": { enabled: true }, "process-builder": { enabled: true } } };

const param = (request: Request) => new URL(request.url).searchParams.get("param") ?? "";

const field = (id: string, label: string, order: number, extra: Record<string, unknown> = {}) => ({
	field_id: id,
	field_name: `Studie|$|Basis|$|${label}`,
	field_label: label,
	field_type: "str",
	field_order: order,
	field_value: null,
	active: true,
	field_regex_restriction: id === "a" ? "^\\d+$" : undefined,
	...extra,
});

/** The backend knows the template `t1` "Studie" with the main form "Basis" (Alter, Medikation with a subform "Name"). */
const loadAnswers: Record<string, FakeAnswer> = {
	"/getProcessById": (request) => jsonAnswer(param(request).includes("pid=t1") ? { process_id: "t1", process_name: "Studie", forms: [{ form_id: "f1" }] } : null),
	"/getFormById": (request) => {
		if (param(request).includes("fid=c1")) {
			return jsonAnswer({ form_id: "c1", form_name: "k", form_label: "Medikation", form_position: 0, active: true, created_at: "x", form_fields: [field("m", "Name", 0)] });
		}
		return jsonAnswer({
			form_id: "f1",
			form_name: "Studie|$|Basis",
			form_label: "Basis",
			form_position: 0,
			active: null,
			created_at: "x",
			form_fields: [field("a", "Alter", 0, { field_type: "integer" }), field("s", "Medikation", 1, { field_type: "form", child_form_id: "c1" })],
		});
	},
	"/getProcessListById": () =>
		jsonAnswer([
			{ process_id: "t1", process_name: "Studie", current_step: 0, changed_at: "x", created_at: "x" },
			{ process_id: "t2", process_name: "Zweite", current_step: 0, changed_at: "x", created_at: "x" },
		]),
};

let saved: { url: string; body: unknown }[] = [];
let saveAnswer: () => Response = () => new Response(null);
const persistAnswer: FakeAnswer = async (request) => {
	saved.push({ url: request.url, body: await request.clone().json() });
	return saveAnswer();
};

/** The address of the router of the running test. */
let where = () => "";
let backend: ReturnType<typeof fakeConnection>;

async function startAt(path: string, extra: Record<string, FakeAnswer> = {}, lng = "de") {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config: selection, catalogue, i18n });
	if (!registry) throw new Error("the plugins did not start");
	backend = fakeConnection({ ...loadAnswers, "/persistProcessTemplate": persistAnswer, ...extra });
	const store = createAppStore({ registry, connection: backend.connection });
	const router = createAppRouter({ registry, initialEntries: [path] });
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

const byId = (id: string) => screen.getByTestId(id);
const input = (id: string) => byId(id) as HTMLInputElement;
const type = (id: string, value: string) => fireEvent.change(input(id), { target: { value } });
const name = () => input(processBuilderTestIds.nameField);
const save = () => fireEvent.click(byId(processBuilderTestIds.saveButton));
const dialogText = async () => (await screen.findByTestId(coreTestIds.modalMessage)).textContent ?? "";
const listRequests = () => backend.requests.filter((request) => new URL(request.url).pathname === "/getProcessListById").length;

async function openT1() {
	await startAt(`${editor}?template=t1`);
	await waitFor(() => expect(name().value).toBe("Studie"));
}

describe("the editor of the process builder: opening", () => {
	beforeEach(() => {
		saved = [];
		saveAnswer = () => new Response(null);
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("asks nothing and shows a hint without a template in the address", async () => {
		await startAt(editor);

		expect(await screen.findByTestId(processBuilderTestIds.notice("none"))).toBeTruthy();
		expect(backend.requests.filter((r) => new URL(r.url).pathname !== "/getProcessListById")).toHaveLength(0);
	});

	it("loads the template with its inactive elements and shows its name and the label of its first form", async () => {
		await startAt(`${editor}?template=t1`);

		await waitFor(() => expect(name().value).toBe("Studie"));
		expect(input(processBuilderTestIds.formLabelField).value).toBe("Basis");
		const asked = backend.requests.map((request) => decodeURIComponent(request.url.split("param=")[1] ?? ""));
		expect(asked).toContain("template=true&pid=t1&includeInactives=true");
		expect(asked).toContain("template=true&pid=t1&fid=f1&includeInactives=true");
		expect(asked).toContain("template=true&pid=t1&fid=c1&includeInactives=true");
	});

	it("shows a notice while loading, and a notice with a retry when the backend fails", async () => {
		let fail = true;
		await startAt(`${editor}?template=t1`, { "/getProcessById": (request) => (fail ? new Response(null, { status: 500 }) : (loadAnswers["/getProcessById"] as (r: Request) => Response)(request)) });

		expect(await screen.findByTestId(processBuilderTestIds.notice("error"))).toBeTruthy();
		fail = false;
		fireEvent.click(byId(processBuilderTestIds.retryButton));
		await waitFor(() => expect(name().value).toBe("Studie"));
	});

	it("tells that a template does not exist", async () => {
		await startAt(`${editor}?template=nope`);

		expect(await screen.findByTestId(processBuilderTestIds.notice("unknownTemplate"))).toBeTruthy();
	});

	it("starts an empty template with template=new", async () => {
		await startAt(`${editor}?template=new`);

		expect(name().value).toBe("");
		expect(input(processBuilderTestIds.formLabelField).value).toBe("");
	});
});

describe("the editor of the process builder: saving", () => {
	beforeEach(() => {
		saved = [];
		saveAnswer = () => new Response(null);
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("saves an opened template with a changed name, sends the names built from the labels, keeps what it did not edit, and shows a note", async () => {
		await openT1();
		const show = vi.spyOn(banners, "show");

		type(processBuilderTestIds.nameField, "Neue Studie");
		save();

		await waitFor(() => expect(saved).toHaveLength(1));
		const [process] = saved[0]!.body as { process_id: string; process_name: string; forms: { form_name: string; form_fields: Record<string, unknown>[] }[] }[];
		expect(process).toMatchObject({ process_id: "t1", process_name: "Neue Studie" });
		expect(process!.forms[0]!.form_name).toBe("Neue Studie|$|Basis");
		expect(process!.forms[0]!.form_fields[0]).toMatchObject({ field_id: "a", field_name: "Neue Studie|$|Basis|$|Alter", field_regex_restriction: "^\\d+$", field_value: null });
		expect(saved[0]!.url).toBe(`${"https://backend.et.localhost"}/persistProcessTemplate`);
		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "success", message: "Vorlage gespeichert." })));
	});

	it("loads the list of templates of the process manager anew after a save", async () => {
		await openT1();
		const before = listRequests();
		expect(before).toBeGreaterThan(0);

		type(processBuilderTestIds.nameField, "Neue Studie");
		save();

		await waitFor(() => expect(listRequests()).toBeGreaterThan(before));
	});

	it("is not dirty after a save: the core does not ask when the user leaves", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Neue Studie");
		expect(unsavedChanges.hasChanges()).toBe(true);

		save();

		await waitFor(() => expect(unsavedChanges.hasChanges()).toBe(false));
	});

	it("saves a new template and puts its id in the address in place of `new`, with the same draft", async () => {
		await startAt(`${editor}?template=new`);
		type(processBuilderTestIds.nameField, "Frisch");
		type(processBuilderTestIds.formLabelField, "Erstes");

		save();

		await waitFor(() => expect(saved).toHaveLength(1));
		const [process] = saved[0]!.body as { process_id: string }[];
		await waitFor(() => expect(where()).toBe(`${editor}?template=${process!.process_id}`));
		expect(name().value).toBe("Frisch");
		expect(unsavedChanges.hasChanges()).toBe(false);
		// The session goes on: a second save sends the same template again, no new one.
		type(processBuilderTestIds.nameField, "Frisch 2");
		save();
		await waitFor(() => expect(saved).toHaveLength(2));
		expect((saved[1]!.body as { process_id: string }[])[0]!.process_id).toBe(process!.process_id);
	});

	it("does not send a template with problems, marks them, and warns", async () => {
		await startAt(`${editor}?template=new`);
		const show = vi.spyOn(banners, "show");

		save();

		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));
		expect(saved).toHaveLength(0);
		expect(screen.getAllByText("Der Name darf nicht leer sein.")).toHaveLength(2);
		expect(name().getAttribute("aria-invalid")).toBe("true");
	});

	it("takes a mark away as soon as the problem is fixed", async () => {
		await startAt(`${editor}?template=new`);
		save();
		await waitFor(() => expect(name().getAttribute("aria-invalid")).toBe("true"));

		type(processBuilderTestIds.nameField, "Name");

		expect(name().getAttribute("aria-invalid")).toBe("false");
	});

	it("does not accept the separator in a name or label", async () => {
		await startAt(`${editor}?template=new`);

		type(processBuilderTestIds.nameField, "A|$|B");
		type(processBuilderTestIds.formLabelField, "|$|");

		expect(name().value).toBe("");
		expect(input(processBuilderTestIds.formLabelField).value).toBe("");
	});

	it("uses the separator of the settings of the plugin", async () => {
		const i18n = await initI18n({ lng: "de" });
		const config: PluginSelection = { plugins: { ...selection.plugins, "process-builder": { enabled: true, settings: { nameSeparator: "##" } } } };
		const registry = await startPlugins({ config, catalogue, i18n });
		backend = fakeConnection({ ...loadAnswers, "/persistProcessTemplate": persistAnswer });
		const store = createAppStore({ registry: registry!, connection: backend.connection });
		await act(async () => {
			render(
				<I18nextProvider i18n={i18n}>
					<AuthProvider auth={fakeAuth()}>
						<PluginRegistryProvider registry={registry!}>
							<StoreProvider store={store}>
								<AppRouter router={createAppRouter({ registry: registry!, initialEntries: [`${editor}?template=new`] })} />
							</StoreProvider>
						</PluginRegistryProvider>
					</AuthProvider>
				</I18nextProvider>,
			);
		});

		type(processBuilderTestIds.nameField, "A|$|B");
		type(processBuilderTestIds.nameField, "A##B");

		expect(name().value).toBe("A|$|B");
	});

	it("shows the message of the backend in a dialog when it does not accept the template, and keeps the changes", async () => {
		saveAnswer = () => jsonAnswer({ userMessage: "Der Name ist vergeben.", detailedMessage: "unique constraint" });
		await openT1();
		const show = vi.spyOn(banners, "show");
		type(processBuilderTestIds.nameField, "Neue Studie");

		save();

		expect(await dialogText()).toBe("Der Name ist vergeben.");
		expect(show).not.toHaveBeenCalledWith(expect.objectContaining({ severity: "success" }));
		expect(unsavedChanges.hasChanges()).toBe(true);
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
	});

	it("reports a failed request through the core and keeps the changes", async () => {
		saveAnswer = () => new Response(null, { status: 500 });
		await openT1();
		const show = vi.spyOn(banners, "show");
		type(processBuilderTestIds.nameField, "Neue Studie");

		save();

		expect(await dialogText()).toBe("Die Vorlage konnte nicht gespeichert werden.");
		expect(show).not.toHaveBeenCalledWith(expect.objectContaining({ severity: "success" }));
		expect(unsavedChanges.hasChanges()).toBe(true);
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
	});
});

describe("the editor of the process builder: unsaved changes", () => {
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	const dialogGone = () => waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());

	it("asks before „Neu“ and stays with the draft when the user declines", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(byId(processBuilderTestIds.newButton));

		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
		expect(where()).toBe(`${editor}?template=t1`);
		expect(name().value).toBe("Geändert");
	});

	it("starts the new template when the user agrees to drop the changes", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(byId(processBuilderTestIds.newButton));
		fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(where()).toBe(`${editor}?template=new`));
		await waitFor(() => expect(name().value).toBe(""));
	});

	it("asks before another template is opened from the list", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(byId(processBuilderTestIds.openButton));
		fireEvent.click(await screen.findByText("Zweite"));

		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
		expect(where()).toBe(`${editor}?template=t1`);
	});

	it("asks before the user leaves for another tab", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(screen.getByTestId(coreTestIds.navTab("patient", "overview")));

		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
	});

	it("does not ask before „Neu“ when nothing changed", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.newButton));

		await waitFor(() => expect(where()).toBe(`${editor}?template=new`));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("asks in the page itself before „Neu“ on a changed new template, which keeps the address", async () => {
		await startAt(`${editor}?template=new`);
		type(processBuilderTestIds.nameField, "Halb fertig");

		fireEvent.click(byId(processBuilderTestIds.newButton));
		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(name().value).toBe(""));
		expect(where()).toBe(`${editor}?template=new`);
	});

	it("opens another template from the list without a question when nothing changed", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.openButton));
		fireEvent.click(await screen.findByText("Zweite"));

		await waitFor(() => expect(where()).toBe(`${editor}?template=t2`));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});
});
