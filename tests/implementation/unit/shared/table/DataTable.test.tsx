import { ThemeProvider } from "@mui/material";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { AG_GRID_LOCALE_DE, AG_GRID_LOCALE_EN } from "@ag-grid-community/locale";
import { createInstance } from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { theme } from "../../../../../src/core/theme/theme";
import { agGridLocale } from "../../../../../src/shared/table/agGrid/locale";
import { DataTable } from "../../../../../src/shared/table/DataTable";
import type { TableAdapter, TableColumn } from "../../../../../src/shared/table/types";

type Row = { id: string };

const columns: TableColumn<Row>[] = [{ id: "id", header: "PIZ", type: "text" }];

async function i18nWith(lng: string) {
	const instance = createInstance();
	await instance.use(initReactI18next).init({ lng, resources: { [lng]: { translation: {} } } });
	return instance;
}

afterEach(cleanup);

describe("agGridLocale", () => {
	it("returns the texts of the language, also for a regional variant", () => {
		expect(agGridLocale("de")).toBe(AG_GRID_LOCALE_DE);
		expect(agGridLocale("de-AT")).toBe(AG_GRID_LOCALE_DE);
		expect(agGridLocale("fr")).not.toBe(AG_GRID_LOCALE_DE);
	});

	it("falls back to English for an unknown language or none", () => {
		expect(agGridLocale("sv")).toBe(AG_GRID_LOCALE_EN);
		expect(agGridLocale(undefined)).toBe(AG_GRID_LOCALE_EN);
	});
});

describe("DataTable", () => {
	function renderTable(ui: React.ReactElement, i18n: Awaited<ReturnType<typeof i18nWith>>) {
		const wrap = (node: React.ReactElement) => (
			<I18nextProvider i18n={i18n}>
				<ThemeProvider theme={theme}>{node}</ThemeProvider>
			</I18nextProvider>
		);
		const result = render(wrap(ui));
		return { ...result, rerenderTable: (next: React.ReactElement) => result.rerender(wrap(next)) };
	}

	it("uses the standard adapter when only a table is given", async () => {
		const load = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		renderTable(<DataTable<Row> table="patients" columns={columns} load={load} />, await i18nWith("en"));

		await waitFor(() => expect(load).toHaveBeenCalled());
		const [query, request] = load.mock.calls[0];
		expect(query.rows.startsWith("table=patients&filter=")).toBe(true);
		expect(query.count.startsWith("table=patients&filter=")).toBe(true);
		expect(request.rows).toEqual({ startRow: 0, endRow: 100 });
	});

	it("uses another adapter when one is given", async () => {
		const adapter: TableAdapter<string> = { translate: (request) => `rows ${request.rows?.startRow}-${request.rows?.endRow}` };
		const load = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		renderTable(<DataTable<Row, string> adapter={adapter} columns={columns} load={load} />, await i18nWith("en"));

		await waitFor(() => expect(load).toHaveBeenCalled());
		expect(load.mock.calls[0][0]).toBe("rows 0-100");
	});

	it("does not rebuild the table when it renders again, also with a new loading function", async () => {
		const first = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		const i18n = await i18nWith("en");
		const { container, rerenderTable } = renderTable(<DataTable<Row> table="patients" columns={columns} load={first} testId="t" />, i18n);
		await waitFor(() => expect(first).toHaveBeenCalledTimes(1));
		await waitFor(() => expect(container.querySelector(".ag-root-wrapper")).not.toBeNull());
		const grid = container.querySelector(".ag-root-wrapper");

		const second = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		rerenderTable(<DataTable<Row> table="patients" columns={columns} load={second} testId="t" />);
		rerenderTable(<DataTable<Row> table="patients" columns={columns} load={second} testId="t" />);

		expect(container.querySelector(".ag-root-wrapper")).toBe(grid);
		expect(first).toHaveBeenCalledTimes(1);
		expect(second).not.toHaveBeenCalled();
	});

	it("shows the grid texts in the language of the app and builds the grid anew when it changes", async () => {
		const load = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		const i18n = await i18nWith("de");
		const { container } = renderTable(<DataTable<Row> table="patients" columns={columns} load={load} testId="t" />, i18n);

		await screen.findByTestId("t");
		await waitFor(() => expect(container.textContent).toContain(AG_GRID_LOCALE_DE.noRowsToShow));

		await act(async () => {
			i18n.addResourceBundle("en", "translation", {});
			await i18n.changeLanguage("en");
		});
		await waitFor(() => expect(container.textContent).toContain(AG_GRID_LOCALE_EN.noRowsToShow));
		expect(load).toHaveBeenCalledTimes(2);
	});

	it("lets a given localeText win over the language", async () => {
		const load = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		const { container } = renderTable(
			<DataTable<Row> table="patients" columns={columns} load={load} localeText={{ noRowsToShow: "Nichts da" }} />,
			await i18nWith("de"),
		);
		await waitFor(() => expect(container.textContent).toContain("Nichts da"));
	});
});
