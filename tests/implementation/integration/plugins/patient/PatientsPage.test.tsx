import { ThemeProvider } from "@mui/material";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { coreTestIds, modals } from "../../../../../src/core";
import { SubLayout } from "../../../../../src/core/navigation/SubLayout";
import { theme } from "../../../../../src/core/theme/theme";
import { patientTestIds, type Patient } from "../../../../../src/plugins/patient";
import PatientsPage from "../../../../../src/plugins/patient/pages/PatientsPage";
import type { PatientFormField } from "../../../../../src/plugins/patient/patientFormModel";
import { filterConditions } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const berta: Patient = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", sex: "m", primary_hospital_id: "00000002", date_of_birth: "1975-12-31" };
const page = "/patient/overview/patient/patients";

/** The backend: the list holds what `patients` says; saving switches it to `afterSave`. */
function renderPage(options: { location?: string; patients?: Patient[]; afterSave?: Patient[]; persistAnswer?: Response } = {}) {
	const { location = page, patients = [anna, berta], afterSave, persistAnswer = new Response(null) } = options;
	let list = patients;
	return renderWithPatient(
		<ThemeProvider theme={theme}>
			<SubLayout header>
				<PatientsPage />
			</SubLayout>
		</ThemeProvider>,
		{
			location,
			answers: {
				// An exact PIZ (the lookup of the current patient) finds one patient; every other filter finds the whole list.
				"/getPatientList": (request) => {
					const exact = filterConditions(request).find((condition) => condition.expression.startsWith("equals+"));
					return jsonAnswer(exact ? list.filter((patient) => patient.primary_hospital_id === exact.expression.slice("equals+".length)) : list);
				},
				"/getTableRowCount": () => jsonAnswer(list.length),
				"/persistPatient": () => {
					if (persistAnswer.status === 200 && !persistAnswer.bodyUsed && afterSave) list = afterSave;
					return persistAnswer.clone();
				},
			},
		},
	);
}

const header = () => within(screen.getByTestId(coreTestIds.pageHeader));
const table = () => screen.getByTestId(patientTestIds.patientTable);
const cell = (rowId: string, colId: string) => table().querySelector(`.ag-row[row-id="${rowId}"] [col-id="${colId}"]`) as HTMLElement | null;
const location = () => screen.getByTestId(locationTestId).textContent;
const input = (name: PatientFormField) => screen.getByTestId(patientTestIds.formField(name)) as HTMLInputElement;
const panel = () => screen.queryByTestId(patientTestIds.coreDataPanel);
const waitForRows = () => waitFor(() => expect(cell("00000002", "last_name")).not.toBeNull());
const edit = async (piz: string) => fireEvent.click(await screen.findByTestId(patientTestIds.editButton(piz)));
const type = (name: PatientFormField, value: string) => fireEvent.change(input(name), { target: { value } });
const save = () => fireEvent.click(screen.getByTestId(patientTestIds.formSave));
const currentPatientText = () => (header().getByTestId(patientTestIds.currentPatientField) as HTMLInputElement).value;

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("the page of the entry patients: header and table", () => {
	it("has the current patient and the search in its header", async () => {
		await renderPage();

		expect(header().getByTestId(patientTestIds.currentPatientField)).toBeTruthy();
		expect(header().getByTestId(patientTestIds.patientSearchField)).toBeTruthy();
	});

	it("selects the patient chosen in the search: the header shows them and the table marks their row", async () => {
		await renderPage({ patients: [anna] });
		const field = header().getByTestId(patientTestIds.patientSearchField);

		fireEvent.focus(field);
		fireEvent.change(field, { target: { value: "Mus" } });
		fireEvent.click(await screen.findByTestId(patientTestIds.patientSearchOption("05687261")));

		await waitFor(() => expect(location()).toBe(`${page}?piz=05687261`));
		await waitFor(() => expect(currentPatientText()).toBe("Anna Muster (05687261)"));
		await waitFor(() => expect(table().querySelector(".ag-row-selected")?.getAttribute("row-id")).toBe("05687261"));
	});
});

describe("the page of the entry patients: opening the master data", () => {
	it("shows no master data form at first", async () => {
		await renderPage();
		await waitForRows();

		expect(panel()).toBeNull();
	});

	it("only selects the patient when a row is clicked: no form opens", async () => {
		await renderPage();
		await waitForRows();

		fireEvent.click(cell("00000002", "last_name")!);

		await waitFor(() => expect(location()).toBe(`${page}?piz=00000002`));
		expect(panel()).toBeNull();
	});

	it("has an edit button in each row", async () => {
		await renderPage();

		expect(await screen.findByTestId(patientTestIds.editButton("05687261"))).toBeTruthy();
		expect(screen.getByTestId(patientTestIds.editButton("00000002"))).toBeTruthy();
	});

	it("opens the form for the patient of the row when its edit button is clicked, and selects them", async () => {
		await renderPage();

		await edit("00000002");

		await waitFor(() => expect(location()).toBe(`${page}?piz=00000002&edit=1`));
		await waitFor(() => expect(input("last_name").value).toBe("Beispiel"));
		expect(input("first_name").value).toBe("Berta");
		expect(input("sex").value).toBe("m");
		expect(input("primary_hospital_id").value).toBe("00000002");
		expect(currentPatientText()).toBe("Berta Beispiel (00000002)");
	});

	it("opens the form straight from a link with ?piz= and ?edit=1", async () => {
		await renderPage({ location: `${page}?piz=05687261&edit=1`, patients: [anna] });

		await waitFor(() => expect(input("first_name").value).toBe("Anna"));
	});

	it("says that no patient is selected when the form is open without one", async () => {
		await renderPage({ location: `${page}?edit=1` });

		expect((await screen.findByTestId(patientTestIds.requirePatientMessage("none"))).textContent).toContain("No patient selected");
		expect(screen.queryByTestId(patientTestIds.form)).toBeNull();
	});

	it("keeps the form open when another row is clicked and nothing was typed: it shows the other patient", async () => {
		await renderPage({ location: `${page}?piz=05687261&edit=1` });
		await waitFor(() => expect(input("first_name").value).toBe("Anna"));
		await waitForRows();
		const confirm = vi.spyOn(modals, "confirm");

		fireEvent.click(cell("00000002", "last_name")!);

		await waitFor(() => expect(input("first_name").value).toBe("Berta"));
		expect(location()).toBe(`${page}?piz=00000002&edit=1`);
		expect(confirm).not.toHaveBeenCalled();
	});
});

describe("the page of the entry patients: saving", () => {
	const openAnna = async (options: Parameters<typeof renderPage>[0] = {}) => {
		await renderPage({ location: `${page}?piz=05687261&edit=1`, ...options });
		await waitFor(() => expect(input("first_name").value).toBe("Anna"));
	};

	it("sends the changed patient, closes the form, and shows the new data in the table and the header", async () => {
		const changed = { ...anna, first_name: "Anne", sex: "u" as const };
		await openAnna({ afterSave: [changed, berta] });
		await waitFor(() => expect(cell("05687261", "first_name")?.textContent).toBe("Anna"));

		type("first_name", "Anne");
		type("sex", "u");
		save();

		await waitFor(() => expect(panel()).toBeNull());
		expect(location()).toBe(`${page}?piz=05687261`);
		await waitFor(() => expect(cell("05687261", "first_name")?.textContent).toBe("Anne"));
		await waitFor(() => expect(currentPatientText()).toBe("Anne Muster (05687261)"));
	});

	it("posts the patient with its id and the typed values as an existing patient", async () => {
		const { requests } = await (async () => {
			const rendered = await renderPage({ location: `${page}?piz=05687261&edit=1` });
			await waitFor(() => expect(input("first_name").value).toBe("Anna"));
			return rendered;
		})();

		type("last_name", "  Neu ");
		save();

		await waitFor(() => expect(requests.some((request) => new URL(request.url).pathname === "/persistPatient")).toBe(true));
		const post = requests.find((request) => new URL(request.url).pathname === "/persistPatient")!;
		expect(await post.json()).toEqual({ is_new: false, patient_core: { ...anna, last_name: "Neu" } });
	});

	it("does not save an invalid form and keeps it open with its errors", async () => {
		const { requests } = await renderPage({ location: `${page}?piz=05687261&edit=1` });
		await waitFor(() => expect(input("first_name").value).toBe("Anna"));

		type("primary_hospital_id", "12");
		save();

		expect((await screen.findByTestId(patientTestIds.formError("primary_hospital_id"))).textContent).toBe("The PIZ has 8 digits");
		expect(requests.some((request) => new URL(request.url).pathname === "/persistPatient")).toBe(false);
	});

	it("goes on with the new PIZ when it was changed", async () => {
		const moved = { ...anna, primary_hospital_id: "11111111" };
		await openAnna({ afterSave: [moved, berta] });

		type("primary_hospital_id", "11111111");
		save();

		await waitFor(() => expect(location()).toBe(`${page}?piz=11111111`));
		await waitFor(() => expect(currentPatientText()).toBe("Anna Muster (11111111)"));
	});

	it("tells the user and keeps the typed values when the backend does not accept the patient", async () => {
		const alert = vi.spyOn(modals, "alert").mockResolvedValue();
		await openAnna({ persistAnswer: jsonAnswer({ userMessage: "The PIZ is already used", detailedMessage: "duplicate" }) });

		type("first_name", "Anne");
		save();

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", message: "The PIZ is already used" })));
		expect(input("first_name").value).toBe("Anne");
		expect(location()).toBe(`${page}?piz=05687261&edit=1`);
		await waitFor(() => expect((screen.getByTestId(patientTestIds.formSave) as HTMLButtonElement).disabled).toBe(false));
	});

	it("tells the user and keeps the typed values when the request fails", async () => {
		const alert = vi.spyOn(modals, "alert").mockResolvedValue();
		await openAnna({ persistAnswer: new Response(null, { status: 500 }) });

		type("first_name", "Anne");
		save();

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", title: "The patient could not be saved" })));
		expect(input("first_name").value).toBe("Anne");
	});
});

describe("the page of the entry patients: leaving the form with unsaved changes", () => {
	const openAnnaWithChange = async () => {
		await renderPage({ location: `${page}?piz=05687261&edit=1` });
		await waitFor(() => expect(input("first_name").value).toBe("Anna"));
		type("first_name", "Anne");
	};
	const clickBerta = async () => {
		await waitForRows();
		fireEvent.click(cell("00000002", "last_name")!);
	};

	it("closes the form without asking when nothing was changed", async () => {
		await renderPage({ location: `${page}?piz=05687261&edit=1` });
		await waitFor(() => expect(input("first_name").value).toBe("Anna"));
		const confirm = vi.spyOn(modals, "confirm");

		fireEvent.click(screen.getByTestId(patientTestIds.formCancel));

		await waitFor(() => expect(panel()).toBeNull());
		expect(location()).toBe(`${page}?piz=05687261`);
		expect(confirm).not.toHaveBeenCalled();
	});

	it("asks before cancelling typed changes, and stays when the user says no", async () => {
		await openAnnaWithChange();
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);

		fireEvent.click(screen.getByTestId(patientTestIds.formCancel));

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(confirm).toHaveBeenCalledWith(expect.objectContaining({ title: "Discard changes?" }));
		expect(panel()).not.toBeNull();
		expect(input("first_name").value).toBe("Anne");
	});

	it("drops the typed changes and closes the form when the user agrees", async () => {
		await openAnnaWithChange();
		vi.spyOn(modals, "confirm").mockResolvedValue(true);

		fireEvent.click(screen.getByTestId(patientTestIds.formCancel));

		await waitFor(() => expect(panel()).toBeNull());
		expect(location()).toBe(`${page}?piz=05687261`);
	});

	it("asks before another row is selected, and stays with the typed changes when the user says no", async () => {
		await openAnnaWithChange();
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);

		await clickBerta();

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(input("first_name").value).toBe("Anne");
		expect(location()).toBe(`${page}?piz=05687261&edit=1`);
	});

	it("shows the other patient when the user agrees to drop the changes", async () => {
		await openAnnaWithChange();
		vi.spyOn(modals, "confirm").mockResolvedValue(true);

		await clickBerta();

		await waitFor(() => expect(input("first_name").value).toBe("Berta"));
		expect(location()).toBe(`${page}?piz=00000002&edit=1`);
	});

	it("asks before the edit button of another row drops the typed changes", async () => {
		await openAnnaWithChange();
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);

		await edit("00000002");

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(input("first_name").value).toBe("Anne");
	});

	it("does not ask when the edit button of the patient being edited is clicked: nothing is lost", async () => {
		await openAnnaWithChange();
		const confirm = vi.spyOn(modals, "confirm");

		await edit("05687261");

		expect(confirm).not.toHaveBeenCalled();
		expect(input("first_name").value).toBe("Anne");
	});

	it("asks the browser before the page is left with typed changes, and not without", async () => {
		await openAnnaWithChange();
		const leave = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(leave);
		expect(leave.defaultPrevented).toBe(true);

		type("first_name", "Anna");
		const stay = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(stay);
		expect(stay.defaultPrevented).toBe(false);
	});
});
