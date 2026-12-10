import type { DraftPatient } from "../selection/draft";
import type { SnvPatientRef } from "../types";

/** What a view shows of a loaded patient: name and PIZ if the backend sent them, always a short id. */
export interface PatientDisplay {
	name: string | null;
	piz: string | null;
	shortId: string;
}

/** The first characters of the id, enough to tell patients apart when the backend sent no name. */
const shortIdLength = 8;

/** Prepares a loaded patient for display; works with a backend that sends no name and PIZ. */
export function patientDisplay(patient: SnvPatientRef): PatientDisplay {
	const name = [patient.first_name, patient.last_name].filter((part) => part).join(" ");
	return { name: name || null, piz: patient.primary_hospital_id || null, shortId: patient.patient_id.slice(0, shortIdLength) };
}

/** The same for a patient of the draft; name and PIZ come from `PatientSearch`. */
export function draftPatientDisplay(patient: DraftPatient): PatientDisplay {
	const name = [patient.first_name, patient.last_name].filter((part) => part).join(" ");
	return { name: name || null, piz: patient.primary_hospital_id || null, shortId: patient.patient_id.slice(0, shortIdLength) };
}
