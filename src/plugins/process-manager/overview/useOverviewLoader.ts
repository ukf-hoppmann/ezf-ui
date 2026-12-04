import { useCallback } from "react";
import type { Page, StandardQuery } from "../../../shared";
import { useLazyGetOverviewCountQuery, useLazyGetOverviewRowsQuery } from "../api";
import type { OverviewRow } from "./overviewColumns";

/**
 * The loading function for the table of the overview: one page of rows and the
 * number of all matching rows, asked from the plugin's own API. Every call asks
 * the backend (the data changes when forms are saved). The function stays the
 * same over renderings, so the table is not built anew. A failure of either
 * request fails the load; the table shows the block as failed.
 */
export function useOverviewLoader(): (query: StandardQuery) => Promise<Page<OverviewRow>> {
	const [loadRows] = useLazyGetOverviewRowsQuery();
	const [loadCount] = useLazyGetOverviewCountQuery();

	return useCallback(
		async (query) => {
			const [rows, total] = await Promise.all([loadRows(query.rows).unwrap(), loadCount(query.count).unwrap()]);
			return { rows, total };
		},
		[loadRows, loadCount],
	);
}
