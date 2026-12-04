import type { SnvLoadResponse } from "../types";

/** What the last load of this tab came to: data was loaded, or the backend loaded nothing. */
export type LoadResult = { status: "loaded"; generation: number } | { status: "not_loaded"; missingPatientIds: string[] };

/** Maps the answer of `loadSnvData` to a `LoadResult`; the patients without analysis are told apart by the code `NO_ANALYSIS_FOUND`. */
export function toLoadResult(response: SnvLoadResponse): LoadResult {
	if (response.status === "loaded") return { status: "loaded", generation: response.generation };
	const missingPatientIds = response.warnings.flatMap((warning) => (warning.code === "NO_ANALYSIS_FOUND" && warning.patient_id ? [warning.patient_id] : []));
	return { status: "not_loaded", missingPatientIds };
}
