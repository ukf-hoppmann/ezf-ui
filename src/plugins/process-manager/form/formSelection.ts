import { findFormNode, type FormNode, type ProcessTree } from "../tree/processTree";

/** The chosen node of the tree, resolved against the tree. */
export type FormSelection =
	| { status: "found"; node: FormNode }
	/** `form` of the address names no node of the tree. */
	| { status: "unknown"; key: string }
	/** The process has no active main form. */
	| { status: "none" };

/**
 * The node `key` of the address names; without a key the main form of
 * `current_step` (`form_position = current_step - 1`), or the first active main
 * form when that one is not in the tree.
 */
export function resolveFormSelection(tree: ProcessTree, key: string | undefined): FormSelection {
	if (key !== undefined) {
		const node = findFormNode(tree, key);
		return node ? { status: "found", node } : { status: "unknown", key };
	}
	const node = tree.forms.find((form) => form.form_position === tree.current_step - 1) ?? tree.forms[0];
	return node ? { status: "found", node } : { status: "none" };
}
