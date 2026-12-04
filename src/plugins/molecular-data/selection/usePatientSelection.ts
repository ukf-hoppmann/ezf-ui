import { useCallback, useMemo, useState } from "react";
import type { Patient } from "../../patient";
import { addPatient, patientIds, removePatient } from "./selection";

/** What a view of the selection needs: who is chosen, and how to change that. */
export interface PatientSelection {
	/** The chosen patients in the order they were chosen. */
	patients: Patient[];
	/** The ids for the load; the same patient is never in it twice. */
	ids: string[];
	add: (patient: Patient) => void;
	remove: (patientId: string) => void;
	clear: () => void;
}

/**
 * The patients chosen for the next load. The choice is view state: it is not
 * saved and gone after a reload (rule 4.4 of the scope). The logic lives here
 * and the look in `PatientSelectionView`, so the form of the selection can
 * change without touching the load or the display of the state.
 */
export function usePatientSelection(): PatientSelection {
	const [patients, setPatients] = useState<Patient[]>([]);
	const add = useCallback((patient: Patient) => setPatients((current) => addPatient(current, patient)), []);
	const remove = useCallback((patientId: string) => setPatients((current) => removePatient(current, patientId)), []);
	const clear = useCallback(() => setPatients([]), []);
	const ids = useMemo(() => patientIds(patients), [patients]);
	return { patients, ids, add, remove, clear };
}
