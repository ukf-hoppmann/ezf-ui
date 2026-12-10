/**
 * The draft of the next load: only the differences from the loaded state
 * (rule 4.1 of the scope), serializable, no copy of `getSnvState`. All
 * functions are pure and return a new draft.
 */

/** A patient added to the draft, with what `PatientSearch` knows of them. */
export interface DraftPatient {
	patient_id: string;
	first_name: string;
	last_name: string;
	primary_hospital_id: string;
}

export interface PatientDraft {
	/** New patients in the order of adding. */
	added: DraftPatient[];
	/** The analysis chosen per patient (patient id → analysis id); absent: the default applies. */
	chosen: Record<string, string>;
	/** Loaded patients that fall away with the next load. */
	removed: string[];
}

export function emptyDraft(): PatientDraft {
	return { added: [], chosen: {}, removed: [] };
}

function withoutChoice(chosen: Record<string, string>, patientId: string): Record<string, string> {
	return Object.fromEntries(Object.entries(chosen).filter(([id]) => id !== patientId));
}

/** Adds a patient at the end; already added: unchanged; marked as removed: the mark is taken away instead. */
export function addPatient(draft: PatientDraft, patient: DraftPatient): PatientDraft {
	if (draft.added.some((added) => added.patient_id === patient.patient_id)) return draft;
	if (draft.removed.includes(patient.patient_id)) return restorePatient(draft, patient.patient_id);
	return { ...draft, added: [...draft.added, patient] };
}

/** An added patient is dropped; any other one is marked as removed. Either way their choice goes. */
export function removePatient(draft: PatientDraft, patientId: string): PatientDraft {
	const chosen = withoutChoice(draft.chosen, patientId);
	if (draft.added.some((added) => added.patient_id === patientId)) {
		return { ...draft, added: draft.added.filter((added) => added.patient_id !== patientId), chosen };
	}
	return { ...draft, chosen, removed: draft.removed.includes(patientId) ? draft.removed : [...draft.removed, patientId] };
}

export function chooseAnalysis(draft: PatientDraft, patientId: string, analysisId: string): PatientDraft {
	return { ...draft, chosen: { ...draft.chosen, [patientId]: analysisId } };
}

/** Takes the choice back, so the loaded (or default) analysis applies again. */
export function resetPatient(draft: PatientDraft, patientId: string): PatientDraft {
	return { ...draft, chosen: withoutChoice(draft.chosen, patientId) };
}

/** Takes the mark "removed" away. */
export function restorePatient(draft: PatientDraft, patientId: string): PatientDraft {
	return { ...draft, removed: draft.removed.filter((id) => id !== patientId) };
}
