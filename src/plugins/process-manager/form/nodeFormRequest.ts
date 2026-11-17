import type { FormNode, ProcessTree } from "../tree/processTree";

/** A main form: from a saved process (`template: false`, its `process_value_id`) or from the template (`template: true`, its `process_id`). */
export interface FormRequest {
	kind: "form";
	template: boolean;
	pid: string;
	formId: string;
}

/** An entry of a subform field of a saved process. */
export interface EntryRequest {
	kind: "entry";
	pid: string;
	formId: string;
	parentFormValueId: string;
	formValueId: string;
}

/**
 * What to load for a node of the tree: a filled main form of a saved process
 * with its values; a main form that is not filled in yet, every form of a new
 * process (a tree without `process_value_id`), and a provisional entry (the
 * backend does not know it yet), from the template; an entry with
 * `getRecursiveFormById`.
 */
export function nodeFormRequest(tree: ProcessTree, node: FormNode): FormRequest | EntryRequest {
	const processValueId = tree.process_value_id;
	if (node.provisional) return { kind: "form", template: true, pid: tree.process_id, formId: node.form_id };
	if (node.parent_form_value_id !== undefined && node.form_value_id !== undefined && processValueId !== undefined) {
		return { kind: "entry", pid: processValueId, formId: node.form_id, parentFormValueId: node.parent_form_value_id, formValueId: node.form_value_id };
	}
	if (processValueId !== undefined && node.form_value_id !== undefined) return { kind: "form", template: false, pid: processValueId, formId: node.form_id };
	return { kind: "form", template: true, pid: tree.process_id, formId: node.form_id };
}
