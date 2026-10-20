import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CurrentPatientField, PatientSearchField, patientTestIds } from "../../../../../src/plugins/patient";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const berta = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", primary_hospital_id: "00000002" };
const input = () => screen.getByTestId(patientTestIds.patientSearchField) as HTMLInputElement;
/** Types like a user: the field has the focus (without it the field resets its text) and takes the whole text at once. */
const type = (text: string) => {
	fireEvent.focus(input());
	fireEvent.change(input(), { target: { value: text } });
};
const option = (piz: string) => screen.findByTestId(patientTestIds.patientSearchOption(piz));
const searches = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getPatientList");

afterEach(cleanup);

describe("PatientSearchField", () => {
	it("lists the hits for the typed text with name and PIZ", async () => {
		await renderWithPatient(<PatientSearchField />, { answers: { "/getPatientList": jsonAnswer([anna, berta]) } });

		type("Mus");

		expect((await option("05687261")).textContent).toBe("Anna Muster (05687261)");
		expect((await option("00000002")).textContent).toBe("Berta Beispiel (00000002)");
	});

	it("asks the backend only once for text typed in quick succession, and not for empty text", async () => {
		const { requests } = await renderWithPatient(<PatientSearchField />, { answers: { "/getPatientList": jsonAnswer([anna]) } });

		type("M");
		type("Mu");
		type("Mus");
		await option("05687261");
		type("");

		expect(searches(requests)).toHaveLength(1);
		await waitFor(() => expect(screen.queryByTestId(patientTestIds.patientSearchOption("05687261"))).toBeNull());
	});

	it("selects the chosen patient: the address gets the PIZ and the current patient shows them", async () => {
		await renderWithPatient(
			<>
				<PatientSearchField />
				<CurrentPatientField />
			</>,
			{ location: "/patient/overview/patient/patients", answers: { "/getPatientList": jsonAnswer([berta]) } },
		);
		type("Beisp");

		fireEvent.click(await option("00000002"));

		await waitFor(() => expect(screen.getByTestId(locationTestId).textContent).toBe("/patient/overview/patient/patients?piz=00000002"));
		await waitFor(() => expect((screen.getByTestId(patientTestIds.currentPatientField) as HTMLInputElement).value).toBe("Berta Beispiel (00000002)"));
	});

	it("says so when nothing was found", async () => {
		await renderWithPatient(<PatientSearchField />, { answers: { "/getPatientList": jsonAnswer([]) } });

		type("zzz");

		expect(await screen.findByText("No patient found")).toBeTruthy();
	});

	it("says so when the search fails", async () => {
		await renderWithPatient(<PatientSearchField />, { answers: { "/getPatientList": new Response(null, { status: 500 }) } });

		type("Mus");

		expect(await screen.findByText("The search failed")).toBeTruthy();
	});

	it("shows the texts in the language of the app", async () => {
		await renderWithPatient(<PatientSearchField />, { lng: "de", answers: { "/getPatientList": jsonAnswer([]) } });

		expect(screen.getByLabelText("Patient suchen")).toBeTruthy();
	});
});
