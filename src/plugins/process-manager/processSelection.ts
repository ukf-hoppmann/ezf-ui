import type { Process } from "./types";

/** View parameter of the page „Prozesse“: the `process_value_id` of the chosen process, or `new` for a new one. */
export const processParameter = "process";
/** View parameter next to `process=new`: the `process_id` of the template of the new process. */
export const templateParameter = "template";
/** View parameter of the chosen node of the tree: the `form_id` of a main form, the `form_value_id` of an entry. */
export const formParameter = "form";
/** The value of `process` for a new process that is not saved yet. */
export const newProcessValue = "new";
/** The value of the entry „Neuer Prozess …“ of the selection field: it opens the templates and is never the value of the field. */
export const addProcessValue = "add";

/** What the address says about the chosen process; `template` only together with `process=new`, `form` only with a `process`. */
export interface SelectionParameters {
	process?: string;
	template?: string;
	form?: string;
}

/** The chosen process, resolved against the processes of the patient and the templates. */
export type ProcessSelection =
	/** A list that is needed is not loaded yet. */
	| { status: "loading" }
	/** The patient has no processes, and no new one is chosen. */
	| { status: "empty" }
	| { status: "existing"; process: Process }
	/** A new process from `template`, not saved yet. */
	| { status: "new"; template: Process }
	/** The patient has no process with this id. */
	| { status: "unknownProcess"; processValueId: string }
	/** A new process without a template, or with one that does not exist. */
	| { status: "unknownTemplate"; templateId: string | undefined };

/** Where the page goes: a saved process, or a new one from a template. */
export type SelectionTarget = { process: string } | { template: string };

/** Reads `process`, `template`, and `form` from the address; empty values count as missing, `template` without `process=new` and anything without `process` are ignored. */
export function readSelectionParameters(searchParams: URLSearchParams): SelectionParameters {
	const process = searchParams.get(processParameter) || undefined;
	const template = searchParams.get(templateParameter) || undefined;
	const form = searchParams.get(formParameter) || undefined;
	if (process === undefined) return {};
	return {
		process,
		...(process === newProcessValue && template !== undefined ? { template } : {}),
		...(form !== undefined ? { form } : {}),
	};
}

/**
 * Resolves the parameters of the address. `processes` are those of the patient,
 * the newest first (as the API gives them); without `process` the newest is
 * chosen. A list that is `undefined` is still loading; only the list the
 * address needs is waited for.
 */
export function resolveProcessSelection(parameters: SelectionParameters, processes: readonly Process[] | undefined, templates: readonly Process[] | undefined): ProcessSelection {
	const { process, template } = parameters;
	if (process === newProcessValue) {
		if (template === undefined) return { status: "unknownTemplate", templateId: undefined };
		if (!templates) return { status: "loading" };
		const found = templates.find((entry) => entry.process_id === template);
		return found ? { status: "new", template: found } : { status: "unknownTemplate", templateId: template };
	}
	if (!processes) return { status: "loading" };
	if (process === undefined) {
		const [first] = processes;
		return first ? { status: "existing", process: first } : { status: "empty" };
	}
	const found = processes.find((entry) => entry.process_value_id === process);
	return found ? { status: "existing", process: found } : { status: "unknownProcess", processValueId: process };
}

/** `link` (a view link without view parameters) with the view parameters for `target` and, if given, the chosen node `form`. */
export function linkWithSelection(link: string, target: SelectionTarget, form?: string): string {
	const parameters = new URLSearchParams("process" in target ? { [processParameter]: target.process } : { [processParameter]: newProcessValue, [templateParameter]: target.template });
	if (form !== undefined) parameters.set(formParameter, form);
	return `${link}${link.includes("?") ? "&" : "?"}${parameters.toString()}`;
}
