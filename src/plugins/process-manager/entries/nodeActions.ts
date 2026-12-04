import { formNodeKey, type FormNode, type ProcessTree } from "../tree/processTree";
import { canAddEntry, findEntryOwner } from "../form/provisionalEntries";

/** What the user can do with the form of a node, as the bar in the head of the form shows it. */
export interface NodeActions {
	/** The key of the node. */
	key: string;
	/**
	 * Copying the entry: `none` for a main form and for an entry of a field that
	 * takes only one entry (a copy would be a second one), `ready` for a saved
	 * entry, `unsaved` for an entry that is not saved yet.
	 */
	copy: "none" | "ready" | "unsaved";
}

/** The actions for the form of `node`, a node of `tree` (with its provisional entries). In a read-only process nothing that changes data is offered: no copy. */
export function nodeActions(tree: ProcessTree, node: FormNode, readOnly = false): NodeActions {
	const key = formNodeKey(node);
	const saved = node.form_value_id !== undefined && !node.provisional;
	const owner = node.parent_form_value_id !== undefined ? findEntryOwner(tree, key) : undefined;
	const copy = !readOnly && owner && canAddEntry(owner.subform) ? (saved ? "ready" : "unsaved") : "none";
	return { key, copy };
}
