import { ThemeProvider } from "@mui/material";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { coreTestIds } from "../../../../../src/core";
import { SubLayout } from "../../../../../src/core/navigation/SubLayout";
import { PluginIdProvider } from "../../../../../src/core/plugins/PluginIdProvider";
import { theme } from "../../../../../src/core/theme/theme";
import { plugin, processManagerTestIds } from "../../../../../src/plugins/process-manager";
import ProcessOverviewPage from "../../../../../src/plugins/process-manager/pages/ProcessOverviewPage";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { filterConditions, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";
import { field, option } from "../../../../helpers/processManagerForms";

const ids = processManagerTestIds;
const page = "/patient/overview/process-manager/process-overview";
const template: Process = { process_id: "t-1", process_name: "Aufnahme", current_step: 1, changed_at: "", created_at: "" };
const template2: Process = { process_id: "t-2", process_name: "Nachsorge", current_step: 1, changed_at: "", created_at: "" };
const berta = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", sex: "m", primary_hospital_id: "00000002", date_of_birth: "1975-12-31" };

const formHead = (form_id: string, form_position: number, form_label: string) => ({ form_id, form_name: form_id, form_label, form_position, active: true, created_at: "2026-10-01 08:00:00" });
const forms: Record<string, unknown> = {
	"f-a": {
		...formHead("f-a", 0, "Aufnahme"),
		form_fields: [
			field("fld-note", "str", { field_label: "Notiz", field_order: 0 }),
			field("fld-flag", "bool", { field_label: "Aufnahme erfolgt", field_order: 1 }),
			field("fld-kind", "enum", { field_label: "Art", field_order: 2, enum_options: [{ id: "o-1", option: "Typ 1", position: 0, active: true }] }),
			field("fld-req", "str", { field_label: "Pflicht", field_order: 3, field_options: [option("required_field")] }),
		],
	},
	"f-b": {
		...formHead("f-b", 1, "Verlauf"),
		form_fields: [
			field("fld-count", "integer", { field_label: "Anzahl", field_order: 0 }),
			field("fld-day", "date", { field_label: "Tag", field_order: 1 }),
			field("fld-sub", "form", { field_label: "Vorerkrankungen", field_order: 2, child_form_id: "f-child" }),
		],
	},
};
const rows = [
  { patient: anna, fieldsByForms: [{ fields: [{ field_id: "fld-note", field_value: "gut" }, { field_id: "fld-flag", field_value: true }, { field_id: "fld-kind", field_value: "o-1" }] }, { fields: [{ field_id: "fld-count", field_value: 3 }, { field_id: "fld-day", field_value: "2026-10-12" }] }] },
  { patient: berta, fieldsByForms: [{ fields: [{ field_id: "fld-note", field_value: "schlecht" }, { field_id: "fld-flag", field_value: false }] }] },
];

const param = (request: Request, name: string) => new URLSearchParams(new URL(request.url).searchParams.get("param") ?? "").get(name);
const backend = (override: Record<string, FakeAnswer> = {}): Record<string, FakeAnswer> => ({
	"/getProcessListById": () => jsonAnswer([template, template2]),
	"/getProcessById": (request) =>
		param(request, "pid") === "t-2"
			? jsonAnswer({ ...template2, forms: [formHead("f-b", 0, "Verlauf")] })
			: jsonAnswer({ ...template, forms: [formHead("f-b", 1, "Verlauf"), formHead("f-a", 0, "Aufnahme")] }),
	"/getPatientList": (request) => {
		const exact = filterConditions(request).find((condition) => condition.expression.startsWith("equals+"));
		return jsonAnswer(exact ? [anna, berta].filter((patient) => patient.primary_hospital_id === exact.expression.slice("equals+".length)) : [anna, berta]);
	},
	"/getFormById": (request) => jsonAnswer(forms[param(request, "fid")!]),
	"/getViewByProcessId": () => jsonAnswer(rows),
	"/getViewByProcessIdRowCount": () => jsonAnswer(rows.length),
	...override,
});

const renderPage = (options: { location?: string; lng?: string; answers?: Record<string, FakeAnswer>; features?: string[] } = {}) =>
	renderWithPatient(
		<ThemeProvider theme={theme}>
			<PluginIdProvider id="process-manager">
				<SubLayout header>
					<ProcessOverviewPage />
				</SubLayout>
			</PluginIdProvider>
		</ThemeProvider>,
		{ location: options.location ?? `${page}?template=t-1`, guard: true, answers: backend(options.answers), lng: options.lng, otherPlugins: [activePlugin("process-manager", plugin, options.features ?? ["process-overview", "processes"])] },
	);
const table = () => screen.findByTestId(ids.overviewTable);
/** Cells of a row, found by the stable attributes of the grid below the test id of the table (rule 7.4). */
const cell = async (rowId: string, colId: string) => (await table()).querySelector(`.ag-row[row-id="${rowId}"] [col-id="${colId}"]`) as HTMLElement | null;
const where = () => screen.getByTestId(locationTestId).textContent;

afterEach(cleanup);

describe("the page of the process overview", () => {
	it("shows a hint instead of the table while no template is chosen", async () => {
		await renderPage({ location: page });

		expect(await screen.findByTestId(ids.overviewNotice("noTemplate"))).toBeTruthy();
		expect(screen.queryByTestId(ids.overviewTable)).toBeNull();
	});

	it("shows the patient columns and a column for each field of the chosen template, forms by position, in the language of the app", async () => {
		await renderPage({ lng: "de" });

		await waitFor(async () => expect((await cell("05687261", "last_name"))?.textContent).toBe("Muster"));
		const headers = [...(await table()).querySelectorAll(".ag-header-cell-text")].map((header) => header.textContent);
		expect(headers).toEqual(["PIZ", "Vorname", "Nachname", "Geburtsdatum", "Geschlecht", "Notiz", "Aufnahme erfolgt", "Art", "Pflicht", "Anzahl", "Tag"]);
	});

	it("has no column for a subform field", async () => {
		await renderPage();

		await waitFor(async () => expect(await cell("05687261", "last_name")).not.toBeNull());
		expect((await table()).querySelector('[col-id="fld-sub"]')).toBeNull();
	});

	it("shows the values of the fields by type: text, yes/no, the text of a choice, a number, a date", async () => {
		await renderPage({ lng: "de" });

		await waitFor(async () => expect((await cell("05687261", "fld-note"))?.textContent).toBe("gut"));
		expect((await cell("05687261", "fld-flag"))?.textContent).toBe("Ja");
		expect((await cell("00000002", "fld-flag"))?.textContent).toBe("Nein");
		expect((await cell("05687261", "fld-kind"))?.textContent).toBe("Typ 1");
		expect((await cell("05687261", "fld-count"))?.textContent).toBe("3");
		expect((await cell("05687261", "fld-day"))?.textContent).toBe("12.10.2026");
		expect((await cell("05687261", "date_of_birth"))?.textContent).toBe("2.1.1980");
		expect((await cell("00000002", "sex"))?.textContent).toBe("männlich");
	});

	it("asks the backend for the rows and the count of the table patients with the fixed parameter pid", async () => {
		const { requests } = await renderPage();
		await waitFor(() => expect(requests.filter((request) => new URL(request.url).pathname.startsWith("/getViewByProcessId")).length).toBeGreaterThanOrEqual(2));

		const query = (path: string) => new URL(requests.find((request) => new URL(request.url).pathname === path)!.url).searchParams.get("query")!;
		expect(query("/getViewByProcessId").startsWith("table=patients&pid=t-1&filter=")).toBe(true);
		expect(query("/getViewByProcessIdRowCount").startsWith("table=patients&pid=t-1&filter=")).toBe(true);
	});

	it("addresses a field column by the id of the field, with the type of the field as table, and a patient column by its name", async () => {
		const { requests } = await renderPage();
		const rowRequests = () => requests.filter((request) => new URL(request.url).pathname === "/getViewByProcessId");
		const sortingOf = (request: Request) => {
			const filter = new URL(request.url).searchParams.get("query")!.split("&filter=")[1]!;
			return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(filter), (c) => c.charCodeAt(0)))).tablefilterquery.properties.sorting;
		};
		await waitFor(async () => expect(await cell("05687261", "fld-note")).not.toBeNull());

		fireEvent.click((await table()).querySelector('.ag-header-cell[col-id="fld-note"] .ag-header-cell-label')!);
		await waitFor(() => expect(sortingOf(rowRequests().at(-1)!)).toEqual({ type: "id", column: "fld-note", order: "asc" }));
		fireEvent.click((await table()).querySelector('.ag-header-cell[col-id="last_name"] .ag-header-cell-label')!);

		await waitFor(() => expect(sortingOf(rowRequests().at(-1)!)).toEqual({ type: "name", column: "last_name", order: "asc" }));
	});

	it("puts the chosen template into the address when the template picker is used", async () => {
		await renderPage({ location: page });
		await screen.findByTestId(ids.overviewNotice("noTemplate"));

		fireEvent.click(await screen.findByTestId(ids.templatePickerButton));
		fireEvent.click(await screen.findByTestId(ids.templatePickerOption("t-1")));

		await waitFor(() => expect(where()).toBe(`${page}?template=t-1`));
		expect(await table()).toBeTruthy();
	});

	it("tells the user when the template of the address does not exist", async () => {
		await renderPage({ location: `${page}?template=t-gone` });

		expect(await screen.findByTestId(ids.overviewNotice("unknownTemplate"))).toBeTruthy();
		expect(screen.queryByTestId(ids.overviewTable)).toBeNull();
	});

	it("shows an error with a retry when the forms of the template cannot be loaded, and loads them again", async () => {
		let fail = true;
		await renderPage({ answers: { "/getProcessById": () => (fail ? new Response(null, { status: 500 }) : jsonAnswer({ ...template, forms: [formHead("f-a", 0, "Aufnahme")] })) } });
		fireEvent.click(await screen.findByTestId(ids.overviewRetryButton));
		expect(screen.queryByTestId(ids.overviewTable)).toBeNull();

		fail = false;
		fireEvent.click(await screen.findByTestId(ids.overviewRetryButton));

		expect(await table()).toBeTruthy();
	});

	it("is the page of the header, with the template picker in the header area", async () => {
		await renderPage();

		expect(await screen.findByTestId(coreTestIds.pageHeader)).toBeTruthy();
		expect(screen.getByTestId(ids.templatePickerButton)).toBeTruthy();
	});
});

describe("hiding the forms of the overview", () => {
	const chip = (formId: string) => screen.findByTestId(ids.overviewFormChip(formId));
	const shown = async (formId: string) => (await chip(formId)).getAttribute("aria-pressed") === "true";
	const hasColumn = async (colId: string) => (await table()).querySelector(`.ag-header-cell[col-id="${colId}"]`) !== null;
	const menuButton = () => screen.findByTestId(ids.overviewFormsMenuButton);
	const openMenu = async () => fireEvent.click(await menuButton());

	describe("variant A, the chips", () => {
		it("offers a chip for each form of the template in the header, all shown, labelled with the form", async () => {
			await renderPage();

			expect([await shown("f-a"), await shown("f-b")]).toEqual([true, true]);
			expect([(await chip("f-a")).textContent, (await chip("f-b")).textContent]).toEqual(["Aufnahme", "Verlauf"]);
		});

		it("takes the columns of a form away when its chip is turned off, and brings them back when it is turned on", async () => {
			await renderPage();
			await waitFor(async () => expect(await hasColumn("fld-count")).toBe(true));

			fireEvent.click(await chip("f-b"));

			await waitFor(async () => expect(await hasColumn("fld-count")).toBe(false));
			expect(await shown("f-b")).toBe(false);
			expect(await hasColumn("fld-day")).toBe(false);
			expect(await hasColumn("fld-note")).toBe(true);
			expect(await hasColumn("last_name")).toBe(true);

			fireEvent.click(await chip("f-b"));

			await waitFor(async () => expect(await hasColumn("fld-count")).toBe(true));
			expect(await shown("f-b")).toBe(true);
		});

		it("shows all forms again after another template is chosen", async () => {
			await renderPage();
			fireEvent.click(await chip("f-b"));
			await waitFor(async () => expect(await shown("f-b")).toBe(false));

			fireEvent.click(screen.getByTestId(ids.templatePickerButton));
			fireEvent.click(await screen.findByTestId(ids.templatePickerOption("t-2")));

			await waitFor(() => expect(where()).toBe(`${page}?template=t-2`));
			await waitFor(async () => expect(await shown("f-b")).toBe(true));
		});

		it("has no chips while no template is chosen", async () => {
			await renderPage({ location: page });
			await screen.findByTestId(ids.overviewNotice("noTemplate"));

			expect(screen.queryByTestId(ids.overviewFormChip("f-a"))).toBeNull();
			expect(screen.queryByTestId(ids.overviewFormsMenuButton)).toBeNull();
		});
	});

	describe("variant B, the menu", () => {
		it("counts the forms that are shown on its button", async () => {
			await renderPage({ lng: "de" });

			expect((await menuButton()).textContent).toBe("Formulare · 2 von 2");
		});

		it("lists the forms with a check for each one that is shown, and hides a form when its entry is chosen", async () => {
			await renderPage({ lng: "de" });
			await waitFor(async () => expect(await hasColumn("fld-count")).toBe(true));
			await openMenu();

			const item = await screen.findByTestId(ids.overviewFormsMenuItem("f-b"));
			expect(item.textContent).toBe("Verlauf");
			expect(item.querySelector("input")!.checked).toBe(true);
			fireEvent.click(item);

			await waitFor(async () => expect(await hasColumn("fld-count")).toBe(false));
			expect((await menuButton()).textContent).toBe("Formulare · 1 von 2");
			expect(screen.getByTestId(ids.overviewFormsMenuItem("f-b")).querySelector("input")!.checked).toBe(false);
		});

		it("shows all forms again with „Alle anzeigen“, which is not offered while all are shown", async () => {
			await renderPage({ lng: "de" });
			await openMenu();
			expect(screen.getByTestId(ids.overviewFormsShowAll).getAttribute("aria-disabled")).toBe("true");
			fireEvent.click(await screen.findByTestId(ids.overviewFormsMenuItem("f-a")));
			fireEvent.click(screen.getByTestId(ids.overviewFormsMenuItem("f-b")));
			await waitFor(async () => expect(await hasColumn("fld-note")).toBe(false));
			expect((await menuButton()).textContent).toBe("Formulare · 0 von 2");

			fireEvent.click(screen.getByTestId(ids.overviewFormsShowAll));

			await waitFor(async () => expect(await hasColumn("fld-note")).toBe(true));
			expect(await hasColumn("fld-count")).toBe(true);
			expect((await menuButton()).textContent).toBe("Formulare · 2 von 2");
		});
	});

	it("keeps both variants in step: a form hidden with a chip is unchecked in the menu", async () => {
		await renderPage({ lng: "de" });

		fireEvent.click(await chip("f-a"));
		await waitFor(async () => expect((await menuButton()).textContent).toBe("Formulare · 1 von 2"));
		await openMenu();

		expect((await screen.findByTestId(ids.overviewFormsMenuItem("f-a"))).querySelector("input")!.checked).toBe(false);
	});

	it("shows the template button with an arrow and without the plus of a new process", async () => {
		await renderPage();

		const button = await screen.findByTestId(ids.templatePickerButton);
		expect(button.querySelector('[data-testid="AddCircleIcon"]')).toBeNull();
		expect(button.querySelector('[data-testid="ExpandMoreIcon"]')).not.toBeNull();
	});
});

describe("choosing a patient in the overview", () => {
	const rowCell = async (rowId: string) => (await cell(rowId, "last_name"))!;
	const markedRows = async () => [...(await table()).querySelectorAll(".ag-row-selected")].map((row) => row.getAttribute("row-id"));

	it("selects the patient of a clicked row: the address gets the PIZ and keeps the template, the row is marked", async () => {
		await renderPage();
		await waitFor(async () => expect(await cell("00000002", "last_name")).not.toBeNull());

		fireEvent.click(await rowCell("00000002"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=00000002&template=t-1`));
		await waitFor(async () => expect(await markedRows()).toEqual(["00000002"]));
		expect(await table()).toBeTruthy();
	});

	it("marks the row of the patient who is already selected when the page opens", async () => {
		await renderPage({ location: `${page}?piz=05687261&template=t-1` });

		await waitFor(async () => expect(await markedRows()).toEqual(["05687261"]));
	});

	it("opens the page Prozesse of the patient on a double click", async () => {
		await renderPage();
		await waitFor(async () => expect(await cell("00000002", "last_name")).not.toBeNull());

		fireEvent.doubleClick(await rowCell("00000002"));

		await waitFor(() => expect(where()).toBe("/patient/details/process-manager/processes?piz=00000002"));
	});

	it("treats a double click like a click when the feature processes is switched off", async () => {
		await renderPage({ features: ["process-overview"] });
		await waitFor(async () => expect(await cell("00000002", "last_name")).not.toBeNull());

		fireEvent.doubleClick(await rowCell("00000002"));

		await waitFor(() => expect(where()).toBe(`${page}?piz=00000002&template=t-1`));
	});
});
