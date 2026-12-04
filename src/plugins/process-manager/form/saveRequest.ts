import type { FormNode, ProcessTree } from "../tree/processTree";
import type { Form } from "../types";

export interface SaveRequestInput {
	tree: ProcessTree;
	node: FormNode;
	form: Form;
	/** The id of the current patient (not the PIZ). */
	patientId: string;
	/** The id of the process; for a new process the one the frontend made. */
	processValueId: string;
}

/** What goes to the backend when a form is saved: the endpoint and its body. */
export interface SaveRequest {
	url: string;
	body: Record<string, unknown>;
}

/**
 * The request that saves the form of a node. A main form goes to
 * `persistProcessForm/`, an entry of a subform field to
 * `persistRecursiveProcessForm/`. `is_new` is true only for the first save of
 * a new process (a tree without `process_value_id`); the backend rejects it for
 * a process that already has forms.
 */
export function buildSaveRequest({ tree, node, form, patientId, processValueId }: SaveRequestInput): SaveRequest {
	const isEntry = node.parent_form_value_id !== undefined;
	const common = {
		is_new: !isEntry && tree.process_value_id === undefined,
		process_value_id: processValueId,
		patient_id: patientId,
		process_id: tree.process_id,
	};
	return isEntry
		? { url: "persistRecursiveProcessForm/", body: { ...common, child_form: form } }
		: { url: "persistProcessForm/", body: { ...common, process_form: form } };
}

/** The value of a field as it counts for a comparison: a missing value is empty. */
const valueOf = (value: unknown) => value ?? null;

/** Whether the user changed a value of the form against `baseline`; changing a value back makes it clean again. */
export function isFormDirty(baseline: Form, draft: Form): boolean {
	const before = new Map((baseline.form_fields ?? []).map((field) => [field.field_id, valueOf(field.field_value)]));
	const fields = draft.form_fields ?? [];
	return fields.length !== before.size || fields.some((field) => !before.has(field.field_id) || before.get(field.field_id) !== valueOf(field.field_value));
}
