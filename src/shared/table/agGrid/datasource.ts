import type { IDatasource } from "ag-grid-community";
import type { Page, TableRequest } from "../types";
import { requestFromAgGrid } from "./requestFromAgGrid";

/**
 * The datasource of the grid's infinite row model. It asks `getLoad()` for
 * the loading function on every request, so a new function is used without
 * rebuilding the grid. A failure is passed to `onError` and tells the grid
 * the block failed.
 */
export function createDatasource<T>(
	getLoad: () => (request: TableRequest) => Promise<Page<T>>,
	onError?: (error: unknown) => void,
): IDatasource {
	return {
		getRows(params) {
			getLoad()(requestFromAgGrid(params)).then(
				(page) => (page.total === 0 ? params.successCallback([], 0) : params.successCallback(page.rows, page.total)),
				(error: unknown) => {
					onError?.(error);
					params.failCallback();
				},
			);
		},
	};
}

/**
 * A datasource whose loading function can be replaced later with `update`:
 * the grid keeps its state (rows, filters, sorting) when only the function
 * changes.
 */
export function createLiveDatasource<T>(load: (request: TableRequest) => Promise<Page<T>>, onError?: (error: unknown) => void) {
	let current = { load, onError };
	return {
		datasource: createDatasource<T>(
			() => (request) => current.load(request),
			(error) => current.onError?.(error),
		),
		update(nextLoad: (request: TableRequest) => Promise<Page<T>>, nextOnError?: (error: unknown) => void) {
			current = { load: nextLoad, onError: nextOnError };
		},
	};
}
