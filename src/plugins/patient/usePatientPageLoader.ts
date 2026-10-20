import { useCallback } from "react";
import type { Page, StandardQuery } from "../../shared";
import { useLazyGetPatientCountQuery, useLazyGetPatientPageQuery } from "./api";
import type { Patient } from "./types";

/**
 * The loading function for the patient table: one page of rows and the number
 * of all matching patients, asked from the plugin's own API. The function
 * stays the same over renderings, so the table is not built anew. A failure
 * of either request fails the load; the table shows the block as failed.
 */
export function usePatientPageLoader(): (query: StandardQuery) => Promise<Page<Patient>> {
	const [loadRows] = useLazyGetPatientPageQuery();
	const [loadCount] = useLazyGetPatientCountQuery();

	return useCallback(
		async (query) => {
			const [rows, total] = await Promise.all([loadRows(query.rows, true).unwrap(), loadCount(query.count, true).unwrap()]);
			return { rows, total };
		},
		[loadRows, loadCount],
	);
}
