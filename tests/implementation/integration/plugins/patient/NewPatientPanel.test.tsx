import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { modals } from "../../../../../src/core";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { NewPatientPanel } from "../../../../../src/plugins/patient/NewPatientPanel";
import type { PatientFormField } from "../../../../../src/plugins/patient/patientFormModel";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { persistRejection, renderWithPatient } from "../../../../helpers/patientHost";

// Each opened panel asks for one id; the test gives them numbers.
const ids = vi.hoisted(() => ({ next: 0 }));
vi.mock("uuid", () => ({ v4: () => `new-id-${++ids.next}` }));

const input = (name: PatientFormField) => screen.getByTestId(patientTestIds.formField(name)) as HTMLInputElement;
const type = (name: PatientFormField, value: string) => fireEvent.change(input(name), { target: { value } });
const save = () => fireEvent.click(screen.getByTestId(patientTestIds.formSave));
const fillValid = () => {
	type("first_name", "  Clara ");
	type("last_name", "Neu");
	type("date_of_birth", "1990-05-06");
	type("sex", "f");
	type("primary_hospital_id", "00000003");
};

async function renderPanel(persist: FakeAnswer = new Response(null), location = "/core/overview/patient/patients?edit=new") {
	const onSaved = vi.fn();
	const onCancel = vi.fn();
	const onDirtyChange = vi.fn();
	const host = await renderWithPatient(<NewPatientPanel onSaved={onSaved} onCancel={onCancel} onDirtyChange={onDirtyChange} />, { location, answers: { "/persistPatient": persist } });
	const posts = () => host.requests.filter((request) => new URL(request.url).pathname === "/persistPatient");
	return { ...host, onSaved, onCancel, onDirtyChange, posts };
}

beforeEach(() => {
	ids.next = 0;
});
afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("NewPatientPanel", () => {
	it("has the title “New patient” and an empty form, the sex included", async () => {
		await renderPanel();

		expect(screen.getByRole("heading", { name: "New patient" })).toBeTruthy();
		for (const name of ["first_name", "last_name", "date_of_birth", "sex", "primary_hospital_id"] as const) expect(input(name).value).toBe("");
	});

	it("works without a selected patient", async () => {
		const { onSaved, posts } = await renderPanel();

		fillValid();
		save();

		await waitFor(() => expect(onSaved).toHaveBeenCalledWith("00000003"));
		expect(posts()).toHaveLength(1);
	});

	it("does not save an invalid form: it shows the errors and sends nothing", async () => {
		const { posts, onSaved } = await renderPanel();

		save();

		expect((await screen.findByTestId(patientTestIds.formError("first_name"))).textContent).toBe("This field is required");
		expect(posts()).toHaveLength(0);
		expect(onSaved).not.toHaveBeenCalled();
	});

	it("posts a new patient: `is_new: true`, the id from uuid, trimmed names, no identifiers", async () => {
		const { posts, onSaved } = await renderPanel();

		fillValid();
		save();

		await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
		expect(await posts()[0]!.json()).toEqual({
			is_new: true,
			patient_core: { id: "new-id-1", first_name: "Clara", last_name: "Neu", date_of_birth: "1990-05-06", sex: "f", primary_hospital_id: "00000003", identifiers: [] },
		});
	});

	it("tells the user and keeps the entries when the backend does not accept the patient", async () => {
		const alert = vi.spyOn(modals, "alert").mockResolvedValue();
		const { onSaved, requests } = await renderPanel(persistRejection());

		fillValid();
		save();

		await waitFor(() =>
			expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", title: "The patient was not saved", message: "Failed to persist patient data" })),
		);
		expect(input("last_name").value).toBe("Neu");
		expect(requests.map((request) => new URL(request.url).pathname)).not.toContain("/isAuthenticated");
		expect(onSaved).not.toHaveBeenCalled();
		await waitFor(() => expect((screen.getByTestId(patientTestIds.formSave) as HTMLButtonElement).disabled).toBe(false));
	});

	it("tells the user and keeps the entries when the request fails", async () => {
		const alert = vi.spyOn(modals, "alert").mockResolvedValue();
		const { onSaved } = await renderPanel(new Response(null, { status: 500 }));

		fillValid();
		save();

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", message: "The patient could not be saved" })));
		expect(input("last_name").value).toBe("Neu");
		expect(onSaved).not.toHaveBeenCalled();
	});

	it("sends the same id again when saving is tried a second time", async () => {
		vi.spyOn(modals, "alert").mockResolvedValue();
		let answers = 0;
		const { posts, onSaved } = await renderPanel(() => (++answers === 1 ? persistRejection() : new Response(null)));

		fillValid();
		save();
		await waitFor(() => expect((screen.getByTestId(patientTestIds.formSave) as HTMLButtonElement).disabled).toBe(false));
		save();

		await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
		const sent = await Promise.all(posts().map(async (post) => (await post.json()).patient_core.id));
		expect(sent).toEqual(["new-id-1", "new-id-1"]);
		expect(ids.next).toBe(1);
	});

	it("asks for an id anew each time the panel is opened", async () => {
		const first = await renderPanel();
		first.unmount();

		await renderPanel();

		expect(ids.next).toBe(2);
	});

	it("tells whether it has entries, and cancels without sending anything", async () => {
		const { onDirtyChange, onCancel, posts } = await renderPanel();
		await waitFor(() => expect(onDirtyChange).toHaveBeenLastCalledWith(false));

		type("first_name", "C");
		await waitFor(() => expect(onDirtyChange).toHaveBeenLastCalledWith(true));
		fireEvent.click(screen.getByTestId(patientTestIds.formCancel));

		expect(onCancel).toHaveBeenCalledTimes(1);
		expect(posts()).toHaveLength(0);
	});

	it("is marked with its test id", async () => {
		await renderPanel();

		expect(screen.getByTestId(patientTestIds.newPatientPanel)).toBeTruthy();
	});
});
