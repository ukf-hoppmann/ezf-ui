import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PatientSearch, patientTestIds } from "../../../../../src/plugins/patient";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const berta = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", primary_hospital_id: "00000002" };
const list = (...patients: unknown[]) => ({ "/getPatientList": jsonAnswer(patients) });
const input = (testId: string = patientTestIds.patientSearch) => screen.getByTestId(testId) as HTMLInputElement;
/** Types like a user: the field has the focus and takes the whole text at once. */
const type = (text: string, testId?: string) => {
	fireEvent.focus(input(testId));
	fireEvent.change(input(testId), { target: { value: text } });
};
const option = (piz: string) => screen.findByTestId(patientTestIds.patientSearchOption(piz));
const searches = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getPatientList");

afterEach(cleanup);

describe("PatientSearch", () => {
	it("starts empty, with the label 'Patient search' as default", async () => {
		await renderWithPatient(<PatientSearch onPick={() => {}} />);

		expect(input().value).toBe("");
		expect(screen.getByLabelText("Patient search")).toBeTruthy();
	});

	it("takes its own label and its own test id; the hits carry the test id as prefix", async () => {
		await renderWithPatient(<PatientSearch onPick={() => {}} label="Choose" testId="host.search" />, { answers: list(anna) });

		type("Mus", "host.search");

		expect(screen.getByLabelText("Choose")).toBeTruthy();
		expect(await screen.findByTestId("host.search-option.05687261")).toBeTruthy();
	});

	it("lists the hits with name and PIZ", async () => {
		await renderWithPatient(<PatientSearch onPick={() => {}} />, { answers: list(anna, berta) });

		type("Mus");

		expect((await option("05687261")).textContent).toBe("Anna Muster (05687261)");
		expect((await option("00000002")).textContent).toBe("Berta Beispiel (00000002)");
	});

	it("reports the picked patient and sets no current patient", async () => {
		const onPick = vi.fn();
		await renderWithPatient(<PatientSearch onPick={onPick} />, { location: "/core/overview/patient/patients", answers: list(berta) });
		type("Beisp");

		fireEvent.click(await option("00000002"));

		expect(onPick).toHaveBeenCalledExactlyOnceWith(berta);
		expect(screen.getByTestId(locationTestId).textContent).toBe("/core/overview/patient/patients");
	});

	it("shows the idle text until something is typed, and again after leaving the field", async () => {
		await renderWithPatient(<PatientSearch onPick={() => {}} idleText="Anna Muster (05687261)" />);
		expect(input().value).toBe("Anna Muster (05687261)");

		type("Mus");
		expect(input().value).toBe("Mus");
		fireEvent.blur(input());

		await waitFor(() => expect(input().value).toBe("Anna Muster (05687261)"));
	});

	it("asks the backend only once for text typed in quick succession, and not for empty text", async () => {
		const { requests } = await renderWithPatient(<PatientSearch onPick={() => {}} />, { answers: list(anna) });

		type("M");
		type("Mu");
		type("Mus");
		await option("05687261");
		type("");

		expect(searches(requests)).toHaveLength(1);
		await waitFor(() => expect(screen.queryByTestId(patientTestIds.patientSearchOption("05687261"))).toBeNull());
	});

	it("says so while searching, when nothing was found, and when the search fails", async () => {
		await renderWithPatient(<PatientSearch onPick={() => {}} />, { answers: { "/getPatientList": () => new Promise<Response>(() => {}) } });
		type("Mus");
		expect(await screen.findByText("Searching …")).toBeTruthy();
		cleanup();

		await renderWithPatient(<PatientSearch onPick={() => {}} />, { answers: list() });
		type("zzz");
		expect(await screen.findByText("No patient found")).toBeTruthy();
		cleanup();

		await renderWithPatient(<PatientSearch onPick={() => {}} />, { answers: { "/getPatientList": new Response(null, { status: 500 }) } });
		type("Mus");
		expect(await screen.findByText("The search failed")).toBeTruthy();
	});

	it("can be disabled", async () => {
		await renderWithPatient(<PatientSearch onPick={() => {}} disabled />);

		expect(input().disabled).toBe(true);
	});
});
