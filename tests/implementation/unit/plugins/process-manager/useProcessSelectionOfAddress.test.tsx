import { act, cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { unsavedChanges } from "../../../../../src/core";
import { plugin } from "../../../../../src/plugins/process-manager";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { useProcessSelectionOfAddress, type ProcessSelectionState } from "../../../../../src/plugins/process-manager/tree/useProcessSelection";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const page = "/process-manager/processes/process-manager/processes";
const saved = (id: string, created_at: string): Process => ({
	process_id: "t-1",
	process_name: "Aufnahme",
	process_value_id: id,
	current_step: 1,
	changed_at: created_at,
	created_at,
});
const newest = saved("p-new", "2026-10-12 14:03:00");
const older = saved("p-old", "2026-01-01 08:00:00");
const template: Process = { process_id: "t-1", process_name: "Aufnahme", current_step: 1, changed_at: "", created_at: "" };

const answers = {
	"/getPatientList": () => jsonAnswer([anna]),
	"/getProcessListById": (request: Request) => jsonAnswer(new URL(request.url).searchParams.get("param") === "template=true" ? [template] : [older, newest]),
};

async function renderSelection(location: string, backend: Record<string, FakeAnswer> = answers) {
	const seen: ProcessSelectionState[] = [];
	function Probe() {
		seen.push(useProcessSelectionOfAddress());
		return null;
	}
	const host = await renderWithPatient(<Probe />, { location, guard: true, answers: backend, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] });
	return { ...host, latest: () => seen.at(-1)! };
}
const where = () => screen.getByTestId(locationTestId).textContent;

describe("useProcessSelectionOfAddress", () => {
	afterEach(cleanup);

	it("chooses the newest process of the patient without process in the address", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}`);

		await waitFor(() => expect(latest().selection).toEqual({ status: "existing", process: newest }));
		expect(latest().processes).toEqual([newest, older]);
		expect(latest().processValueId).toBe("p-new");
		expect(latest().isNew).toBe(false);
	});

	it("chooses the process of the address", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old`);

		await waitFor(() => expect(latest().processValueId).toBe("p-old"));
	});

	it("is loading without a patient", async () => {
		const { latest } = await renderSelection(page);

		expect(latest().selection).toEqual({ status: "loading" });
	});

	it("select goes to the process with a new entry in the history and drops other view parameters", async () => {
		const { latest, router } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&form=f-1`);
		await waitFor(() => expect(latest().processes).toBeDefined());

		act(() => latest().select("p-old"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old`));
		expect(router!.state.historyAction).toBe("PUSH");
	});

	it("startNew sets processValue=new&processTemplate, gives the new process an id of its own, and keeps it over renderings", async () => {
		const { latest, router } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}`);
		await waitFor(() => expect(latest().processes).toBeDefined());

		act(() => latest().startNew("t-1"));

		await waitFor(() => expect(latest().selection).toEqual({ status: "new", template }));
		expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=new&processTemplate=t-1`);
		expect(router!.state.historyAction).toBe("PUSH");
		expect(latest().isNew).toBe(true);
		const id = latest().processValueId;
		expect(id).toMatch(/^[0-9a-f-]{36}$/);
		await act(async () => latest().retry());
		expect(latest().processValueId).toBe(id);
	});

	it("replaceWithSaved names the saved process by its id in place of the current entry", async () => {
		const { latest, router } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=new&processTemplate=t-1`);
		await waitFor(() => expect(latest().isNew).toBe(true));

		act(() => latest().replaceWithSaved("p-old"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old`));
		expect(router!.state.historyAction).toBe("REPLACE");
		expect(latest().isNew).toBe(false);
	});

	it("reads the chosen node from form in the address", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=f-2`);

		await waitFor(() => expect(latest().processValueId).toBe("p-old"));
		expect(latest().formKey).toBe("f-2");
	});

	it("selectForm keeps the process and sets form, with a new entry in the history", async () => {
		const { latest, router } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=f-1`);
		await waitFor(() => expect(latest().processValueId).toBe("p-old"));

		act(() => latest().selectForm("v-9"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=v-9`));
		expect(router!.state.historyAction).toBe("PUSH");
		expect(latest().formKey).toBe("v-9");
	});

	it("selectForm keeps a new process with its template and its id", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=new&processTemplate=t-1`);
		await waitFor(() => expect(latest().isNew).toBe(true));
		const id = latest().processValueId;

		act(() => latest().selectForm("f-2"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=new&processTemplate=t-1&form=f-2`));
		expect(latest().processValueId).toBe(id);
	});

	it("selectForm without a chosen process does nothing", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=p-gone`);
		await waitFor(() => expect(latest().selection.status).toBe("unknownProcess"));

		act(() => latest().selectForm("f-2"));

		expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-gone`);
	});

	it("replaceWithSaved keeps the chosen node", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=new&processTemplate=t-1&form=f-2`);
		await waitFor(() => expect(latest().isNew).toBe(true));

		act(() => latest().replaceWithSaved("p-old"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=f-2`));
	});

	it("replaceWithSaved names the given node when the address named none", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=new&processTemplate=t-1`);
		await waitFor(() => expect(latest().isNew).toBe(true));

		act(() => latest().replaceWithSaved("p-old", "f-1"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=f-1`));
	});

	it("pinForm names the node in the address in place of the current entry, without asking", async () => {
		const { latest, router } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old`);
		await waitFor(() => expect(latest().processValueId).toBe("p-old"));
		const unsaved = unsavedChanges.report({ scope: "query" });

		act(() => latest().pinForm("f-1"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=f-1`));
		expect(router!.state.historyAction).toBe("REPLACE");
		unsaved();
	});

	it("pinForm leaves an address alone that already names a node", async () => {
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=f-2`);
		await waitFor(() => expect(latest().processValueId).toBe("p-old"));

		act(() => latest().pinForm("f-1"));

		expect(where()).toBe(`${page}?piz=${anna.primary_hospital_id}&processValue=p-old&form=f-2`);
	});

	it("reports an error when the processes cannot be loaded, and loads them again on retry", async () => {
		let fail = true;
		const { latest } = await renderSelection(`${page}?piz=${anna.primary_hospital_id}`, {
			"/getPatientList": () => jsonAnswer([anna]),
			"/getProcessListById": () => (fail ? new Response(null, { status: 500 }) : jsonAnswer([newest])),
		});
		await waitFor(() => expect(latest().selection).toEqual({ status: "error", error: expect.objectContaining({ status: 500 }) }));

		fail = false;
		act(() => latest().retry());

		await waitFor(() => expect(latest().selection).toEqual({ status: "existing", process: newest }));
	});
});
