import { entriesOf, findFormNode, formNodeKey, type FormNode, type ProcessTree, type SubformNode } from "../tree/processTree";
import type { Form, FormField } from "../types";

/** An entry of a subform field that the user started and that is not saved yet. */
export interface ProvisionalEntry {
	/** The key of the node the entry belongs to (`form_id` of a main form, `form_value_id` of an entry). */
	parentKey: string;
	/** The subform field of that node. */
	fieldId: string;
	/** The node in the tree: marked `provisional`, with the id the entry will keep when saved. */
	node: FormNode;
	/** The form the entry starts with when it is a copy; a new entry starts from the template of its field. */
	seed?: Form;
}

/** Whether the field takes another entry: a field with the option `single_child_formvalue` takes at most one. */
export function canAddEntry(subform: SubformNode): boolean {
	const single = (subform.field_options ?? []).some((option) => option.option === "single_child_formvalue" && option.active);
	return !single || entriesOf(subform).length === 0;
}

/**
 * What a subform field of a form shows, from the field alone: the number of its
 * entries (`child_forms` missing or `null` = 0) and whether it takes another
 * one (a field with the option `single_child_formvalue` takes at most one).
 */
export function subformFieldState(field: FormField): { count: number; canAdd: boolean } {
	const count = field.child_forms?.length ?? 0;
	const single = (field.field_options ?? []).some((option) => option.option === "single_child_formvalue" && option.active);
	return { count, canAdd: !single || count === 0 };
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
		node: { form_id: subform.child_form_id ?? "", form_value_id: formValueId, parent_form_value_id: parent.form_value_id, form_label: label, active: true, provisional: true },
	};
}

function withEntries(node: FormNode, entries: readonly ProvisionalEntry[]): FormNode {
	const key = formNodeKey(node);
	if (!node.form_fields) return node;
	const form_fields = node.form_fields.map((subform) => {
		const known = entriesOf(subform);
		const added = entries
			.filter((entry) => entry.parentKey === key && entry.fieldId === subform.field_id && !known.some((child) => child.form_value_id === entry.node.form_value_id))
			.map((entry) => entry.node);
		return { ...subform, child_forms: [...added, ...known.map((child) => withEntries(child, entries))] };
	});
	return { ...node, form_fields };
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

/** The copy of an entry's form: a new `form_value_id`, the parent and all values stay, the entries of its own subform fields are left out. */
export function copyOfEntryForm(form: Form, formValueId: string): Form {
	return {
		...form,
		form_value_id: formValueId,
		form_fields: form.form_fields?.map((field) => (field.field_type === "form" ? { ...field, child_forms: [] } : field)),
	};
}

function ownerIn(nodes: readonly FormNode[], key: string): { parent: FormNode; subform: SubformNode } | undefined {
	for (const parent of nodes) {
		for (const subform of parent.form_fields ?? []) {
			if (entriesOf(subform).some((entry) => entry.form_value_id === key)) return { parent, subform };
			const deeper = ownerIn(entriesOf(subform), key);
			if (deeper) return deeper;
		}
	}
	return undefined;
}

/** The node and the subform field the entry with this `form_value_id` belongs to; nothing for a main form or an unknown key. */
export function findEntryOwner(tree: ProcessTree, key: string): { parent: FormNode; subform: SubformNode } | undefined {
	return ownerIn(tree.forms, key);
}

export interface NewProvisionalCopyInput extends NewProvisionalEntryInput {
	/** The saved form of the entry to copy. */
	source: Form;
}

/** A provisional entry that starts as a copy of `source`: same field and parent, new id, and the copied form as its seed. */
export function newProvisionalCopy({ source, ...rest }: NewProvisionalCopyInput): ProvisionalEntry {
	return { ...newProvisionalEntry(rest), seed: copyOfEntryForm(source, rest.formValueId) };
}
