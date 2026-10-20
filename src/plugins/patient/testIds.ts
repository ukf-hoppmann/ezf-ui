import type { CurrentPatientStatus } from "./currentPatient";

/** Test ids of the patient plugin (architecture rule 7). */
export const patientTestIds = {
	/** The page of the entry `patients`. */
	patientsPage: "patient.patients-page",
	/** The element around the patient table. */
	patientTable: "patient.patient-table",
	/** The message of `RequirePatient` for a state without a patient. */
	requirePatientMessage: (status: Exclude<CurrentPatientStatus, "found">) => `patient.require-patient.${status}`,
} as const;
