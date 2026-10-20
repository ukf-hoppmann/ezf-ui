import type { CurrentPatientStatus } from "./currentPatient";

/** Test ids of the patient plugin (architecture rule 7). */
export const patientTestIds = {
	/** The page of the entry `patients`. */
	patientsPage: "patient.patients-page",
	/** The element around the patient table. */
	patientTable: "patient.patient-table",
	/** The (read-only) input of `CurrentPatientField`; its value is the text shown. */
	currentPatientField: "patient.current-patient-field",
	/** The input of `PatientSearchField`. */
	patientSearchField: "patient.patient-search-field",
	/** The entry of the hit list of `PatientSearchField` for the patient with this PIZ. */
	patientSearchOption: (piz: string) => `patient.patient-search-option.${piz}`,
	/** The message of `RequirePatient` for a state without a patient. */
	requirePatientMessage: (status: Exclude<CurrentPatientStatus, "found">) => `patient.require-patient.${status}`,
} as const;
