import { skipToken } from "@reduxjs/toolkit/query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { v4 as uuid } from "uuid";
import { useNavigateUnguarded, useViewLink } from "../../../core";
import { useCurrentPatient } from "../../patient";
import { useGetProcessesQuery, useGetTemplatesQuery } from "../api";
import { linkWithSelection, newProcessValue, readSelectionParameters, resolveProcessSelection, type ProcessSelection, type SelectionTarget } from "./processSelection";
import type { Process } from "../types";

export interface ProcessSelectionState {
	/** The chosen process; `error` (with the error of the request) when a list it needs could not be loaded. */
	selection: ProcessSelection | { status: "error"; error: unknown };
	/** The processes of the current patient, the newest first; missing while they load or without a patient. */
	processes: Process[] | undefined;
	/**
	 * The `process_value_id` of the chosen process. A new process gets its id
	 * here, in the frontend; it stays the same while the page shows that new
	 * process and is made anew on every load (nothing is saved yet).
	 */
	processValueId: string | undefined;
	/** Whether the chosen process is new: true until it is first saved, because the address then names it by its id. */
	isNew: boolean;
	/** The chosen node of the tree from `form` in the address: the `form_id` of a main form, the `form_value_id` of an entry; missing for the default form. */
	formKey: string | undefined;
	/** Chooses a saved process; a new entry in the history. The core asks first if that loses unsaved changes. */
	select(processValueId: string): void;
	/** Chooses a node of the tree of the chosen process; a new entry in the history. Does nothing without a chosen process. */
	selectForm(key: string): void;
	/** Chooses a new process from the template; a new entry in the history. The core asks first if that loses unsaved changes. */
	startNew(templateId: string): void;
	/**
	 * After the first save of a new process: the address names it by its id from now on, in place of the current entry and without a question.
	 * It keeps the node the address names, or else names `form`.
	 */
	replaceWithSaved(processValueId: string, form?: string): void;
	/** Names the node `form` in the address, in place of the current entry and without a question; does nothing when the address already names a node. So a save keeps the view where it is, also when the default form moves on. */
	pinForm(form: string): void;
	/** Loads the lists again after an error. */
	retry(): void;
}

const ProcessSelectionContext = createContext<ProcessSelectionState | undefined>(undefined);

/** Hands the selection of `useProcessSelectionOfAddress` to the components below; the page puts it around its content and around its header. */
export const ProcessSelectionProvider = ProcessSelectionContext;

/**
 * The selection the page handed down with `ProcessSelectionProvider`. Every
 * component of the page takes the chosen process from here and keeps none of
 * its own, so they can be arranged freely and agree on the id of a new process.
 */
export function useProcessSelection(): ProcessSelectionState {
	const state = useContext(ProcessSelectionContext);
	if (!state) throw new Error("useProcessSelection needs a ProcessSelectionProvider above it");
	return state;
}

/**
 * The chosen process of the page „Prozesse“, read from the address (view
 * parameters `process` and `template`) and resolved against the processes of
 * the current patient and the templates. Called once by the page, which hands
 * the result down. The view parameters drop out when the view or the patient
 * changes, so another patient starts at their newest process. Functions stay
 * the same over renderings.
 */
export function useProcessSelectionOfAddress(): ProcessSelectionState {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const navigateUnguarded = useNavigateUnguarded();
	const viewLink = useViewLink();
	const current = useCurrentPatient();
	const patientId = current.status === "found" ? current.patient.id : undefined;
	const wantsNew = readSelectionParameters(searchParams).process === newProcessValue;

	// `currentData` is empty while the patient changes; `data` would still show the processes of the previous one.
	const processes = useGetProcessesQuery(patientId ?? skipToken);
	const templates = useGetTemplatesQuery(wantsNew ? undefined : skipToken);

	const selection = useMemo((): ProcessSelectionState["selection"] => {
		if (patientId === undefined) return { status: "loading" };
		const failed = wantsNew ? templates : processes;
		if (failed.isError) return { status: "error", error: failed.error };
		return resolveProcessSelection(readSelectionParameters(searchParams), processes.currentData, templates.currentData);
	}, [patientId, wantsNew, searchParams, processes, templates]);

	const newTemplateId = selection.status === "new" ? selection.template.process_id : undefined;
	const newProcessValueId = useMemo(() => (newTemplateId === undefined ? undefined : uuid()), [newTemplateId]);
	const processValueId = selection.status === "existing" ? selection.process.process_value_id : newProcessValueId;
	const formKey = readSelectionParameters(searchParams).form;
	/** The chosen process as a target of a link, so that choosing a node keeps it. */
	const target: SelectionTarget | undefined =
		selection.status === "existing" && processValueId ? { process: processValueId } : newTemplateId !== undefined ? { template: newTemplateId } : undefined;

	const latest = useRef({ viewLink, navigate, processes, templates, wantsNew, target, formKey });
	useEffect(() => {
		latest.current = { viewLink, navigate, processes, templates, wantsNew, target, formKey };
	});
	const go = useCallback((target: SelectionTarget, form?: string) => void latest.current.navigate(linkWithSelection(latest.current.viewLink(), target, form)), []);
	const select = useCallback((id: string) => go({ process: id }), [go]);
	const startNew = useCallback((templateId: string) => go({ template: templateId }), [go]);
	const selectForm = useCallback(
		(key: string) => {
			const { target } = latest.current;
			if (target) go(target, key);
		},
		[go],
	);
	const replaceWithSaved = useCallback(
		(id: string, form?: string) => navigateUnguarded(linkWithSelection(latest.current.viewLink(), { process: id }, latest.current.formKey ?? form), { replace: true }),
		[navigateUnguarded],
	);
	const pinForm = useCallback(
		(form: string) => {
			const { target, formKey } = latest.current;
			if (target && formKey === undefined) navigateUnguarded(linkWithSelection(latest.current.viewLink(), target, form), { replace: true });
		},
		[navigateUnguarded],
	);
	const retry = useCallback(() => {
		const { processes, templates, wantsNew } = latest.current;
		void (wantsNew ? templates : processes).refetch();
	}, []);

	const list = processes.currentData;
	return useMemo(
		() => ({ selection, processes: list, processValueId, isNew: selection.status === "new", formKey, select, selectForm, startNew, replaceWithSaved, pinForm, retry }),
		[selection, list, processValueId, formKey, select, selectForm, startNew, replaceWithSaved, pinForm, retry],
	);
}
