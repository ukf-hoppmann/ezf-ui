import type { LoadedState } from "./loadedState";

/**
 * What identifies the loaded data: its generation and the patients in it.
 * `null` means nothing is loaded; `undefined` that no answer is known yet.
 */
export type StateKey = { generation: number; patientIds: string[] } | null | undefined;

/** The key of a `LoadedState`; the patient ids are sorted so their order does not matter. */
export function stateKey(state: LoadedState): StateKey {
	if (state.status === "none") return null;
	if (state.status !== "loaded") return undefined;
	return { generation: state.generation, patientIds: state.patients.map((patient) => patient.patient_id).sort() };
}

/**
 * Whether the state changed since the tab last showed it, through a load of
 * another tab (or window) and not through the load this tab started itself
 * (`ownGeneration`, the generation of its last load). The first answer is no
 * change, and neither is data that runs out: the display then says that
 * nothing is loaded.
 */
export function changedElsewhere(previous: StateKey, next: StateKey, ownGeneration: number | undefined): boolean {
	if (previous === undefined || next === undefined || next === null) return false;
	if (ownGeneration !== undefined && next.generation === ownGeneration) return false;
	if (previous === null) return true;
	return previous.generation !== next.generation || previous.patientIds.join() !== next.patientIds.join();
}
