import { ThemeProvider } from "@mui/material";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { theme } from "../../../../../src/core/theme/theme";
import { PatientTable } from "../../../../../src/plugins/patient/PatientTable";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";
import { logging } from "../../../../../src/core/logging/logging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { patientRowActionsSlot } from "../../../../../src/plugins/patient";
import type { ActivePlugin } from "../../../../../src/core/plugins/types";

const berta = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", sex: "m" as const, primary_hospital_id: "00000002", date_of_birth: "1975-12-31" };
const answers = { "/getPatientList": jsonAnswer([anna, berta]), "/getTableRowCount": jsonAnswer(2) };

const renderTable = (options: { location?: string; lng?: string; patients?: unknown[]; otherPlugins?: ActivePlugin[] } = {}) =>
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
	it("shows the action column and the columns PIZ, first name, last name, date of birth, and sex", async () => {
		await renderTable({ lng: "de" });

		await waitFor(() => expect(cell("05687261", "last_name")?.textContent).toBe("Muster"));
		const headers = [...table().querySelectorAll(".ag-header-cell-text")].map((header) => header.textContent);
		expect(headers).toEqual(["", "PIZ", "Vorname", "Nachname", "Geburtsdatum", "Geschlecht"]);
	});

	it("shows the date in the language of the app and the sex as a word", async () => {
		await renderTable({ lng: "de" });

		await waitFor(() => expect(cell("05687261", "date_of_birth")?.textContent).toBe("2.1.1980"));
		expect(cell("05687261", "sex")?.textContent).toBe("weiblich");
		expect(cell("00000002", "sex")?.textContent).toBe("männlich");
		expect(cell("00000002", "date_of_birth")?.textContent).toBe("31.12.1975");
	});

	it("selects the patient of a clicked row: the address gets the PIZ, the row is marked", async () => {
		await renderTable({ location: "/core/overview/patient/patients" });
		await waitFor(() => expect(cell("00000002", "last_name")).not.toBeNull());

		fireEvent.click(cell("00000002", "last_name")!);

		await waitFor(() => expect(screen.getByTestId(locationTestId).textContent).toBe("/core/overview/patient/patients?piz=00000002"));
		expect(markedRows()).toEqual(["00000002"]);
	});

	it("marks the row of the patient who is already selected when the page opens", async () => {
		// The lookup of the current patient and the table use the same endpoint, so the stub holds one patient.
		await renderTable({ location: "/core/overview/patient/patients?piz=05687261", patients: [anna] });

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

const icon = () => null;
const wardTexts = { de: { open: "Station öffnen" }, en: { open: "Open ward" }, fr: {} };
/** A plugin `ward` that contributes the given row actions (fields beyond the general ones as given). */
const ward = (...actions: Record<string, unknown>[]) =>
	activePlugin("ward", {
		i18n: wardTexts,
		actions: actions.map((action) => ({ slot: patientRowActionsSlot, title: "open", icon, ...action })) as never,
	});
const rowAction = (owner: string, name: string, piz: string) => screen.getByTestId(patientTestIds.rowAction(owner, name, piz));
/** Opens the menu behind the three dots of the row. */
const openMenu = (piz: string) => fireEvent.click(screen.getByTestId(patientTestIds.rowActionsMenu(piz)));
const where = () => screen.getByTestId(locationTestId).textContent;
const sink = new MemorySink("patient-table-actions");

describe("PatientTable: row actions", () => {
	beforeEach(() => logging.addSink(sink, { level: "debug" }));
	afterEach(() => {
		logging.removeSink(sink.name);
		sink.entries.length = 0;
	});

	it("has the pencil as an icon in each row and the other actions as items of a menu behind three dots, in a first column without header", async () => {
		await renderTable({ otherPlugins: [ward({ name: "open", target: { ownerId: "ward", name: "beds" } })] });
		await waitFor(() => expect(cell("05687261", "last_name")).not.toBeNull());

		for (const piz of ["05687261", "00000002"]) {
			expect(screen.getByTestId(patientTestIds.rowAction("patient", "edit", piz))).toBeTruthy();
			expect(screen.getByTestId(patientTestIds.rowActionsMenu(piz)).getAttribute("aria-label")).toBe("More actions");
			expect(screen.queryByTestId(patientTestIds.rowAction("ward", "open", piz))).toBeNull();
		}
		expect(screen.getByTestId(patientTestIds.rowAction("patient", "edit", "05687261")).getAttribute("href")).toBe("/core/overview?piz=05687261&edit=1");
		openMenu("05687261");
		expect(rowAction("ward", "open", "05687261").textContent).toContain("Open ward");
		expect(rowAction("ward", "open", "05687261").getAttribute("href")).toBe("/ward/beds?piz=05687261");
		const headers = [...table().querySelectorAll(".ag-header-cell")].map((header) => header.getAttribute("col-id"));
		expect(headers[0]).toBe("actions");
	});

	it("keeps the column as wide as the pencil and the three dots plus the cell padding, however many actions there are, and it cannot be resized", async () => {
		await renderTable({ otherPlugins: [ward({ name: "open" }, { name: "second" }, { name: "third" })] });
		await waitFor(() => expect(cell("05687261", "last_name")).not.toBeNull());

		const header = table().querySelector<HTMLElement>('.ag-header-cell[col-id="actions"]')!;
		// Two small icon buttons of 28 px each, 24 px padding on each side.
		expect(header.style.width).toBe("104px");
		expect(header.querySelector(".ag-header-cell-resize")?.classList.contains("ag-hidden")).toBe(true);
	});

	it("has no three dots when the pencil is the only action, and shows an action with `inline` as an icon of its own", async () => {
		await renderTable({ otherPlugins: [] });
		await waitFor(() => expect(cell("05687261", "last_name")).not.toBeNull());
		expect(screen.queryByTestId(patientTestIds.rowActionsMenu("05687261"))).toBeNull();
		cleanup();

		await renderTable({ otherPlugins: [ward({ name: "open", inline: true })] });
		await waitFor(() => expect(cell("05687261", "last_name")).not.toBeNull());
		expect(rowAction("ward", "open", "05687261")).toBeTruthy();
		expect(screen.queryByTestId(patientTestIds.rowActionsMenu("05687261"))).toBeNull();
	});

	it("marks the primary action in the menu with the hint to double click", async () => {
		await renderTable({ otherPlugins: [ward({ name: "plain" }, { name: "main", primary: true })] });
		await waitFor(() => expect(cell("05687261", "last_name")).not.toBeNull());

		openMenu("05687261");

		expect(rowAction("ward", "main", "05687261").textContent).toContain("Double click");
		expect(rowAction("ward", "plain", "05687261").textContent).not.toContain("Double click");
	});

	it("opens the target with the PIZ and the view parameters of the action when its menu item is clicked and closes the menu", async () => {
		await renderTable({ location: "/core/overview/patient/patients?x=1", otherPlugins: [ward({ name: "open", target: { ownerId: "ward", name: "beds" }, view: { tab: "a" } })] });
		await waitFor(() => expect(cell("00000002", "last_name")).not.toBeNull());

		openMenu("00000002");
		fireEvent.click(rowAction("ward", "open", "00000002"));

		await waitFor(() => expect(where()).toBe("/ward/beds?piz=00000002&tab=a"));
		await waitFor(() => expect(screen.queryByTestId(patientTestIds.rowAction("ward", "open", "00000002"))).toBeNull());
	});

	it("does not select the row when a menu item is clicked", async () => {
		await renderTable({ otherPlugins: [ward({ name: "open" })] });
		await waitFor(() => expect(cell("00000002", "last_name")).not.toBeNull());

		openMenu("00000002");
		fireEvent.click(rowAction("ward", "open", "00000002"));

		await waitFor(() => expect(where()).toBe("/core/overview?piz=00000002"));
		expect(sink.entries.filter((entry) => entry.level === "warn")).toEqual([]);
	});

	it("runs the first primary action on a double click", async () => {
		await renderTable({
			otherPlugins: [
				ward({ name: "plain", target: { ownerId: "ward", name: "plain" } }, { name: "first", target: { ownerId: "ward", name: "first" }, primary: true }, { name: "second", target: { ownerId: "ward", name: "second" }, primary: true }),
			],
		});
		await waitFor(() => expect(cell("00000002", "last_name")).not.toBeNull());

		fireEvent.doubleClick(cell("00000002", "last_name")!);

		await waitFor(() => expect(where()).toBe("/ward/first?piz=00000002"));
	});

	it("only selects on a double click when no action is primary (the edit action is not)", async () => {
		await renderTable({ otherPlugins: [ward({ name: "open", target: { ownerId: "ward", name: "beds" } })] });
		await waitFor(() => expect(cell("00000002", "last_name")).not.toBeNull());

		fireEvent.click(cell("00000002", "last_name")!);
		fireEvent.doubleClick(cell("00000002", "last_name")!);

		await waitFor(() => expect(where()).toBe("/core/overview?piz=00000002"));
	});

	it("ignores an invalid contribution and logs it", async () => {
		await renderTable({ otherPlugins: [ward({ name: "bad", primary: "yes" })] });
		await waitFor(() => expect(cell("05687261", "last_name")).not.toBeNull());

		expect(screen.queryByTestId(patientTestIds.rowAction("ward", "bad", "05687261"))).toBeNull();
		expect(screen.queryByTestId(patientTestIds.rowActionsMenu("05687261"))).toBeNull();
		expect(sink.entries.filter((entry) => entry.level === "warn").length).toBeGreaterThan(0);
	});
});
