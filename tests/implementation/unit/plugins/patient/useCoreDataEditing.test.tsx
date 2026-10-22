import { act, cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { modals, unsavedChanges } from "../../../../../src/core";
import { useCoreDataEditing, type CoreDataEditing } from "../../../../../src/plugins/patient/useCoreDataEditing";
import { useCurrentPatient } from "../../../../../src/plugins/patient/useCurrentPatient";
import { usePatientActions, type PatientActions } from "../../../../../src/plugins/patient/usePatientActions";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const page = "/patient/overview/patient/patients";

/** Hands the editing state of each render to the test. */
async function renderEditing(location: string) {
	const seen: CoreDataEditing[] = [];
	let actions: PatientActions | undefined;
	let status: string | undefined;
	function Probe() {
		seen.push(useCoreDataEditing());
		actions = usePatientActions();
		status = useCurrentPatient().status;
		return null;
	}
	// With the guard of the core in place, as in the app: it asks before an address change.
	const host = await renderWithPatient(<Probe />, { location, guard: true, answers: { "/getPatientList": () => jsonAnswer([anna]) } });
	/** Waits until the patient of the address is known; whether an action loses entries depends on it. */
	const patientLoaded = () => waitFor(() => expect(status).toBe("found"));
	return { ...host, latest: () => seen.at(-1)!, actions: () => actions!, patientLoaded };
}
const where = () => screen.getByTestId(locationTestId).textContent;

describe("useCoreDataEditing: the mode", () => {
	afterEach(cleanup);

	it.each([
		["", "closed"],
		["?edit=1", "edit"],
		["?edit=new", "new"],
		["?edit=foo", "closed"],
		["?edit=", "closed"],
	])("reads %j as %s", async (search, mode) => {
		const { latest } = await renderEditing(`${page}${search}`);

		expect(latest().mode).toBe(mode);
	});
});

describe("useCoreDataEditing: opening the creation", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("sets edit=new and keeps the selected patient", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261`);

		act(() => latest().create());

		await waitFor(() => expect(where()).toBe(`${page}?piz=05687261&edit=new`));
	});

	it("works without a selected patient", async () => {
		const { latest } = await renderEditing(page);

		act(() => latest().create());

		await waitFor(() => expect(where()).toBe(`${page}?edit=new`));
	});

	it("does not ask when the form being edited has no changes", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=1`);
		const confirm = vi.spyOn(modals, "confirm");

		act(() => latest().create());

		await waitFor(() => expect(where()).toBe(`${page}?piz=05687261&edit=new`));
		expect(confirm).not.toHaveBeenCalled();
	});

	it("asks before it drops changes of the form being edited, and stays when the user says no", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=1`);
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		act(() => latest().setChanged(true));

		act(() => latest().create());

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(where()).toBe(`${page}?piz=05687261&edit=1`);
	});

	it("opens the creation when the user agrees to drop the changes", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=1`);
		vi.spyOn(modals, "confirm").mockResolvedValue(true);
		act(() => latest().setChanged(true));

		act(() => latest().create());

		await waitFor(() => expect(where()).toBe(`${page}?piz=05687261&edit=new`));
	});

	it("does nothing when the creation is open already, and does not ask", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);
		const confirm = vi.spyOn(modals, "confirm");
		act(() => latest().setChanged(true));

		act(() => latest().create());
		await new Promise((resolve) => setTimeout(resolve, 20));

		expect(where()).toBe(`${page}?piz=05687261&edit=new`);
		expect(confirm).not.toHaveBeenCalled();
	});
});

describe("useCoreDataEditing: leaving the creation", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("selects another patient and keeps the creation open, without asking even with entries", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);
		const confirm = vi.spyOn(modals, "confirm");
		act(() => latest().setChanged(true));

		act(() => latest().select("00000002"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=00000002&edit=new`));
		expect(confirm).not.toHaveBeenCalled();
	});

	it("asks before the edit button of a row drops entries, and says that it is about a new patient", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		act(() => latest().setChanged(true));

		act(() => latest().edit("00000002"));

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(confirm).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining("new patient") }));
		expect(where()).toBe(`${page}?piz=05687261&edit=new`);
	});

	it("opens the master data of the row when the user agrees", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);
		vi.spyOn(modals, "confirm").mockResolvedValue(true);
		act(() => latest().setChanged(true));

		act(() => latest().edit("00000002"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=00000002&edit=1`));
	});

	it("closes without a selected patient, and keeps the others out of the address", async () => {
		const { latest } = await renderEditing(`${page}?edit=new`);

		act(() => latest().close());

		await waitFor(() => expect(where()).toBe(page));
	});

	it("asks before closing with entries", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		act(() => latest().setChanged(true));

		act(() => latest().close());

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(where()).toBe(`${page}?piz=05687261&edit=new`);
	});

	it("goes on with the new PIZ after saving and closes", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);

		act(() => latest().saved("00000003"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=00000003`));
	});
});

describe("useCoreDataEditing: the core asks for what the page does not do itself", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("asks once before the patient field switches the patient, and leaves address and entries when the user says no", async () => {
		const { latest, actions } = await renderEditing(`${page}?piz=05687261&edit=1`);
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		act(() => latest().setChanged(true));

		act(() => actions().selectPatient("00000002"));

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(where()).toBe(`${page}?piz=05687261&edit=1`);
		expect(unsavedChanges.getSnapshot()).toHaveLength(1);
	});

	it("switches the patient through the field when the user agrees", async () => {
		const { latest, actions } = await renderEditing(`${page}?piz=05687261&edit=1`);
		vi.spyOn(modals, "confirm").mockResolvedValue(true);
		act(() => latest().setChanged(true));

		act(() => actions().selectPatient("00000002"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=00000002`));
	});

	it("asks once before the back button leaves the form with entries", async () => {
		const { latest, router } = await renderEditing(`${page}?piz=05687261`);
		await act(() => router!.navigate(`${page}?piz=05687261&edit=1`));
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		act(() => latest().setChanged(true));

		await act(() => router!.navigate(-1));

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(where()).toBe(`${page}?piz=05687261&edit=1`);
	});

	it("does not ask when the form has no changes", async () => {
		const { actions } = await renderEditing(`${page}?piz=05687261&edit=1`);
		const confirm = vi.spyOn(modals, "confirm");

		act(() => actions().selectPatient("00000002"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=00000002`));
		expect(confirm).not.toHaveBeenCalled();
	});

	it("does not ask when the edit button of the patient being edited is pressed", async () => {
		const { latest, patientLoaded } = await renderEditing(`${page}?piz=05687261&edit=1`);
		await patientLoaded();
		const confirm = vi.spyOn(modals, "confirm");
		act(() => latest().setChanged(true));

		act(() => latest().edit("05687261"));
		await new Promise((resolve) => setTimeout(resolve, 20));

		expect(where()).toBe(`${page}?piz=05687261&edit=1`);
		expect(confirm).not.toHaveBeenCalled();
	});

	it("does not ask after saving, although the form had changes", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=1`);
		const confirm = vi.spyOn(modals, "confirm");
		act(() => latest().setChanged(true));

		act(() => latest().saved("05687261"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=05687261`));
		expect(confirm).not.toHaveBeenCalled();
	});
});

describe("useCoreDataEditing: unsaved entries are reported to the core", () => {
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	const newPatientText = { message: { key: "patient:newPatient.discard.message" }, scope: "query" };
	const coreDataText = { message: { key: "patient:coreData.discard.message" }, scope: "query" };

	it("reports the creation with its text while it has entries, and not without", async () => {
		const { latest } = await renderEditing(`${page}?edit=new`);
		expect(unsavedChanges.getSnapshot()).toEqual([]);

		act(() => latest().setChanged(true));
		expect(unsavedChanges.getSnapshot()).toEqual([newPatientText]);

		act(() => latest().setChanged(false));
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("reports the master data with its own text", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=1`);

		act(() => latest().setChanged(true));

		expect(unsavedChanges.getSnapshot()).toEqual([coreDataText]);
	});

	it("reports nothing without an open form", async () => {
		const { latest } = await renderEditing(page);

		act(() => latest().setChanged(true));

		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("withdraws the report when the form is saved", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);
		act(() => latest().setChanged(true));

		act(() => latest().saved("00000003"));

		await waitFor(() => expect(unsavedChanges.getSnapshot()).toEqual([]));
	});

	it("withdraws the report when the form is closed", async () => {
		const { latest } = await renderEditing(`${page}?piz=05687261&edit=new`);
		vi.spyOn(modals, "confirm").mockResolvedValue(true);
		act(() => latest().setChanged(true));

		act(() => latest().close());

		await waitFor(() => expect(unsavedChanges.getSnapshot()).toEqual([]));
	});
});
