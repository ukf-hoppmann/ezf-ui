import { formNodeKey, type FormNode, type ProcessTree } from "./processTree";
import { canAddEntry, findEntryOwner } from "./provisionalEntries";

/** A subform field in which a new entry can be started. */
export interface AddTarget {
	fieldId: string;
	label: string;
}

/** What the user can do with the form of a node, as the bar above it shows it. */
export interface NodeActions {
	/** The key of the node. */
	key: string;
	/**
	 * Copying the entry: `none` for a main form and for an entry of a field that
	 * takes only one entry (a copy would be a second one), `ready` for a saved
	 * entry, `unsaved` for an entry that is not saved yet.
	 */
	copy: "none" | "ready" | "unsaved";
	/** The subform fields of the node that take another entry; a field with only one entry that has it is left out. */
	add: AddTarget[];
	/** Whether the node has to be saved before an entry can be started below it. */
	addBlocked: boolean;
}

/** The actions for the form of `node`, a node of `tree` (with its provisional entries). */
export function nodeActions(tree: ProcessTree, node: FormNode): NodeActions {
	const key = formNodeKey(node);
	const saved = node.form_value_id !== undefined && !node.provisional;
	const owner = node.parent_form_value_id !== undefined ? findEntryOwner(tree, key) : undefined;
	const copy = owner && canAddEntry(owner.subform) ? (saved ? "ready" : "unsaved") : "none";
	const add = node.subforms.filter(canAddEntry).map((subform) => ({ fieldId: subform.field_id, label: subform.label }));
	return { key, copy, add, addBlocked: !saved };
}
