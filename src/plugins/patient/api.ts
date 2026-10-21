import { createPluginApi } from "../../core";
import { createStandardAdapter } from "../../shared";
import type { Patient } from "./types";

/** What the lookup of a PIZ found: no patient, exactly one, or (an error in the data) several. */
export type PatientLookup = { status: "found"; patient: Patient } | { status: "notFound" } | { status: "ambiguous"; count: number };

const adapter = createStandardAdapter({ table: "patients" });
const pizColumn = [{ id: "primary_hospital_id", type: "text" }] as const;

/** The columns the search looks in: the PIZ and the first and last name. */
const searchColumns = [
	{ id: "primary_hospital_id", type: "text" },
	{ id: "first_name", type: "text" },
	{ id: "last_name", type: "text" },
] as const;
/** The search shows at most this many hits. */
export const searchLimit = 100;

/** What the backend answered to saving: nothing (saved), or a message why it did not accept the patient. */
export type PersistResult = { status: "saved" } | { status: "rejected"; message?: string; details?: string };

/** What `persistPatient` saves: the patient, and whether the backend is to create them (otherwise it changes the existing one). */
export interface PersistRequest {
	patient: Patient;
	isNew: boolean;
}

/** The key under which every user of `persistPatient` shares the state of the last save, so others can see that a save happened. */
export const persistCacheKey = "patient.persist";

/** The filter “PIZ equals <piz>” in the format of the backend; the exact match, not a partial one. */
function pizFilter(piz: string): string {
	return adapter.translate({ sort: [], filters: { primary_hospital_id: { operator: "equals", value: piz } } }, pizColumn).rows;
}

/** The filter “PIZ, first name, or last name contains <text>”, for the first hits only. */
function searchFilter(text: string): string {
	const filters = Object.fromEntries(searchColumns.map(({ id }) => [id, { operator: "contains", value: text }] as const));
	return adapter.translate({ sort: [], filters, filterJoin: "OR", rows: { startRow: 0, endRow: searchLimit } }, searchColumns).rows;
}

/**
 * The plugin's own API with its own cache, key `patient.api`. The tag
 * `Patient` (with the id of the patient) lets later changes of a patient
 * reload it.
 */
export const patientApi = createPluginApi(
	"patient",
	(build) => ({
		/** The patient with exactly this PIZ (the context parameter `piz`). */
		getPatientByPiz: build.query<PatientLookup, string>({
			query: (piz) => ({ url: `getPatientList?query=${encodeURIComponent(pizFilter(piz))}` }),
			transformResponse: (patients: Patient[]): PatientLookup => {
				const [first] = patients;
				if (first === undefined) return { status: "notFound" };
				return patients.length === 1 ? { status: "found", patient: first } : { status: "ambiguous", count: patients.length };
			},
			providesTags: (result) => (result?.status === "found" ? [{ type: "Patient", id: result.patient.id }] : []),
		}),
		/**
		 * Saves a patient: a new one (`isNew`) or the changes of an existing one. An
		 * empty answer means saved; an answer with a body is the backend's message
		 * why it did not accept the patient. After saving, the lists are loaded
		 * anew, and for an existing patient also the patient (by id).
		 */
		persistPatient: build.mutation<PersistResult, PersistRequest>({
			query: ({ patient, isNew }) => ({ url: "persistPatient", method: "POST", body: { is_new: isNew, patient_core: patient } }),
			transformResponse: (response: { userMessage?: string; detailedMessage?: string } | null): PersistResult =>
				response ? { status: "rejected", message: response.userMessage, details: response.detailedMessage } : { status: "saved" },
			invalidatesTags: (result, _error, { patient, isNew }) => {
				if (result?.status !== "saved") return [];
				return isNew ? [{ type: "PatientList" }] : [{ type: "Patient", id: patient.id }, { type: "PatientList" }];
			},
		}),
		/** The patients with a partial match of the text in PIZ, first name, or last name (at most `searchLimit`). */
		searchPatients: build.query<Patient[], string>({
			query: (text) => ({ url: `getPatientList?query=${encodeURIComponent(searchFilter(text))}` }),
			providesTags: [{ type: "PatientList" }],
		}),
		/** One page of the patient list; `query` is the rows part of the table adapter (`table=patients&filter=…`). */
		getPatientPage: build.query<Patient[], string>({
			query: (query) => ({ url: `getPatientList?query=${encodeURIComponent(query)}` }),
			providesTags: [{ type: "PatientList" }],
		}),
		/** The number of all patients that match the filter; `query` is the count part of the table adapter. */
		getPatientCount: build.query<number, string>({
			query: (query) => ({ url: `getTableRowCount?query=${encodeURIComponent(query)}` }),
			providesTags: [{ type: "PatientList" }],
		}),
	}),
	{ tagTypes: ["Patient", "PatientList"] },
);

export const { useGetPatientByPizQuery, useLazySearchPatientsQuery, usePersistPatientMutation, useLazyGetPatientPageQuery, useLazyGetPatientCountQuery } = patientApi;
