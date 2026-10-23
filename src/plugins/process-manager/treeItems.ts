import type { FormNode, ProcessTree } from "./processTree";

/** The key of a node: what `form` in the address carries for it. */
export const keyOf = (node: FormNode, main: boolean) => (main ? node.form_id : node.form_value_id!);
/** The item id of the row of a process; it cannot be chosen as a node. */
export const rootItemId = (id: string) => `process:${id}`;
/** Item ids of subform fields; they cannot be chosen. */
export const subformItemId = (parentKey: string, fieldId: string) => `subform:${parentKey}:${fieldId}`;

/** The ids of all items of the forms of `tree`, so that it starts fully expanded. */
export function allItemIds(tree: ProcessTree): string[] {
	const ids: string[] = [];
	const walk = (node: FormNode, main: boolean) => {
		const key = keyOf(node, main);
		ids.push(key);
		for (const subform of node.subforms) {
			ids.push(subformItemId(key, subform.field_id));
			subform.entries.forEach((entry) => walk(entry, false));
		}
	};
	tree.forms.forEach((form) => walk(form, true));
	return ids;
}
