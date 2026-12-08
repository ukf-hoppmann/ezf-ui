import type { Process } from "../types";

/** View parameter `processValue`: the `process_value_id` of a process (the chosen one on the page „Prozesse“, the marked row in the overview), or `new` for a new one on the page „Prozesse“. */
export const processValueParameter = "processValue";
/** View parameter `processTemplate`: the `process_id` of a template (the template of the overview; next to `processValue=new` the template of the new process). */
export const processTemplateParameter = "processTemplate";
/** View parameter of the chosen node of the tree: the `form_id` of a main form, the `form_value_id` of an entry. */
export const formParameter = "form";
/** The value of `processValue` for a new process that is not saved yet. */
export const newProcessValue = "new";

/** What the address says about the chosen process; `template` (address: `processTemplate`) only together with `processValue=new`, `form` only with a `process`. */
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

/** Reads `processValue`, `processTemplate`, and `form` from the address (as `process`, `template`, and `form`); empty values count as missing, `processTemplate` without `processValue=new` and anything without `processValue` are ignored. */
export function readSelectionParameters(searchParams: URLSearchParams): SelectionParameters {
	const process = searchParams.get(processValueParameter) || undefined;
	const template = searchParams.get(processTemplateParameter) || undefined;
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
	const parameters = new URLSearchParams("process" in target ? { [processValueParameter]: target.process } : { [processValueParameter]: newProcessValue, [processTemplateParameter]: target.template });
	if (form !== undefined) parameters.set(formParameter, form);
	return `${link}${link.includes("?") ? "&" : "?"}${parameters.toString()}`;
}
