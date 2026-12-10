import { ThemeProvider } from "@mui/material";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

	describe("a column with its own cell content", () => {
		const rows: Row[] = [
			{ id: "1", name: "Muster" },
			{ id: "2", name: "Beispiel" },
		];
		const withAction: TableColumn<Row>[] = [
			{ id: "action", header: "", type: "text", filterable: false, sortable: false, width: 60, renderCell: (row) => <button data-testid={`test.action.${row.id}`}>Edit {row.name}</button> },
			...columns,
		];
		const renderWithAction = (props: Partial<Parameters<typeof Table<Row>>[0]> = {}) =>
			renderTable(vi.fn().mockResolvedValue({ rows, total: 2 }), { columns: withAction, getRowId: (row) => row.id, ...props });

		it("shows what the column renders for each row", async () => {
			renderWithAction();

			expect((await screen.findByTestId("test.action.1")).textContent).toBe("Edit Muster");
			expect(screen.getByTestId("test.action.2").textContent).toBe("Edit Beispiel");
		});

		it("does not count a click on a button in a cell as a click on the row", async () => {
			const onRowClick = vi.fn();
			const action = vi.fn();
			renderWithAction({ onRowClick, columns: withAction.map((column) => (column.id === "action" ? { ...column, renderCell: (row: Row) => <button data-testid={`test.action.${row.id}`} onClick={action} /> } : column)) });

			fireEvent.click(await screen.findByTestId("test.action.2"));

			expect(action).toHaveBeenCalledTimes(1);
			expect(onRowClick).not.toHaveBeenCalled();
		});

		it("counts a double click on a cell as a double click on the row", async () => {
			const onRowClick = vi.fn();
			const onRowDoubleClick = vi.fn();
			renderWithAction({ onRowClick, onRowDoubleClick });
			await screen.findByTestId("test.action.2");

			// Double click once and wait for the report (see the click on another cell below).
			const cell = await waitFor(() => {
				const found = screen.getByTestId("test.table").querySelector('.ag-row[row-id="2"] [col-id="name"]');
				if (!found) throw new Error("row not shown yet");
				return found;
			});
			fireEvent.doubleClick(cell);
			await waitFor(() => expect(onRowDoubleClick).toHaveBeenCalledWith(rows[1]));
			expect(onRowClick).not.toHaveBeenCalled();
		});

		it("does not count a double click on a button in a cell as a double click on the row", async () => {
			const onRowDoubleClick = vi.fn();
			renderWithAction({ onRowDoubleClick });

			fireEvent.doubleClick(await screen.findByTestId("test.action.2"));

			expect(onRowDoubleClick).not.toHaveBeenCalled();
		});

		it("still counts a click on another cell of the row as a click on the row", async () => {
			const onRowClick = vi.fn();
			renderWithAction({ onRowClick });
			await screen.findByTestId("test.action.2");

			// The grid reports a click on a row a moment later, so click once and wait for the report:
			// clicking inside the wait would change the page and start the next click before the report arrives.
			const cell = await waitFor(() => {
				const found = screen.getByTestId("test.table").querySelector('.ag-row[row-id="2"] [col-id="name"]');
				if (!found) throw new Error("row not shown yet");
				return found;
			});
			fireEvent.click(cell);
			await waitFor(() => expect(onRowClick).toHaveBeenCalledWith(rows[1]));
		});
	});

	it("loads the rows anew when `reloadKey` changes, and only then", async () => {
		const load = vi.fn().mockResolvedValue({ rows: [{ id: "1", name: "Muster" }], total: 1 });
		const { rerender } = renderTable(load, { reloadKey: 1 });
		await waitFor(() => expect(load).toHaveBeenCalledTimes(1));

		rerender(
			<ThemeProvider theme={theme}>
				<Table<Row> columns={columns} load={load} testId="test.table" reloadKey={1} />
			</ThemeProvider>,
		);
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(load).toHaveBeenCalledTimes(1);

		rerender(
			<ThemeProvider theme={theme}>
				<Table<Row> columns={columns} load={load} testId="test.table" reloadKey={2} />
			</ThemeProvider>,
		);
		await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
	});

	it("tells the caller when loading fails", async () => {
		const error = new Error("offline");
		const onLoadError = vi.fn();
		renderTable(vi.fn().mockRejectedValue(error), { onLoadError });
		await waitFor(() => expect(onLoadError).toHaveBeenCalledWith(error));
	});
});
