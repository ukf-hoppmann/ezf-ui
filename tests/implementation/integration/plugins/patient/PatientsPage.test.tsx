import { ThemeProvider } from "@mui/material";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { coreTestIds } from "../../../../../src/core";
import { SubLayout } from "../../../../../src/core/navigation/SubLayout";
import { theme } from "../../../../../src/core/theme/theme";
import { patientTestIds } from "../../../../../src/plugins/patient";
import PatientsPage from "../../../../../src/plugins/patient/pages/PatientsPage";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const renderPage = (location = "/patient/overview/patient/patients") =>
	renderWithPatient(
		<ThemeProvider theme={theme}>
			<SubLayout header>
				<PatientsPage />
			</SubLayout>
		</ThemeProvider>,
		{ location, answers: { "/getPatientList": jsonAnswer([anna]), "/getTableRowCount": jsonAnswer(1) } },
	);
const header = () => within(screen.getByTestId(coreTestIds.pageHeader));

afterEach(cleanup);

describe("the page of the entry patients", () => {
	it("has the current patient and the search in its header", async () => {
		await renderPage();

		expect(header().getByTestId(patientTestIds.currentPatientField)).toBeTruthy();
		expect(header().getByTestId(patientTestIds.patientSearchField)).toBeTruthy();
	});

	it("selects the patient chosen in the search: the header shows them and the table marks their row", async () => {
		await renderPage();
		const field = header().getByTestId(patientTestIds.patientSearchField);

		fireEvent.focus(field);
		fireEvent.change(field, { target: { value: "Mus" } });
		fireEvent.click(await screen.findByTestId(patientTestIds.patientSearchOption("05687261")));

		await waitFor(() => expect(screen.getByTestId(locationTestId).textContent).toBe("/patient/overview/patient/patients?piz=05687261"));
		await waitFor(() => expect((header().getByTestId(patientTestIds.currentPatientField) as HTMLInputElement).value).toBe("Anna Muster (05687261)"));
		await waitFor(() => expect(screen.getByTestId(patientTestIds.patientTable).querySelector(".ag-row-selected")?.getAttribute("row-id")).toBe("05687261"));
	});
});
