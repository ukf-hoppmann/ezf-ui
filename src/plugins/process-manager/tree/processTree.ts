import type { FieldOption } from "../types";

/**
 * The skeleton of a process: its main forms and, below their subform fields,
 * the entries, at any depth. It carries no field values, only what the tree
 * shows and the ids to load a node. Shape and names are those of the answer
 * of `getTreeByProcessValueId`.
 */
export interface ProcessTree {
	/** The template the process was made from; for a template its own id. */
	process_id: string;
	/** The saved process; missing for a template or a new process. */
	process_value_id?: string;
	process_name: string | null;
	/** The position of the current main form, counted from 1. */
	current_step: number;
	/** The active main forms, in the order of the answer. */
	forms: FormNode[];
}

/** What to load the tree of: a template (`template: true`, its `process_id`) or a saved process (its `process_value_id`). */
export interface TreeRef {
	template: boolean;
	pid: string;
}

/** A form in the tree: a main form or an entry of a subform field. */
export interface FormNode {
	form_id: string;
	/** Missing for a main form that is not filled in yet, and in a template. */
	form_value_id?: string;
	/** For an entry: the `form_value_id` of the form it belongs to. */
	parent_form_value_id?: string;
	/** For a main form: its position in the template, counted from 0 (`current_step` is this plus 1). */
	form_position?: number;
	/** The text the tree shows. */
	form_label: string;
	active: boolean;
	/** An entry the user started and the backend does not know yet: it lives on the page only until it is saved or discarded. */
	provisional?: true;
	/** The subform fields of the form; missing when it has none. */
	form_fields?: SubformNode[];
}

/** A subform field of a form with its entries. */
export interface SubformNode {
	field_id: string;
	field_label: string;
	field_type: "form";
	active: boolean;
	/** The template form of the entries of this field. */
	child_form_id?: string;
	/** The options of the field, e.g. `single_child_formvalue` (at most one entry). */
	field_options?: FieldOption[];
	/** The entries; missing when there are none. */
	child_forms?: FormNode[];
}

/** The entries of a subform field. */
export const entriesOf = (subform: SubformNode): FormNode[] => subform.child_forms ?? [];

const isActive = (item: { active?: boolean | null }) => item.active !== false;

function activeNode(node: FormNode): FormNode {
	if (!node.form_fields) return node;
	const form_fields = node.form_fields
		.filter(isActive)
		.map((field) => (field.child_forms ? { ...field, child_forms: field.child_forms.filter(isActive).map(activeNode) } : field));
	return { ...node, form_fields };
}

/** The tree without what is inactive: forms, fields, and entries. The backend filters already; this is the safety net. */
export function activeTree(tree: ProcessTree): ProcessTree {
	return { ...tree, forms: tree.forms.filter(isActive).map(activeNode) };
}

function findEntry(nodes: readonly FormNode[], formValueId: string): FormNode | undefined {
	for (const node of nodes) {
		for (const subform of node.form_fields ?? []) {
			const found = entriesOf(subform).find((entry) => entry.form_value_id === formValueId) ?? findEntry(entriesOf(subform), formValueId);
			if (found) return found;
		}
	}
	return undefined;
}

/**
 * The node with this key: a main form by its `form_id`, an entry by its
 * `form_value_id` (the key the address uses in `form`).
 */
export function findFormNode(tree: ProcessTree, key: string): FormNode | undefined {
	return tree.forms.find((form) => form.form_id === key) ?? findEntry(tree.forms, key);
}

/** The key of a node: what `form` in the address carries for it, the `form_id` of a main form or the `form_value_id` of an entry. */
export const formNodeKey = (node: FormNode): string => (node.parent_form_value_id === undefined ? node.form_id : node.form_value_id!);
