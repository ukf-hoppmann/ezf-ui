import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppState } from "../../../core";
import { addPatient, chooseAnalysis, emptyDraft, removePatient, resetPatient, restorePatient, type DraftPatient, type PatientDraft } from "./draft";

/**
 * The slice of the draft of the next load (memory only, gone after a reload;
 * the core puts it under the plugin id). The reducers only call the pure
 * functions of `draft.ts`.
 */
const draftSlice = createSlice({
	name: "draft",
	initialState: emptyDraft() as PatientDraft,
	reducers: {
		added: (state, action: PayloadAction<DraftPatient>) => addPatient(state, action.payload),
		removed: (state, action: PayloadAction<string>) => removePatient(state, action.payload),
		chosen: (state, action: PayloadAction<{ patientId: string; analysisId: string }>) => chooseAnalysis(state, action.payload.patientId, action.payload.analysisId),
		reset: (state, action: PayloadAction<string>) => resetPatient(state, action.payload),
		restored: (state, action: PayloadAction<string>) => restorePatient(state, action.payload),
		discarded: () => emptyDraft(),
	},
});

export const draftActions = draftSlice.actions;
export const draftReducer = draftSlice.reducer;

/** The draft; the selector starts at the whole state and reads the compartment under the plugin id. */
export const selectPatientDraft = (state: AppState) => state["molecular-data"] as PatientDraft;
