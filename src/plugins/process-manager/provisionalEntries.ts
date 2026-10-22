import { findFormNode, formNodeKey, type FormNode, type ProcessTree, type SubformNode } from "./processTree";

/** An entry of a subform field that the user started and that is not saved yet. */
export interface ProvisionalEntry {
	/** The key of the node the entry belongs to (`form_id` of a main form, `form_value_id` of an entry). */
	parentKey: string;
	/** The subform field of that node. */
	fieldId: string;
	/** The node in the tree: marked `provisional`, with the id the entry will keep when saved. */
	node: FormNode;
}

/** Whether the field takes another entry: a field with the option `single_child_formvalue` takes at most one. */
export function canAddEntry(subform: SubformNode): boolean {
	const single = subform.options.some((option) => option.option === "single_child_formvalue" && option.active);
	return !single || subform.entries.length === 0;
}

export interface NewProvisionalEntryInput {
	/** The saved node the entry belongs to. */
	parent: FormNode;
	subform: SubformNode;
	/** The `form_value_id` the entry gets, made by the caller. */
	formValueId: string;
	/** The text the tree shows until the entry is saved. */
	label: string;
}

/** A provisional entry of `subform` below `parent`; it has the template form of the field and the `form_value_id` of the parent as its parent. */
export function newProvisionalEntry({ parent, subform, formValueId, label }: NewProvisionalEntryInput): ProvisionalEntry {
	if (parent.form_value_id === undefined) throw new Error("an entry needs a saved parent");
	return {
		parentKey: formNodeKey(parent),
		fieldId: subform.field_id,
		node: { form_id: subform.child_form_id, form_value_id: formValueId, parent_form_value_id: parent.form_value_id, label, active: true, subforms: [], provisional: true },
	};
}

function withEntries(node: FormNode, entries: readonly ProvisionalEntry[]): FormNode {
	const key = formNodeKey(node);
	const subforms = node.subforms.map((subform) => {
		const added = entries
			.filter((entry) => entry.parentKey === key && entry.fieldId === subform.field_id && !subform.entries.some((known) => known.form_value_id === entry.node.form_value_id))
			.map((entry) => entry.node);
		return { ...subform, entries: [...added, ...subform.entries.map((child) => withEntries(child, entries))] };
	});
	return { ...node, subforms };
}

/**
 * The tree with the provisional entries on top of the entries of their fields.
 * An entry the tree already has (saved, tree reloaded) is not hung twice; one
 * whose parent or field is not in the tree is left out. The given tree stays unchanged.
 */
export function withProvisionalEntries(tree: ProcessTree, entries: readonly ProvisionalEntry[]): ProcessTree {
	if (entries.length === 0) return tree;
	return { ...tree, forms: tree.forms.map((form) => withEntries(form, entries)) };
}

/** The entries that have nothing to wait for any more: the tree has them by now, or their parent is gone. */
export function droppedEntries(tree: ProcessTree, entries: readonly ProvisionalEntry[]): ProvisionalEntry[] {
	return entries.filter((entry) => findFormNode(tree, entry.node.form_value_id!) !== undefined || findFormNode(tree, entry.parentKey) === undefined);
}
