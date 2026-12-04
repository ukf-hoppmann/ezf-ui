import { entriesOf, type FormNode, type ProcessTree } from "./processTree";

/** The key of a node: what `form` in the address carries for it. */
export const keyOf = (node: FormNode, main: boolean) => (main ? node.form_id : node.form_value_id!);
/** Item ids of subform fields; they cannot be chosen. */
export const subformItemId = (parentKey: string, fieldId: string) => `subform:${parentKey}:${fieldId}`;

/** The ids of all items of the forms of `tree`, so that it starts fully expanded. */
export function allItemIds(tree: ProcessTree): string[] {
	const ids: string[] = [];
	const walk = (node: FormNode, main: boolean) => {
		const key = keyOf(node, main);
		ids.push(key);
		for (const subform of node.form_fields ?? []) {
			ids.push(subformItemId(key, subform.field_id));
			entriesOf(subform).forEach((entry) => walk(entry, false));
		}
	};
	tree.forms.forEach((form) => walk(form, true));
	return ids;
}
