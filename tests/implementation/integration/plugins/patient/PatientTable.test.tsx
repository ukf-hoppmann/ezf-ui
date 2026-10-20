import { ThemeProvider } from "@mui/material";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { theme } from "../../../../../src/core/theme/theme";
import { PatientTable } from "../../../../../src/plugins/patient/PatientTable";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const berta = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", sex: "m" as const, primary_hospital_id: "00000002", date_of_birth: "1975-12-31" };
const answers = { "/getPatientList": jsonAnswer([anna, berta]), "/getTableRowCount": jsonAnswer(2) };

const renderTable = (options: { location?: string; lng?: string; patients?: unknown[] } = {}) =>
	renderWithPatient(
		<ThemeProvider theme={theme}>
			<PatientTable />
		</ThemeProvider>,
		{ answers: options.patients ? { ...answers, "/getPatientList": jsonAnswer(options.patients) } : answers, ...options },
	);
const table = () => screen.getByTestId(patientTestIds.patientTable);
/** Cells of a row, found by the stable attributes of the grid below the test id of the table (rule 7.4). */
const cell = (rowId: string, colId: string) => table().querySelector(`.ag-row[row-id="${rowId}"] [col-id="${colId}"]`) as HTMLElement | null;
const markedRows = () => [...table().querySelectorAll(".ag-row-selected")].map((row) => row.getAttribute("row-id"));

afterEach(cleanup);

describe("PatientTable", () => {
	it("shows the columns PIZ, first name, last name, date of birth, and sex", async () => {
		await renderTable({ lng: "de" });

		await waitFor(() => expect(cell("05687261", "last_name")?.textContent).toBe("Muster"));
		const headers = [...table().querySelectorAll(".ag-header-cell-text")].map((header) => header.textContent);
		expect(headers).toEqual(["PIZ", "Vorname", "Nachname", "Geburtsdatum", "Geschlecht"]);
	});

	it("shows the date in the language of the app and the sex as a word", async () => {
		await renderTable({ lng: "de" });

		await waitFor(() => expect(cell("05687261", "date_of_birth")?.textContent).toBe("2.1.1980"));
		expect(cell("05687261", "sex")?.textContent).toBe("weiblich");
		expect(cell("00000002", "sex")?.textContent).toBe("männlich");
		expect(cell("00000002", "date_of_birth")?.textContent).toBe("31.12.1975");
	});

	it("selects the patient of a clicked row: the address gets the PIZ, the row is marked", async () => {
		await renderTable({ location: "/patient/overview/patient/patients" });
		await waitFor(() => expect(cell("00000002", "last_name")).not.toBeNull());

		fireEvent.click(cell("00000002", "last_name")!);

		await waitFor(() => expect(screen.getByTestId(locationTestId).textContent).toBe("/patient/overview/patient/patients?piz=00000002"));
		expect(markedRows()).toEqual(["00000002"]);
	});

	it("marks the row of the patient who is already selected when the page opens", async () => {
		// The lookup of the current patient and the table use the same endpoint, so the stub holds one patient.
		await renderTable({ location: "/patient/overview/patient/patients?piz=05687261", patients: [anna] });

		await waitFor(() => expect(markedRows()).toEqual(["05687261"]));
	});

	it("asks the server for the page and for the number of patients of the table `patients`", async () => {
		const { requests } = await renderTable();
		await waitFor(() => expect(requests.length).toBeGreaterThanOrEqual(2));

		const paths = requests.map((request) => new URL(request.url).pathname);
		expect(paths).toContain("/getPatientList");
		expect(paths).toContain("/getTableRowCount");
	});
});
