/**
 * The answers of the backend plugin `VariantFilter`, with the field names of
 * the backend (like `Patient` in the plugin `patient`).
 */

/**
 * A patient of the loaded data and the analysis that was loaded for them. The
 * backend adds name and PIZ (backend change for `TASK-129`); a backend without
 * them leaves the three fields out, so a view works with and without them.
 */
export interface SnvPatientRef {
	patient_id: string;
	analysis_id: string;
	first_name?: string;
	last_name?: string;
	/** The PIZ. */
	primary_hospital_id?: string;
}

/** A warning of a load. `patient_id` and `analysis_id` are `null` when it belongs to the whole load. */
export interface SnvWarning {
	code: string;
	patient_id: string | null;
	analysis_id: string | null;
	message: string;
}

/** The filter that is applied to the loaded data; `settings` is defined by the filter form (STORY-025). */
export interface SnvFilterState {
	settings: Record<string, unknown>;
	kept_variant_count: number;
	applied_at: string;
}

/** The answer of `POST loadSnvData`. */
export interface SnvLoadResponse {
	status: "loaded" | "not_loaded";
	load_id: string;
	generation: number;
	patients: SnvPatientRef[];
	variant_count: number;
	annotation_names: string[];
	duration_ms: number;
	warnings: SnvWarning[];
}

/** Nothing is loaded (or it expired); `loading` is true while a first load still runs. */
export interface SnvStateNone {
	status: "none";
	loading: boolean;
}

/** The loaded data; `loading` is true while a reload runs, the old state stays meanwhile. */
export interface SnvStateLoaded {
	status: "loaded";
	loading: boolean;
	load_id: string;
	generation: number;
	patients: SnvPatientRef[];
	variant_count: number;
	annotation_names: string[];
	loaded_at: string;
	warnings: SnvWarning[];
	filter: SnvFilterState | null;
}

/** The answer of `GET getSnvState`. */
export type SnvState = SnvStateNone | SnvStateLoaded;
