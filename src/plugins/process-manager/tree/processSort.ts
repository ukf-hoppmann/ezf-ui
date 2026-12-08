import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useCallback } from "react";
import { useAppDispatch, useAppSelector, type AppState } from "../../../core";
import { defaultProcessSort, type ProcessSort } from "./processes";

interface ProcessManagerState {
	/** How the list of the processes is ordered; it lives as long as the page is not loaded anew (logging out loads it anew). */
	processSort: ProcessSort;
}

/** Its name is free: the core puts the reducer under the plugin id `process-manager`. */
const processManagerSlice = createSlice({
	name: "processManager",
	initialState: { processSort: defaultProcessSort } as ProcessManagerState,
	reducers: {
		/** Changes the order, the direction, or both; what is missing stays. */
		setProcessSort: (state, action: PayloadAction<Partial<ProcessSort>>) => {
			state.processSort = { ...state.processSort, ...action.payload };
		},
	},
});

export const setProcessSort = processManagerSlice.actions.setProcessSort;
export const processManagerReducer = processManagerSlice.reducer;

/** Selectors start at the whole state and read the compartment under the id of the plugin. */
export const selectProcessSort = (state: AppState) => (state["process-manager"] as ProcessManagerState).processSort;

/** The order of the list of the processes and a function that changes it. */
export function useProcessSort(): [ProcessSort, (change: Partial<ProcessSort>) => void] {
	const sort = useAppSelector(selectProcessSort);
	const dispatch = useAppDispatch();
	const change = useCallback((next: Partial<ProcessSort>) => void dispatch(setProcessSort(next)), [dispatch]);
	return [sort, change];
}
