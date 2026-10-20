import { cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { RequirePatient } from "../../../../../src/plugins/patient/RequirePatient";
import { anna, jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";

const content = () => <span data-testid="content">Inhalt</span>;
const message = (status: Parameters<typeof patientTestIds.requirePatientMessage>[0]) => screen.getByTestId(patientTestIds.requirePatientMessage(status));
const list = (...patients: unknown[]) => ({ "/getPatientList": jsonAnswer(patients) });

describe("RequirePatient", () => {
	afterEach(cleanup);

	it("shows the content only for a found patient", async () => {
		await renderWithPatient(<RequirePatient>{content()}</RequirePatient>, { location: "/patient/overview?piz=05687261", answers: list(anna) });

		await waitFor(() => expect(screen.getByTestId("content")).toBeTruthy());
		expect(screen.queryByTestId(patientTestIds.requirePatientMessage("loading"))).toBeNull();
	});

	it("shows a loading indicator and no content while the patient loads", async () => {
		await renderWithPatient(<RequirePatient>{content()}</RequirePatient>, { location: "/patient/overview?piz=1", answers: { "/getPatientList": () => new Promise<Response>(() => {}) } });

		expect(message("loading").textContent).toContain("Loading patient");
		expect(screen.queryByTestId("content")).toBeNull();
	});

	it("tells that no patient is selected, with a hint to the search", async () => {
		await renderWithPatient(<RequirePatient>{content()}</RequirePatient>);

		expect(message("none").textContent).toBe("No patient selectedSelect a patient using the search.");
		expect(screen.queryByTestId("content")).toBeNull();
	});

	it("tells that the patient was not found", async () => {
		await renderWithPatient(<RequirePatient>{content()}</RequirePatient>, { location: "/patient/overview?piz=1", answers: list() });

		await waitFor(() => expect(message("notFound").textContent).toBe("Patient not found"));
		expect(screen.queryByTestId("content")).toBeNull();
	});

	it.each([
		["the backend fails", { "/getPatientList": new Response(null, { status: 404 }) }],
		["several patients share the PIZ", list(anna, { ...anna, id: "id-2" })],
	])("tells that the patient could not be loaded when %s", async (_name, answers) => {
		await renderWithPatient(<RequirePatient>{content()}</RequirePatient>, { location: "/patient/overview?piz=05687261", answers });

		await waitFor(() => expect(message("error").textContent).toBe("The patient could not be loaded"));
		expect(screen.queryByTestId("content")).toBeNull();
	});

	it.each([
		["de", "Kein Patient gewählt"],
		["en", "No patient selected"],
		["fr", "Aucun patient sélectionné"],
	])("shows the texts in %s", async (lng, title) => {
		await renderWithPatient(<RequirePatient>{content()}</RequirePatient>, { lng });

		expect(message("none").textContent).toContain(title);
	});
});
