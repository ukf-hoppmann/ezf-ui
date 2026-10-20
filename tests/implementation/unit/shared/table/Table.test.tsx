import { ThemeProvider } from "@mui/material";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { theme } from "../../../../../src/core/theme/theme";
import { Table } from "../../../../../src/shared/table/Table";
import type { Page, TableColumn, TableRequest } from "../../../../../src/shared/table/types";

type Row = { id: string; name: string };

const columns: TableColumn<Row>[] = [
	{ id: "id", header: "PIZ", type: "text" },
	{ id: "name", header: "Nachname", type: "text" },
];

function renderTable(load: (request: TableRequest) => Promise<Page<Row>>, props: Partial<Parameters<typeof Table<Row>>[0]> = {}) {
	return render(
		<ThemeProvider theme={theme}>
			<Table<Row> columns={columns} load={load} testId="test.table" {...props} />
		</ThemeProvider>,
	);
}

afterEach(cleanup);

describe("Table", () => {
	it("shows the headers of its columns below the test id of its user", async () => {
		renderTable(vi.fn().mockResolvedValue({ rows: [], total: 0 }));
		const table = await screen.findByTestId("test.table");
		await waitFor(() => expect(table.textContent).toContain("Nachname"));
		expect(table.textContent).toContain("PIZ");
	});

	it("asks the loading function for the first page", async () => {
		const load = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		renderTable(load);
		await waitFor(() => expect(load).toHaveBeenCalled());
		expect(load.mock.calls[0][0]).toEqual({ rows: { startRow: 0, endRow: 100 }, sort: [], filters: {} });
	});

	it("tells the caller when loading fails", async () => {
		const error = new Error("offline");
		const onLoadError = vi.fn();
		renderTable(vi.fn().mockRejectedValue(error), { onLoadError });
		await waitFor(() => expect(onLoadError).toHaveBeenCalledWith(error));
	});
});
