import type { Patient } from "../../patient";

/** Adds a patient to the selection; one who is already in it is not taken twice (the same list comes back). */
export function addPatient(selection: Patient[], patient: Patient): Patient[] {
	return selection.some((chosen) => chosen.id === patient.id) ? selection : [...selection, patient];
}

/** Takes a patient out of the selection (the same list comes back if they are not in it). */
export function removePatient(selection: Patient[], patientId: string): Patient[] {
	return selection.some((chosen) => chosen.id === patientId) ? selection.filter((chosen) => chosen.id !== patientId) : selection;
}

/** The ids the load sends, in the order of the selection. */
export function patientIds(selection: Patient[]): string[] {
	return selection.map((patient) => patient.id);
}
