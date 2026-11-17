import { act, cleanup, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banners, LoggerOriginProvider, logging, MemorySink, modals } from "../../../../../src/core";
import { plugin } from "../../../../../src/plugins/process-manager";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";
import type { SaveRequestInput } from "../../../../../src/plugins/process-manager/form/saveRequest";
import { useFormSave, type FormSave } from "../../../../../src/plugins/process-manager/form/useFormSave";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";
import { field, form, option } from "../../../../helpers/processManagerForms";

const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
const node: FormNode = { form_id: "f-1", form_value_id: "v-1", form_label: "F", active: true };
const input = (filled: ReturnType<typeof form>): SaveRequestInput => ({ tree, node, form: filled, patientId: "pat", processValueId: "p-1" });
const valid = form(field("a", "str", { field_value: "x", field_options: [option("required_field")] }));
const invalid = form(field("a", "str", { field_value: null, field_options: [option("required_field")] }));

async function renderSave(answers: Record<string, FakeAnswer>) {
	let latest!: FormSave;
	function Probe() {
		latest = useFormSave();
		return null;
	}
	// In the app the hook runs on a page of `process-manager`, whose boundary sets the origin.
	await renderWithPatient(
		<LoggerOriginProvider origin="process-manager">
			<Probe />
		</LoggerOriginProvider>,
		{ answers, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] },
	);
	return { save: (...args: Parameters<FormSave["save"]>) => act(() => latest.save(...args)) };
}

describe("useFormSave", () => {
	const show = vi.spyOn(banners, "show");
	const alert = vi.spyOn(modals, "alert");
	const sink = new MemorySink("useFormSave-test");
	const errorEntries = () => sink.entries.filter((entry) => entry.level === "error");

	beforeEach(() => {
		show.mockReset().mockReturnValue({ update: vi.fn(), close: vi.fn() });
		alert.mockReset().mockResolvedValue(undefined);
		logging.addSink(sink, { level: "debug" });
	});
	afterEach(() => {
		logging.removeSink(sink.name);
		sink.clear();
		cleanup();
	});

	it("does not save an invalid form: no request, only the warning banner, outcome invalid", async () => {
		const requests = vi.fn(() => new Response(null));
		const { save } = await renderSave({ "/persistProcessForm/": requests });

		await expect(save(input(invalid))).resolves.toBe("invalid");

		expect(requests).not.toHaveBeenCalled();
		expect(show).toHaveBeenCalledTimes(1);
		expect(show).toHaveBeenCalledWith({ severity: "warning", message: "Please check the marked fields", autoHideMs: 4000 });
		expect(alert).not.toHaveBeenCalled();
	});

	it("replaces the warning banner with the one of the next attempt", async () => {
		const close = vi.fn();
		show.mockReturnValue({ update: vi.fn(), close });
		const { save } = await renderSave({});

		await save(input(invalid));
		expect(close).not.toHaveBeenCalled();
		await save(input(invalid));

		expect(close).toHaveBeenCalledTimes(1);
		expect(show).toHaveBeenCalledTimes(2);
	});

	it("checks unique values with the given taken values", async () => {
		const unique = form(field("a", "str", { field_value: "x", field_options: [option("unique_fieldvalue")] }));
		const { save } = await renderSave({ "/persistProcessForm/": new Response(null) });

		await expect(save(input(unique), () => ["x"])).resolves.toBe("invalid");
	});

	it("saves a valid form, shows the short success banner, and reports saved", async () => {
		const { save } = await renderSave({ "/persistProcessForm/": new Response(null) });

		await expect(save(input(valid))).resolves.toBe("saved");

		expect(show).toHaveBeenCalledWith({ severity: "success", message: "Saved", autoHideMs: 4000 });
		expect(alert).not.toHaveBeenCalled();
	});

	it("tells the user in a dialog when the backend does not accept the form, and reports failed without a success banner", async () => {
		const { save } = await renderSave({ "/persistProcessForm/": jsonAnswer({ userMessage: "Nicht erlaubt", detailedMessage: "Fehler 51005" }) });

		await expect(save(input(valid))).resolves.toBe("failed");

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", title: "The form was not saved", message: "Nicht erlaubt" }));
		expect(show).not.toHaveBeenCalled();
	});

	it("logs a failed request, tells the user in a dialog with the error id, and reports failed", async () => {
		const { save } = await renderSave({ "/persistProcessForm/": new Response(null, { status: 500 }) });

		await expect(save(input(valid))).resolves.toBe("failed");

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", message: "The form could not be saved" })));
		expect(errorEntries()).toEqual([expect.objectContaining({ origin: "process-manager", action: "save-form" })]);
		expect(show).not.toHaveBeenCalled();
	});

	it("logs an error answer without a message and tells the user", async () => {
		const { save } = await renderSave({ "/persistProcessForm/": new Response(null, { status: 400 }) });

		await expect(save(input(valid))).resolves.toBe("failed");

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ message: "The form could not be saved" }));
		expect(errorEntries()).toHaveLength(1);
	});

	it("shows the message of an error answer of the backend like a rejection, without a log entry", async () => {
		const answer = new Response(JSON.stringify({ userMessage: "Keine Berechtigung", detailedMessage: "role missing" }), { status: 403, headers: { "Content-Type": "application/json" } });
		const { save } = await renderSave({ "/persistProcessForm/": answer });

		await expect(save(input(valid))).resolves.toBe("failed");

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", title: "The form was not saved", message: "Keine Berechtigung" }));
		expect(errorEntries()).toEqual([]);
	});

	it("shows nothing and logs nothing when the user is no longer logged in", async () => {
		const { save } = await renderSave({ "/persistProcessForm/": new Response(null, { status: 401 }) });

		await expect(save(input(valid))).resolves.toBe("failed");

		expect(alert).not.toHaveBeenCalled();
		expect(errorEntries()).toEqual([]);
		expect(show).not.toHaveBeenCalled();
	});
});
