import { ThemeProvider } from "@mui/material";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { coreTestIds, modals, unsavedChanges } from "../../../../../src/core";
import { SubLayout } from "../../../../../src/core/navigation/SubLayout";
import { theme } from "../../../../../src/core/theme/theme";
import { patientRowActionsSlot, patientTestIds, type Patient } from "../../../../../src/plugins/patient";
import PatientsPage from "../../../../../src/plugins/patient/pages/PatientsPage";
import type { PatientFormField } from "../../../../../src/plugins/patient/patientFormModel";
import type { ActivePlugin } from "../../../../../src/core/plugins/types";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { filterConditions } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const berta: Patient = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", sex: "m", primary_hospital_id: "00000002", date_of_birth: "1975-12-31" };
const page = "/core/overview/patient/patients";

/** The backend: the list holds what `patients` says; saving switches it to `afterSave`. */
function renderPage(options: { location?: string; patients?: Patient[]; afterSave?: Patient[]; persistAnswer?: Response; otherPlugins?: ActivePlugin[] } = {}) {
	const { location = page, patients = [anna, berta], afterSave, persistAnswer = new Response(null), otherPlugins } = options;
	let list = patients;
	return renderWithPatient(
		<ThemeProvider theme={theme}>
			<SubLayout header>
				<PatientsPage />
			</SubLayout>
		</ThemeProvider>,
		{
			location,
			otherPlugins,
			// The core asks before an address change that loses entries, as in the app.
			guard: true,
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
const edit = async (piz: string) => fireEvent.click(await screen.findByTestId(patientTestIds.rowAction("patient", "edit", piz)));
const type = (name: PatientFormField, value: string) => fireEvent.change(input(name), { target: { value } });
const save = () => fireEvent.click(screen.getByTestId(patientTestIds.formSave));
const currentPatientText = () => (header().getByTestId(patientTestIds.patientField) as HTMLInputElement).value;

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("the page of the entry patients: header and table", () => {
	it("has the patient field in its header", async () => {
		await renderPage();

		expect(header().getByTestId(patientTestIds.patientField)).toBeTruthy();
	});

	it("selects the patient chosen in the search: the header shows them and the table marks their row", async () => {
		await renderPage({ patients: [anna] });
		const field = header().getByTestId(patientTestIds.patientField);

		fireEvent.focus(field);
		fireEvent.change(field, { target: { value: "Mus" } });
		fireEvent.click(await screen.findByTestId(patientTestIds.patientFieldOption("05687261")));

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

		expect(await screen.findByTestId(patientTestIds.rowAction("patient", "edit", "05687261"))).toBeTruthy();
		expect(screen.getByTestId(patientTestIds.rowAction("patient", "edit", "00000002"))).toBeTruthy();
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

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", message: "The patient could not be saved" })));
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

	it("tells the core about typed changes, and no longer once they are undone", async () => {
		await openAnnaWithChange();
		expect(unsavedChanges.hasChanges()).toBe(true);

		type("first_name", "Anna");
		expect(unsavedChanges.hasChanges()).toBe(false);
	});
});

describe("the page of the entry patients: creating a patient", () => {
	const newPanel = () => screen.queryByTestId(patientTestIds.newPatientPanel);
	const newButton = () => header().getByTestId(patientTestIds.newPatientButton);
	const clara: Patient = { ...anna, id: "id-3", first_name: "Clara", last_name: "Neu", sex: "f", primary_hospital_id: "00000003", date_of_birth: "1990-05-06" };
	const fillValid = () => {
		type("first_name", "Clara");
		type("last_name", "Neu");
		type("date_of_birth", "1990-05-06");
		type("sex", "f");
		type("primary_hospital_id", "00000003");
	};
	const openNew = async (options: Parameters<typeof renderPage>[0] = {}) => {
		const rendered = await renderPage({ location: `${page}?piz=05687261`, ...options });
		await waitFor(() => expect(currentPatientText()).toBe("Anna Muster (05687261)"));
		fireEvent.click(newButton());
		await waitFor(() => expect(newPanel()).not.toBeNull());
		return rendered;
	};

	it("has the button “New patient” in the header, and no form at first", async () => {
		await renderPage();
		await waitForRows();

		expect(newButton().textContent).toBe("New patient");
		expect(newPanel()).toBeNull();
	});

	it("opens an empty form next to the table when the button is clicked, and keeps the selected patient", async () => {
		await openNew();

		expect(location()).toBe(`${page}?piz=05687261&edit=new`);
		expect(input("first_name").value).toBe("");
		expect(panel()).toBeNull();
		expect(currentPatientText()).toBe("Anna Muster (05687261)");
		await waitFor(() => expect(table().querySelector(".ag-row-selected")?.getAttribute("row-id")).toBe("05687261"));
	});

	it("opens the form straight from a link with ?edit=new, with no patient selected too", async () => {
		await renderPage({ location: `${page}?edit=new` });

		expect(await screen.findByTestId(patientTestIds.newPatientPanel)).toBeTruthy();
		expect(input("first_name").value).toBe("");
		expect(screen.queryByTestId(patientTestIds.requirePatientMessage("none"))).toBeNull();
	});

	it("keeps the form and the entries when a row is clicked, and shows the other patient, without asking", async () => {
		await openNew();
		const confirm = vi.spyOn(modals, "confirm");
		type("first_name", "Clara");
		await waitForRows();

		fireEvent.click(cell("00000002", "last_name")!);

		await waitFor(() => expect(location()).toBe(`${page}?piz=00000002&edit=new`));
		expect(input("first_name").value).toBe("Clara");
		await waitFor(() => expect(currentPatientText()).toBe("Berta Beispiel (00000002)"));
		expect(confirm).not.toHaveBeenCalled();
	});

	it("asks before the edit button of a row drops the entries, and stays when the user says no", async () => {
		await openNew();
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		type("first_name", "Clara");

		await edit("00000002");

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(newPanel()).not.toBeNull();
		expect(input("first_name").value).toBe("Clara");
	});

	it("shows the master data of the row instead of the form when the user agrees", async () => {
		await openNew();
		vi.spyOn(modals, "confirm").mockResolvedValue(true);
		type("first_name", "Clara");

		await edit("00000002");

		await waitFor(() => expect(location()).toBe(`${page}?piz=00000002&edit=1`));
		await waitFor(() => expect(input("first_name").value).toBe("Berta"));
		expect(newPanel()).toBeNull();
	});

	it("shows an empty form instead of the master data when the button is clicked, after asking if there are changes", async () => {
		await renderPage({ location: `${page}?piz=05687261&edit=1` });
		await waitFor(() => expect(input("first_name").value).toBe("Anna"));
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(true);
		type("first_name", "Anne");

		fireEvent.click(newButton());

		await waitFor(() => expect(newPanel()).not.toBeNull());
		expect(confirm).toHaveBeenCalledTimes(1);
		expect(input("first_name").value).toBe("");
		expect(location()).toBe(`${page}?piz=05687261&edit=new`);
	});

	it("closes the form on cancel and keeps the selected patient", async () => {
		await openNew();
		const confirm = vi.spyOn(modals, "confirm");

		fireEvent.click(screen.getByTestId(patientTestIds.formCancel));

		await waitFor(() => expect(newPanel()).toBeNull());
		expect(location()).toBe(`${page}?piz=05687261`);
		expect(currentPatientText()).toBe("Anna Muster (05687261)");
		expect(confirm).not.toHaveBeenCalled();
	});

	it("asks before cancelling with entries, and stays when the user says no", async () => {
		await openNew();
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		type("first_name", "Clara");

		fireEvent.click(screen.getByTestId(patientTestIds.formCancel));

		await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
		expect(confirm).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining("new patient") }));
		expect(newPanel()).not.toBeNull();
	});

	it("saves a new patient, closes the form, and makes them the current patient: header, address, and table", async () => {
		const { requests } = await openNew({ afterSave: [anna, berta, clara] });
		await waitFor(() => expect(cell("05687261", "first_name")?.textContent).toBe("Anna"));

		fillValid();
		save();

		await waitFor(() => expect(newPanel()).toBeNull());
		expect(location()).toBe(`${page}?piz=00000003`);
		await waitFor(() => expect(currentPatientText()).toBe("Clara Neu (00000003)"));
		await waitFor(() => expect(cell("00000003", "first_name")?.textContent).toBe("Clara"));
		const post = requests.find((request) => new URL(request.url).pathname === "/persistPatient")!;
		expect(await post.json()).toEqual({ is_new: true, patient_core: { ...clara, id: expect.any(String) } });
	});

	it("tells the user and keeps the entries when the backend does not accept the new patient", async () => {
		const alert = vi.spyOn(modals, "alert").mockResolvedValue();
		await openNew({ persistAnswer: jsonAnswer({ userMessage: "The PIZ is already used", detailedMessage: "duplicate" }) });

		fillValid();
		save();

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", message: "The PIZ is already used" })));
		expect(input("last_name").value).toBe("Neu");
		expect(location()).toBe(`${page}?piz=05687261&edit=new`);
	});

	it("tells the core about entries of the new patient, and not without", async () => {
		await openNew();
		expect(unsavedChanges.hasChanges()).toBe(false);

		type("first_name", "Clara");
		expect(unsavedChanges.hasChanges()).toBe(true);
	});
});

describe("the page of the entry patients: double click with unsaved master data", () => {
	it("asks exactly once when a double click would leave another patient's unsaved master data", async () => {
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(true);
		const ward = activePlugin("ward", {
			i18n: { de: {}, en: { open: "Open" }, fr: {} },
			actions: [{ slot: patientRowActionsSlot, name: "open", title: "open", icon: () => null, target: { ownerId: "ward", name: "beds" }, primary: true }] as never,
		});
		await renderPage({ location: `${page}?piz=05687261&edit=1`, otherPlugins: [ward] });
		await waitFor(() => expect(input("first_name").value).toBe("Anna"));
		type("first_name", "Changed");
		await waitForRows();

		const target = cell("00000002", "last_name")!;
		fireEvent.click(target);
		fireEvent.click(target);
		fireEvent.doubleClick(target);

		await waitFor(() => expect(location()).toBe("/ward/beds?piz=00000002"));
		expect(confirm).toHaveBeenCalledTimes(1);
	});
});
