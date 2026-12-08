import { ThemeProvider } from "@mui/material";
import { cleanup, render, waitFor } from "@testing-library/react";
import { createInstance } from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { theme } from "../../../../src/core/theme/theme";
import { createStandardAdapter, DataTable, type TableColumn } from "../../../../src/shared";

type Patient = { primary_hospital_id: string; last_name: string };

const columns: TableColumn<Patient>[] = [
	{ id: "primary_hospital_id", header: "PIZ", type: "text" },
	{ id: "last_name", header: "Nachname", type: "text" },
];

function decode(query: string) {
	const bytes = Uint8Array.from(atob(query.split("&")[1].replace("filter=", "")), (c) => c.charCodeAt(0));
	return JSON.parse(new TextDecoder().decode(bytes)).tablefilterquery.properties;
}

afterEach(cleanup);

/** The public API of `src/shared` as TASK-048 uses it, and the adapter alone as TASK-047 and TASK-049 use it. */
describe("src/shared table", () => {
	it("loads the first page through the facade and translates the request for the backend", async () => {
		const i18n = createInstance();
		await i18n.use(initReactI18next).init({ lng: "de", resources: { de: { translation: {} } } });
		const load = vi.fn().mockResolvedValue({ rows: [{ primary_hospital_id: "05687261", last_name: "Müller" }], total: 1 });

		const { container } = render(
			<I18nextProvider i18n={i18n}>
				<ThemeProvider theme={theme}>
					<DataTable<Patient> table="patients" columns={columns} load={load} testId="test.patients" />
				</ThemeProvider>
			</I18nextProvider>,
		);

		await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
		const [query] = load.mock.calls[0];
		expect(decode(query.rows).endrow.maximum).toBe(100);
		expect(decode(query.count).startrow).toBeNull();
		await waitFor(() => expect(container.textContent).toContain("Nachname"));
	});

	it("marks the row with the given id once it is loaded, and moves the mark when the id changes", async () => {
		const i18n = createInstance();
		await i18n.use(initReactI18next).init({ lng: "de", resources: { de: { translation: {} } } });
		const rows = [
			{ primary_hospital_id: "1", last_name: "Müller" },
			{ primary_hospital_id: "2", last_name: "Meier" },
		];
		const load = vi.fn().mockResolvedValue({ rows, total: 2 });
		const ui = (selectedRowId: string | undefined) => (
			<I18nextProvider i18n={i18n}>
				<ThemeProvider theme={theme}>
					<DataTable<Patient>
						table="patients"
						columns={columns}
						load={load}
						getRowId={(row) => row.primary_hospital_id}
						selectedRowId={selectedRowId}
						testId="test.patients"
					/>
				</ThemeProvider>
			</I18nextProvider>
		);
		const marked = (container: HTMLElement) => [...container.querySelectorAll(".ag-row-selected")].map((row) => row.getAttribute("row-id"));

		const { container, rerender } = render(ui("2"));
		await waitFor(() => expect(marked(container)).toEqual(["2"]));

		rerender(ui("1"));
		await waitFor(() => expect(marked(container)).toEqual(["1"]));

		rerender(ui(undefined));
		await waitFor(() => expect(marked(container)).toEqual([]));
	});

	it("greys out the rows the owner calls muted: their cells get the disabled text colour of the theme, the others keep theirs", async () => {
		const i18n = createInstance();
		await i18n.use(initReactI18next).init({ lng: "de", resources: { de: { translation: {} } } });
		const rows = [
			{ primary_hospital_id: "1", last_name: "Müller" },
			{ primary_hospital_id: "2", last_name: "Meier" },
		];
		const load = vi.fn().mockResolvedValue({ rows, total: 2 });

		const { container } = render(
			<I18nextProvider i18n={i18n}>
				<ThemeProvider theme={theme}>
					<DataTable<Patient> table="patients" columns={columns} load={load} getRowId={(row) => row.primary_hospital_id} rowMuted={(row) => row.primary_hospital_id === "2"} testId="test.patients" />
				</ThemeProvider>
			</I18nextProvider>,
		);

		const colorOf = (rowId: string) => {
			const cell = container.querySelector(`.ag-row[row-id="${rowId}"] [col-id="last_name"]`);
			return cell ? getComputedStyle(cell).color : undefined;
		};
		await waitFor(() => expect(colorOf("2")).toBeDefined());
		expect(colorOf("1")).not.toBe(colorOf("2"));
		expect(colorOf("2")).toBe(getComputedStyle(Object.assign(document.body.appendChild(document.createElement("span")), { style: `color: ${theme.palette.text.disabled}` })).color);
	});

	it("finds a patient by exact PIZ or by part of a name with the adapter alone", () => {
		const adapter = createStandardAdapter({ table: "patients" });

		const exact = adapter.translate({ sort: [], filters: { primary_hospital_id: { operator: "equals", value: "05687261" } } }, columns).rows;
		expect(decode(exact).filtering.columns).toEqual([{ type: "name", table: "patients", pivot: "primary_hospital_id", expression: "equals+05687261" }]);

		const part = adapter.translate(
			{
				sort: [],
				filters: { primary_hospital_id: { operator: "contains", value: "mül" }, last_name: { operator: "contains", value: "mül" } },
				filterJoin: "OR",
			},
			columns,
		).rows;
		expect(decode(part).filtering.conjunctions).toEqual(["OR"]);
	});
});
