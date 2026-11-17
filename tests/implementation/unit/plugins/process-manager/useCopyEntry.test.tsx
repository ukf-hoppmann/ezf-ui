import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoggerOriginProvider, logging, MemorySink, modals } from "../../../../../src/core";
import { plugin } from "../../../../../src/plugins/process-manager";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";
import { useCopyEntry } from "../../../../../src/plugins/process-manager/entries/useCopyEntry";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";
import { field, form } from "../../../../helpers/processManagerForms";

const entry: FormNode = { form_id: "f-child", form_value_id: "v-e", parent_form_value_id: "v-1", form_label: "E", active: true };
const tree: ProcessTree = {
	process_id: "t-1",
	process_value_id: "p-1",
	process_name: null,
	current_step: 1,
	forms: [{ form_id: "f-1", form_value_id: "v-1", form_label: "F", active: true, form_fields: [{ field_id: "s", field_label: "S", field_type: "form", active: true, child_form_id: "f-child", field_options: [], child_forms: [entry] }] }],
};
const entryPath = "/getRecursiveFormById";
const errorAnswer = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status, headers: body === undefined ? undefined : { "Content-Type": "application/json" } });

async function renderCopy(answer: FakeAnswer) {
	const copyEntry = vi.fn();
	let latest!: (key: string) => Promise<void>;
	function Probe() {
		latest = useCopyEntry(tree, { copyEntry });
		return null;
	}
	// In the app the hook runs on a page of `process-manager`, whose boundary sets the origin.
	await renderWithPatient(
		<LoggerOriginProvider origin="process-manager">
			<Probe />
		</LoggerOriginProvider>,
		{ answers: { [entryPath]: answer }, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] },
	);
	return { copyEntry, copy: (key: string) => act(() => latest(key)) };
}

describe("useCopyEntry", () => {
	const alert = vi.spyOn(modals, "alert");
	const sink = new MemorySink("useCopyEntry-test");
	const errorEntries = () => sink.entries.filter((logged) => logged.level === "error");

	beforeEach(() => {
		alert.mockReset().mockResolvedValue(undefined);
		logging.addSink(sink, { level: "debug" });
	});
	afterEach(() => {
		logging.removeSink(sink.name);
		sink.clear();
		cleanup();
	});

	it("loads the saved entry and starts the copy with it", async () => {
		const saved = form(field("a", "str", { field_value: "x" }));
		const { copy, copyEntry } = await renderCopy(jsonAnswer([saved]));

		await copy("v-e");

		expect(copyEntry).toHaveBeenCalledWith("v-e", expect.objectContaining({ form_fields: saved.form_fields }));
		expect(alert).not.toHaveBeenCalled();
	});

	it("logs a failed request, tells the user, and starts nothing", async () => {
		const { copy, copyEntry } = await renderCopy(errorAnswer(500));

		await copy("v-e");

		expect(copyEntry).not.toHaveBeenCalled();
		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ title: "Cannot copy", message: "The entry could not be loaded." }));
		expect(errorEntries()).toEqual([expect.objectContaining({ origin: "process-manager", action: "copy-entry" })]);
	});

	it("logs an answer without a form as unusable and tells the user", async () => {
		const { copy, copyEntry } = await renderCopy(jsonAnswer([]));

		await copy("v-e");

		expect(copyEntry).not.toHaveBeenCalled();
		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ message: "The entry could not be loaded." }));
		expect(errorEntries()).toHaveLength(1);
	});

	it("shows the message of an error answer of the backend without a log entry", async () => {
		const { copy } = await renderCopy(errorAnswer(403, { userMessage: "Keine Berechtigung" }));

		await copy("v-e");

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ title: "Cannot copy", message: "Keine Berechtigung" }));
		expect(errorEntries()).toEqual([]);
	});

	it("shows nothing and logs nothing when the user is no longer logged in", async () => {
		const { copy, copyEntry } = await renderCopy(errorAnswer(401));

		await copy("v-e");

		expect(copyEntry).not.toHaveBeenCalled();
		expect(alert).not.toHaveBeenCalled();
		expect(errorEntries()).toEqual([]);
	});
});
