import { createPluginApi } from "../../core";
import { createStandardAdapter } from "../../shared";
import type { Patient } from "./types";

/** What the lookup of a PIZ found: no patient, exactly one, or (an error in the data) several. */
export type PatientLookup = { status: "found"; patient: Patient } | { status: "notFound" } | { status: "ambiguous"; count: number };

const adapter = createStandardAdapter({ table: "patients" });
const pizColumn = [{ id: "primary_hospital_id", type: "text" }] as const;

/** The filter “PIZ equals <piz>” in the format of the backend; the exact match, not a partial one. */
function pizFilter(piz: string): string {
	return adapter.translate({ sort: [], filters: { primary_hospital_id: { operator: "equals", value: piz } } }, pizColumn).rows;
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

export const { useGetPatientByPizQuery, useLazyGetPatientPageQuery, useLazyGetPatientCountQuery } = patientApi;
