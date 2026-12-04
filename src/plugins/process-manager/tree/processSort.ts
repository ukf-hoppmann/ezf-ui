import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useCallback } from "react";
import { useAppDispatch, useAppSelector, type AppState } from "../../../core";
import { defaultProcessSort, type ProcessSort } from "./processes";

interface ProcessManagerState {
	/** How the list of the processes is ordered; it lives as long as the page is not loaded anew (logging out loads it anew). */
	processSort: ProcessSort;
	/** Whether the inactive processes are listed (greyed out); on by default. Lives as long as `processSort`. */
	showInactive: boolean;
}

/** Its name is free: the core puts the reducer under the plugin id `process-manager`. */
const processManagerSlice = createSlice({
	name: "processManager",
	initialState: { processSort: defaultProcessSort, showInactive: true } as ProcessManagerState,
	reducers: {
		/** Changes the order, the direction, or both; what is missing stays. */
		setProcessSort: (state, action: PayloadAction<Partial<ProcessSort>>) => {
			state.processSort = { ...state.processSort, ...action.payload };
		},
		/** Shows or hides the inactive processes in the list. */
		setShowInactive: (state, action: PayloadAction<boolean>) => {
			state.showInactive = action.payload;
		},
	},
});

export const setProcessSort = processManagerSlice.actions.setProcessSort;
export const setShowInactive = processManagerSlice.actions.setShowInactive;
export const processManagerReducer = processManagerSlice.reducer;

/** Selectors start at the whole state and read the compartment under the id of the plugin. */
export const selectProcessSort = (state: AppState) => (state["process-manager"] as ProcessManagerState).processSort;

export const selectShowInactive = (state: AppState) => (state["process-manager"] as ProcessManagerState).showInactive;

/** Whether the inactive processes are listed, and a function that changes it. */
export function useShowInactive(): [boolean, (show: boolean) => void] {
	const show = useAppSelector(selectShowInactive);
	const dispatch = useAppDispatch();
	const change = useCallback((next: boolean) => void dispatch(setShowInactive(next)), [dispatch]);
	return [show, change];
}

/** The order of the list of the processes and a function that changes it. */
export function useProcessSort(): [ProcessSort, (change: Partial<ProcessSort>) => void] {
	const sort = useAppSelector(selectProcessSort);
	const dispatch = useAppDispatch();
	const change = useCallback((next: Partial<ProcessSort>) => void dispatch(setProcessSort(next)), [dispatch]);
	return [sort, change];
}
