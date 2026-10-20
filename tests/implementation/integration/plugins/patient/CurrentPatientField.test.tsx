import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CurrentPatientField, patientTestIds } from "../../../../../src/plugins/patient";
import { anna, jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";

const list = (...patients: unknown[]) => ({ "/getPatientList": jsonAnswer(patients) });
const shown = () => (screen.getByTestId(patientTestIds.currentPatientField) as HTMLInputElement).value;

afterEach(cleanup);

describe("CurrentPatientField", () => {
	it("is empty while no patient is selected, and says what it is", async () => {
		await renderWithPatient(<CurrentPatientField />);

		expect(shown()).toBe("");
		expect(screen.getByLabelText("Current patient")).toBeTruthy();
	});

	it("shows the name and the PIZ of the current patient", async () => {
		await renderWithPatient(<CurrentPatientField />, { location: "/patient/overview?piz=05687261", answers: list(anna) });

		await waitFor(() => expect(shown()).toBe("Anna Muster (05687261)"));
	});

	it("shows a loading text while the patient loads", async () => {
		await renderWithPatient(<CurrentPatientField />, { location: "/patient/overview?piz=1", answers: { "/getPatientList": () => new Promise<Response>(() => {}) } });

		expect(shown()).toBe("Loading patient …");
	});

	it("says that the patient was not found", async () => {
		await renderWithPatient(<CurrentPatientField />, { location: "/patient/overview?piz=1", answers: list() });

		await waitFor(() => expect(shown()).toBe("Patient not found"));
	});

	it.each([
		["the backend fails", { "/getPatientList": new Response(null, { status: 404 }) }],
		["several patients share the PIZ", list(anna, { ...anna, id: "id-2" })],
	])("says that the patient could not be loaded when %s", async (_name, answers) => {
		await renderWithPatient(<CurrentPatientField />, { location: "/patient/overview?piz=05687261", answers });

		await waitFor(() => expect(shown()).toBe("The patient could not be loaded"));
	});

	it("shows the texts in the language of the app", async () => {
		await renderWithPatient(<CurrentPatientField />, { lng: "de", location: "/patient/overview?piz=1", answers: list() });

		await waitFor(() => expect(shown()).toBe("Patient nicht gefunden"));
		expect(screen.getByLabelText("Aktueller Patient")).toBeTruthy();
	});

	it("cannot be edited", async () => {
		await renderWithPatient(<CurrentPatientField />);

		expect((screen.getByTestId(patientTestIds.currentPatientField) as HTMLInputElement).readOnly).toBe(true);
	});
});
