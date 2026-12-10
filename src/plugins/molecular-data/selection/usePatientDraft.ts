import { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../../core";
import type { DraftPatient, PatientDraft } from "./draft";
import { draftActions, selectPatientDraft } from "./draftSlice";

export interface PatientDraftControls {
	draft: PatientDraft;
	add: (patient: DraftPatient) => void;
	remove: (patientId: string) => void;
	choose: (patientId: string, analysisId: string) => void;
	reset: (patientId: string) => void;
	restore: (patientId: string) => void;
	discard: () => void;
}

/** Reads the draft of the next load and offers its changes. Used only inside the plugin. */
export function usePatientDraft(): PatientDraftControls {
	const draft = useAppSelector(selectPatientDraft);
	const dispatch = useAppDispatch();
	const add = useCallback((patient: DraftPatient) => void dispatch(draftActions.added(patient)), [dispatch]);
	const remove = useCallback((patientId: string) => void dispatch(draftActions.removed(patientId)), [dispatch]);
	const choose = useCallback((patientId: string, analysisId: string) => void dispatch(draftActions.chosen({ patientId, analysisId })), [dispatch]);
	const reset = useCallback((patientId: string) => void dispatch(draftActions.reset(patientId)), [dispatch]);
	const restore = useCallback((patientId: string) => void dispatch(draftActions.restored(patientId)), [dispatch]);
	const discard = useCallback(() => void dispatch(draftActions.discarded()), [dispatch]);
	return useMemo(() => ({ draft, add, remove, choose, reset, restore, discard }), [draft, add, remove, choose, reset, restore, discard]);
}
