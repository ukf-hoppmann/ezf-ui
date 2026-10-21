import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { useSearchParams } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { PatientField, patientTestIds } from "../../../../../src/plugins/patient";
import { filterConditions } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const berta = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", primary_hospital_id: "00000002" };
const list = (...patients: unknown[]) => ({ "/getPatientList": jsonAnswer(patients) });
const input = () => screen.getByTestId(patientTestIds.patientField) as HTMLInputElement;
const shown = () => input().value;
/** Types like a user: the field has the focus and takes the whole text at once. */
const type = (text: string) => {
	fireEvent.focus(input());
	fireEvent.change(input(), { target: { value: text } });
};
const option = (piz: string) => screen.findByTestId(patientTestIds.patientFieldOption(piz));
const searches = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getPatientList");

/** Stands for the patient table: it changes the patient in the address. */
function ChangePatient({ piz }: { piz: string }) {
	const [, setSearchParams] = useSearchParams();
	return <button onClick={() => setSearchParams({ piz })}>change</button>;
}

afterEach(cleanup);

describe("PatientField: display", () => {
	it("is empty while no patient is selected, and says what it is", async () => {
		await renderWithPatient(<PatientField />);

		expect(shown()).toBe("");
		expect(screen.getByLabelText("Patient")).toBeTruthy();
	});

	it("shows the name and the PIZ of the current patient", async () => {
		await renderWithPatient(<PatientField />, { location: "/patient/overview?piz=05687261", answers: list(anna) });

		await waitFor(() => expect(shown()).toBe("Anna Muster (05687261)"));
	});

	it("shows a loading text while the patient loads", async () => {
		await renderWithPatient(<PatientField />, { location: "/patient/overview?piz=1", answers: { "/getPatientList": () => new Promise<Response>(() => {}) } });

		expect(shown()).toBe("Loading patient …");
	});

	it("says that the patient was not found", async () => {
		await renderWithPatient(<PatientField />, { location: "/patient/overview?piz=1", answers: list() });

		await waitFor(() => expect(shown()).toBe("Patient not found"));
	});

	it.each([
		["the backend fails", { "/getPatientList": new Response(null, { status: 404 }) }],
		["several patients share the PIZ", list(anna, { ...anna, id: "id-2" })],
	])("says that the patient could not be loaded when %s", async (_name, answers) => {
		await renderWithPatient(<PatientField />, { location: "/patient/overview?piz=05687261", answers });

		await waitFor(() => expect(shown()).toBe("The patient could not be loaded"));
	});

	it("shows the texts in the language of the app", async () => {
		await renderWithPatient(<PatientField />, { lng: "de", location: "/patient/overview?piz=1", answers: list() });

		await waitFor(() => expect(shown()).toBe("Patient nicht gefunden"));
		expect(screen.getByLabelText("Patient")).toBeTruthy();
	});

	it("follows a change of the patient in the address", async () => {
		const byPiz = (request: Request) => {
			const piz = filterConditions(request)[0]?.expression.replace("equals+", "");
			return jsonAnswer([anna, berta].filter((patient) => patient.primary_hospital_id === piz));
		};
		await renderWithPatient(
			<>
				<PatientField />
				<ChangePatient piz="00000002" />
			</>,
			{ location: "/patient/overview?piz=05687261", answers: { "/getPatientList": byPiz } },
		);
		await waitFor(() => expect(shown()).toBe("Anna Muster (05687261)"));

		fireEvent.click(screen.getByText("change"));

		await waitFor(() => expect(shown()).toBe("Berta Beispiel (00000002)"));
	});

	it("is disabled when only the display is wanted", async () => {
		await renderWithPatient(<PatientField disabled />, { location: "/patient/overview?piz=05687261", answers: list(anna) });

		await waitFor(() => expect(shown()).toBe("Anna Muster (05687261)"));
		expect(input().disabled).toBe(true);
	});

	it("can be edited when not disabled", async () => {
		await renderWithPatient(<PatientField />);

		expect(input().disabled).toBe(false);
		expect(input().readOnly).toBe(false);
	});
});

describe("PatientField: search", () => {
	it("lists the hits for the typed text with name and PIZ", async () => {
		await renderWithPatient(<PatientField />, { answers: list(anna, berta) });

		type("Mus");

		expect((await option("05687261")).textContent).toBe("Anna Muster (05687261)");
		expect((await option("00000002")).textContent).toBe("Berta Beispiel (00000002)");
	});

	it("shows the typed text instead of the current patient, and the patient again after leaving the field", async () => {
		await renderWithPatient(<PatientField />, { location: "/patient/overview?piz=05687261", answers: list(anna) });
		await waitFor(() => expect(shown()).toBe("Anna Muster (05687261)"));

		type("Mus");
		expect(shown()).toBe("Mus");
		fireEvent.blur(input());

		await waitFor(() => expect(shown()).toBe("Anna Muster (05687261)"));
	});

	it("asks the backend only once for text typed in quick succession, and not for empty text", async () => {
		const { requests } = await renderWithPatient(<PatientField />, { answers: list(anna) });

		type("M");
		type("Mu");
		type("Mus");
		await option("05687261");
		type("");

		expect(searches(requests)).toHaveLength(1);
		await waitFor(() => expect(screen.queryByTestId(patientTestIds.patientFieldOption("05687261"))).toBeNull());
	});

	it("selects the chosen patient: the address gets the PIZ and the field shows them", async () => {
		await renderWithPatient(<PatientField />, { location: "/patient/overview/patient/patients", answers: list(berta) });
		type("Beisp");

		fireEvent.click(await option("00000002"));

		await waitFor(() => expect(screen.getByTestId(locationTestId).textContent).toBe("/patient/overview/patient/patients?piz=00000002"));
		await waitFor(() => expect(shown()).toBe("Berta Beispiel (00000002)"));
	});

	it("says so when nothing was found", async () => {
		await renderWithPatient(<PatientField />, { answers: list() });

		type("zzz");

		expect(await screen.findByText("No patient found")).toBeTruthy();
	});

	it("says so when the search fails", async () => {
		await renderWithPatient(<PatientField />, { answers: { "/getPatientList": new Response(null, { status: 500 }) } });

		type("Mus");

		expect(await screen.findByText("The search failed")).toBeTruthy();
	});
});
