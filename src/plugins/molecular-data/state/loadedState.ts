import type { SnvFilterState, SnvPatientRef, SnvState, SnvWarning } from "../types";

/**
 * The loaded state of the session as a view reads it. An error is never shown
 * as "nothing loaded", also not when a state was known before.
 */
export type LoadedState =
	/** The first request is still running. */
	| { status: "pending" }
	/** The request failed; `error` is what was caught, `retry` asks again. */
	| { status: "error"; error: unknown; retry: () => void }
	/** Nothing is loaded; `loading` is true while a first load runs. */
	| { status: "none"; loading: boolean }
	/** Data is loaded; `loading` is true while a reload runs. */
	| {
			status: "loaded";
			loading: boolean;
			generation: number;
			patients: SnvPatientRef[];
			variant_count: number;
			annotation_names: string[];
			/** When the data was loaded (UTC, ISO 8601). */
			loaded_at: string;
			warnings: SnvWarning[];
			filter: SnvFilterState | null;
	  };

/** What `toLoadedState` needs of the result of the query `getSnvState`. */
export interface SnvStateQuery {
	data: SnvState | undefined;
	isError: boolean;
	error: unknown;
	refetch: () => unknown;
}

/** Maps the result of the query `getSnvState` to a `LoadedState`. */
export function toLoadedState({ data, isError, error, refetch }: SnvStateQuery): LoadedState {
	if (isError) return { status: "error", error, retry: () => void refetch() };
	if (data === undefined) return { status: "pending" };
	if (data.status === "none") return { status: "none", loading: data.loading };
	return {
		status: "loaded",
		loading: data.loading,
		generation: data.generation,
		patients: data.patients,
		variant_count: data.variant_count,
		annotation_names: data.annotation_names,
		loaded_at: data.loaded_at,
		warnings: data.warnings,
		filter: data.filter,
	};
}
