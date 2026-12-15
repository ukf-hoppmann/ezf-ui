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

/** A sample of an analysis; only shown, never chosen. `tumor_cell_content` is a number, also `60.0`. */
export interface AnalysisSample {
	sample_id: string;
	sample_type: string | null;
	tissue_type: string | null;
	tumor_cell_content: number | null;
}

/**
 * An analysis of a patient as `GET getPatientAnalyses` lists it. All display
 * fields can be `null`; `pipeline` and `reference_genome` are `null` as a whole
 * when not found. Dates are text as from the database. An analysis with
 * `has_snv_data: false` must not be offered for loading.
 */
export interface PatientAnalysis {
	analysis_id: string;
	created_at: string | null;
	start_of_analysis: string | null;
	date_of_report: string | null;
	pipeline: { name: string | null; version: string | null } | null;
	reference_genome: { name: string | null } | null;
	samples: AnalysisSample[];
	has_snv_data: boolean;
}

/** The answer of `GET getPatientAnalyses`: newest first, in the order of the backend (the UI does not sort). */
export interface PatientAnalyses {
	patient_id: string;
	analyses: PatientAnalysis[];
}

/** One pair of the body of the next load: the analysis whose data is loaded for the patient. */
export interface SnvSelection {
	patient_id: string;
	analysis_id: string;
}

/** The kind of data in a column of the variant table. */
export type SnvColumnType = "number" | "text" | "boolean" | "enum";

/** A column of the variant table as `GET getSnvColumns` lists it; `values` only for `enum`. */
export interface SnvColumn {
	/** Where the value lies in a row: `["variant", name]`, `["general", name]` or `["specific", patientId, name]`. */
	path: string[];
	group: "variant" | "general" | "specific";
	label: string;
	type: SnvColumnType;
	values?: string[];
}

/** The answer of `GET getSnvColumns`: the columns of the data loaded in this `generation`. */
export interface SnvColumns {
	generation: number;
	columns: SnvColumn[];
}

/** One value of a variant. A missing annotation is a missing key, not `null`. */
export type SnvValue = string | number | boolean;

/**
 * A variant as `GET getSnvTable` gives it. `general` holds a list per name
 * (union over the patients); `specific` has an entry per patient that carries
 * the variant, a missing patient does not carry it (wild type).
 */
export interface SnvRow {
	variant_id: string;
	variant: Record<string, SnvValue>;
	general: Record<string, SnvValue[]>;
	specific: Record<string, Record<string, SnvValue>>;
}

/** The answer of `GET getSnvTable`: one page of the variants. `source` follows the session of the backend. */
export interface SnvTablePage {
	source: "loaded" | "filtered";
	total: number;
	offset: number;
	generation: number;
	rows: SnvRow[];
}

/** What `getSnvTable` is asked for: a range of rows (`endRow` exclusive); `generation` only keys the cache. */
export interface SnvTableRequest {
	generation: number;
	startRow: number;
	endRow: number;
}
