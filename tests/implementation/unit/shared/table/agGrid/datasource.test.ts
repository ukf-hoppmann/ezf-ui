import type { IGetRowsParams } from "ag-grid-community";
import { describe, expect, it, vi } from "vitest";
import { createDatasource, createLiveDatasource } from "../../../../../../src/shared/table/agGrid/datasource";
import type { Page, TableRequest } from "../../../../../../src/shared/table/types";

function rowsParams(overrides: Partial<IGetRowsParams> = {}) {
	const successCallback = vi.fn();
	const failCallback = vi.fn();
	const params = { startRow: 0, endRow: 100, sortModel: [], filterModel: {}, successCallback, failCallback, ...overrides } as unknown as IGetRowsParams;
	return { params, successCallback, failCallback };
}

describe("createDatasource", () => {
	it("passes the neutral request to the loading function and the page to the grid", async () => {
		const load = vi.fn<(request: TableRequest) => Promise<Page<string>>>().mockResolvedValue({ rows: ["a", "b"], total: 250 });
		const { params, successCallback } = rowsParams({ startRow: 100, endRow: 200, sortModel: [{ colId: "name", sort: "asc" }] });

		createDatasource(() => load).getRows(params);
		await vi.waitFor(() => expect(successCallback).toHaveBeenCalled());

		expect(load).toHaveBeenCalledWith({ rows: { startRow: 100, endRow: 200 }, sort: [{ columnId: "name", direction: "asc" }], filters: {} });
		expect(successCallback).toHaveBeenCalledWith(["a", "b"], 250);
	});

	it("reports an empty list for a total of 0", async () => {
		const load = vi.fn().mockResolvedValue({ rows: ["stale"], total: 0 });
		const { params, successCallback } = rowsParams();

		createDatasource(() => load).getRows(params);
		await vi.waitFor(() => expect(successCallback).toHaveBeenCalled());

		expect(successCallback).toHaveBeenCalledWith([], 0);
	});

	it("tells the grid and the caller when loading fails", async () => {
		const error = new Error("offline");
		const load = vi.fn().mockRejectedValue(error);
		const onError = vi.fn();
		const { params, successCallback, failCallback } = rowsParams();

		createDatasource(() => load, onError).getRows(params);
		await vi.waitFor(() => expect(failCallback).toHaveBeenCalled());

		expect(successCallback).not.toHaveBeenCalled();
		expect(onError).toHaveBeenCalledWith(error);
	});

	it("uses the loading function that is current when the grid asks", async () => {
		const first = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		const second = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		let current = first;
		const datasource = createDatasource(() => current);

		current = second;
		const { params, successCallback } = rowsParams();
		datasource.getRows(params);
		await vi.waitFor(() => expect(successCallback).toHaveBeenCalled());

		expect(first).not.toHaveBeenCalled();
		expect(second).toHaveBeenCalledTimes(1);
	});

	it("switches to a new loading function with update", async () => {
		const first = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		const second = vi.fn().mockResolvedValue({ rows: [], total: 0 });
		const live = createLiveDatasource(first);

		live.update(second);
		const { params, successCallback } = rowsParams();
		live.datasource.getRows(params);
		await vi.waitFor(() => expect(successCallback).toHaveBeenCalled());

		expect(first).not.toHaveBeenCalled();
		expect(second).toHaveBeenCalledTimes(1);
	});
});
