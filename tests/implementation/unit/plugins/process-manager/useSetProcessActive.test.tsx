import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banners, LoggerOriginProvider, logging, MemorySink, modals, unsavedChanges } from "../../../../../src/core";
import { plugin } from "../../../../../src/plugins/process-manager";
import { ProcessSelectionProvider, type ProcessSelectionState } from "../../../../../src/plugins/process-manager/tree/useProcessSelection";
import { useSetProcessActive } from "../../../../../src/plugins/process-manager/tree/useSetProcessActive";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";

const process: Process = { process_id: "t-1", process_name: "Aufnahme", process_value_id: "p-1", current_step: 1, changed_at: "2026-10-01 08:00:00", created_at: "2026-10-01 08:00:00", active: true };
const errorAnswer = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status, headers: body === undefined ? undefined : { "Content-Type": "application/json" } });

/** Renders the hook with the process `chosen` open (or none) and returns the call and the `select` of the page. */
async function renderHook(answer: FakeAnswer, chosen: string | undefined = "p-1") {
	const select = vi.fn();
	const state = {
		selection: chosen ? { status: "existing", process: { ...process, process_value_id: chosen } } : { status: "empty" },
		select,
	} as unknown as ProcessSelectionState;
	let latest!: (id: string, active: boolean) => Promise<void>;
	function Probe() {
		latest = useSetProcessActive();
		return null;
	}
	// In the app the hook runs on a page of `process-manager`, whose boundary sets the origin.
	await renderWithPatient(
		<LoggerOriginProvider origin="process-manager">
			<ProcessSelectionProvider value={state}>
				<Probe />
			</ProcessSelectionProvider>
		</LoggerOriginProvider>,
		{ answers: { "/setProcessValueActiveState": answer }, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] },
	);
	return { select, set: (id: string, active: boolean) => act(() => latest(id, active)) };
}

describe("useSetProcessActive", () => {
	const confirm = vi.spyOn(modals, "confirm");
	const alert = vi.spyOn(modals, "alert");
	const show = vi.spyOn(banners, "show");
	const sink = new MemorySink("useSetProcessActive-test");
	const errorEntries = () => sink.entries.filter((logged) => logged.level === "error");

	beforeEach(() => {
		confirm.mockReset().mockResolvedValue(true);
		alert.mockReset().mockResolvedValue(undefined);
		show.mockClear();
		logging.addSink(sink, { level: "debug" });
	});
	afterEach(() => {
		logging.removeSink(sink.name);
		sink.clear();
		cleanup();
	});

	it("inactivates without a question when nothing is unsaved", async () => {
		const request = vi.fn(() => jsonAnswer({ process_value_id: "p-1", active: false }));
		const { set } = await renderHook(request);

		await set("p-1", false);

		expect(confirm).not.toHaveBeenCalled();
		expect(request).toHaveBeenCalledTimes(1);
	});

	it("asks first when the open process has unsaved changes, and inactivates after yes", async () => {
		const request = vi.fn(() => jsonAnswer({ process_value_id: "p-1", active: false }));
		const { set } = await renderHook(request);
		const release = unsavedChanges.report({});

		await set("p-1", false);
		release();

		expect(confirm).toHaveBeenCalledTimes(1);
		expect(request).toHaveBeenCalledTimes(1);
	});

	it("does nothing after no", async () => {
		confirm.mockResolvedValue(false);
		const request = vi.fn(() => jsonAnswer({ process_value_id: "p-1", active: false }));
		const { set } = await renderHook(request);
		const release = unsavedChanges.report({});

		await set("p-1", false);
		release();

		expect(request).not.toHaveBeenCalled();
	});

	it("does not ask for another process than the open one, even with unsaved changes", async () => {
		const request = vi.fn(() => jsonAnswer({ process_value_id: "p-2", active: false }));
		const { set } = await renderHook(request);
		const release = unsavedChanges.report({});

		await set("p-2", false);
		release();

		expect(confirm).not.toHaveBeenCalled();
		expect(request).toHaveBeenCalledTimes(1);
	});

	it("does not ask when restoring", async () => {
		const { set } = await renderHook(() => jsonAnswer({ process_value_id: "p-1", active: true }));
		const release = unsavedChanges.report({});

		await set("p-1", true);
		release();

		expect(confirm).not.toHaveBeenCalled();
	});

	it("switches to the process the backend activated when it is another one than the open, restored one", async () => {
		const { set, select } = await renderHook(() => jsonAnswer({ process_value_id: "p-2", active: true }));

		await set("p-1", true);

		expect(select).toHaveBeenCalledWith("p-2");
	});

	it("keeps the selection otherwise", async () => {
		const { set, select } = await renderHook(() => jsonAnswer({ process_value_id: "p-1", active: false }));

		await set("p-1", false);

		expect(select).not.toHaveBeenCalled();
	});

	it("logs a failed request and tells the user", async () => {
		const { set, select } = await renderHook(errorAnswer(500));

		await set("p-1", false);

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ title: "Cannot change the process" }));
		expect(errorEntries()).toEqual([expect.objectContaining({ origin: "process-manager", action: "set-process-active" })]);
		expect(select).not.toHaveBeenCalled();
	});

	it("shows the message of an error answer of the backend without a log entry", async () => {
		const { set } = await renderHook(errorAnswer(403, { userMessage: "Keine Berechtigung" }));

		await set("p-1", false);

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ message: "Keine Berechtigung" }));
		expect(errorEntries()).toHaveLength(0);
	});

	it("shows a short success note after inactivating and after restoring", async () => {
		const inactivate = await renderHook(() => jsonAnswer({ process_value_id: "p-1", active: false }));
		await inactivate.set("p-1", false);
		expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "success", message: "Process inactivated", autoHideMs: 4000 }));
		cleanup();
		show.mockClear();

		const restore = await renderHook(() => jsonAnswer({ process_value_id: "p-1", active: true }));
		await restore.set("p-1", true);
		expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "success", message: "Process activated" }));
	});

	it("shows no success note when the request fails", async () => {
		const { set } = await renderHook(errorAnswer(500));
		await set("p-1", false);
		expect(show).not.toHaveBeenCalled();
	});
});
